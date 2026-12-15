/**
 * 推薦ロジック：候補店舗から最大3店舗を選び、推薦理由と注意点を作る
 *
 * 処理の流れ
 *   1. 各店舗の条件を確認する（scoring.ts の checkConditions）
 *   2. 必須条件・基本条件を「満たさない」と確認できた店舗を除外する
 *   3. モック：シーン適合度で並べ、基準点未満は除外する
 *      ライブ：確認できた条件の数で並べる（数値の適合度は表示しない）
 *   4. 上位3店舗に、根拠のある推薦理由と注意点を付ける
 *
 * 文章はすべて「確認できた事実」から組み立てるテンプレート方式です。
 * 取得できていない情報を、あるかのように書くことはしません。
 */
import { getPreference } from "@/data/options";
import { getScene } from "@/data/scenes";
import type { ApiMode, ConditionCheck, Recommendation } from "@/types/api";
import type { Restaurant } from "@/types/restaurant";
import type { StructuredQuery } from "@/types/search";
import { checkConditions, hasConfirmedUnmet, isBudgetPartial, matchesKeyword, scoreMockRestaurant } from "./scoring";

export const MAX_RESULTS = 3;
/** モックモードで「このシーンに合う」とみなす最低点。これ未満は無理に表示しない */
export const MIN_MOCK_SCORE = 60;

/** 個室の防音性などを特に気にすべきシーン */
const CONFIDENTIAL_SCENES = ["business", "gratitude", "meeting"];

type Evaluation = Omit<Recommendation, "rank"> & { excluded: boolean; sortKey: number };

// ─────────────────────────────────────────────
// 推薦理由
// ─────────────────────────────────────────────

function buildReasons(r: Restaurant, query: StructuredQuery, checks: ConditionCheck[], ev: Pick<Recommendation, "breakdown">): string[] {
  const scene = getScene(query.input.scene);
  const reasons: string[] = [];

  // (1) モックのみ：シーンで重視する評価軸のうち、特に評価が高いもの
  if (ev.breakdown) {
    const strong = [...ev.breakdown]
      .filter((b) => b.score >= 75)
      .sort((a, b) => b.weight * b.score - a.weight * a.score)
      .slice(0, 2)
      .map((b) => `「${b.label}」`);
    if (strong.length > 0 && scene) {
      reasons.push(`${scene.label}で大切にしたい${strong.join("と")}の評価が、特に高い一軒です。`);
    }
  }

  // (2) 確認できた事実から文を組み立てる
  const clauses: string[] = [];
  const isMet = (key: string) => checks.some((c) => c.key === key && c.status === "met");
  if (r.privateRoom?.value && (isMet("private-room") || CONFIDENTIAL_SCENES.includes(query.input.scene) || query.input.scene === "anniversary")) {
    clauses.push("個室があり");
  }
  if (isMet("non-smoking")) clauses.push("全席禁煙で");
  const metWants = checks.filter((c) => c.level === "want" && c.status === "met" && c.key !== "private-room" && c.key !== "non-smoking");
  if (metWants.length > 0) clauses.push(`${metWants.slice(0, 2).map((c) => `「${c.label}」`).join("・")}というご希望にも合い`);

  const budgetMet = isMet("budget") && !isBudgetPartial(r, query);
  const ending = budgetMet ? "予算条件にも適合しています" : clauses.length > 0 ? "ご希望の条件に合っています" : "";
  const phrase = `${query.scenePhrase}今回のシーンでは、候補に入れたい一軒です。`;

  if (ending) {
    reasons.push(`${[...clauses, ending].join("、")}。${phrase}`);
  } else if (r.kind === "live") {
    reasons.push("エリアと検索キーワードに一致したお店です。シーンとの相性を判断できる情報が限られるため、店舗情報もあわせてご確認ください。");
  } else {
    reasons.push(phrase);
  }

  if (query.keywords.length > 0 && matchesKeyword(r, query.keywords) && r.genre) {
    reasons.push(`ご希望のジャンルに近い「${r.genre.value}」のお店です。`);
  }
  return reasons;
}

// ─────────────────────────────────────────────
// 注意点・未確認事項
// ─────────────────────────────────────────────

function buildCautions(r: Restaurant, query: StructuredQuery, checks: ConditionCheck[]): { cautions: string[]; unverified: string[] } {
  const scene = getScene(query.input.scene);
  const cautions: string[] = [];
  const unverified: string[] = [];

  // 必須条件なのに確認できなかった → 断定せず、確認を促す
  for (const c of checks.filter((c) => c.status === "unknown")) {
    unverified.push(c.label);
    if (c.level === "must") {
      cautions.push(`必須条件の「${c.label}」は確認できていません。ご予約の前に店舗へご確認ください。`);
    }
  }

  // 満たせなかった「できれば」の条件
  for (const c of checks.filter((c) => c.level === "want" && c.status === "unmet")) {
    cautions.push(`ご希望の「${c.label}」は、このお店では十分に満たせない可能性があります。`);
  }

  if (isBudgetPartial(r, query)) {
    cautions.push("コースや注文内容によっては、ご予算を超える場合があります。");
  }

  // 個室はあるが防音性は分からない
  if (r.privateRoom?.value && CONFIDENTIAL_SCENES.includes(query.input.scene)) {
    cautions.push("個室の有無は確認できていますが、防音性は未確認です。重要なお話をされる場合は、事前に店舗へご確認ください。");
    unverified.push("個室の防音性");
  }

  if (r.mock) {
    cautions.push(...r.mock.cautions);
  } else {
    unverified.push("空間・雰囲気", "会話のしやすさ");
  }
  if (scene?.checkpoints[0]) cautions.push(scene.checkpoints[0]);
  unverified.push("当日の空席状況");

  // 重複を除き、多すぎないよう最大4件に絞る
  return { cautions: [...new Set(cautions)].slice(0, 4), unverified: [...new Set(unverified)] };
}

// ─────────────────────────────────────────────
// 評価と選定
// ─────────────────────────────────────────────

/** 1店舗を評価する（詳細ページでも使用） */
export function evaluateRestaurant(r: Restaurant, query: StructuredQuery, mode: ApiMode): Evaluation {
  const conditions = checkConditions(r, query);
  // ライブモードでは数値の適合度を計算しない
  const scored = mode === "mock" ? scoreMockRestaurant(r, query, conditions) : null;
  const notForScene = r.mock?.notFor.includes(query.input.scene) ?? false;

  const excluded =
    hasConfirmedUnmet(conditions) || notForScene || (scored !== null && scored.score < MIN_MOCK_SCORE);

  // ライブモードの並び順：必須条件の確認数 ×3 ＋ その他の確認数 ＋ ジャンル一致
  // （口コミ評価の高さでは並べない）
  const liveKey =
    conditions.filter((c) => c.level === "must" && c.status === "met").length * 3 +
    conditions.filter((c) => c.level !== "must" && c.status === "met").length +
    (matchesKeyword(r, query.keywords) ? 1 : 0);

  const ev: Evaluation = {
    restaurant: r,
    matchScore: scored?.score ?? null,
    breakdown: scored?.breakdown ?? null,
    conditions,
    reasons: [],
    cautions: [],
    unverified: [],
    excluded,
    sortKey: scored ? scored.score : liveKey,
  };
  ev.reasons = buildReasons(r, query, conditions, ev);
  Object.assign(ev, buildCautions(r, query, conditions));
  return ev;
}

/** 候補から最大3店舗を選ぶ */
export function recommend(candidates: Restaurant[], query: StructuredQuery, mode: ApiMode): Recommendation[] {
  return candidates
    .map((r, index) => ({ ev: evaluateRestaurant(r, query, mode), index }))
    .filter(({ ev }) => !ev.excluded)
    // 同点の場合は、元の順序（APIが返した順）を保つ
    .sort((a, b) => b.ev.sortKey - a.ev.sortKey || a.index - b.index)
    .slice(0, MAX_RESULTS)
    .map(({ ev }, i) => {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { excluded, sortKey, ...rest } = ev;
      return { ...rest, rank: i + 1 };
    });
}

/** 条件の説明（例：「個室（必須）」）を作る */
export function describePreference(id: Parameters<typeof getPreference>[0], level: "must" | "want"): string {
  return `${getPreference(id).label}${level === "must" ? "（必須）" : ""}`;
}
