/**
 * 評価ロジック
 *
 * 1. computeWeights()     … シーンの重み＋重視する条件から、評価軸の重みを決める
 * 2. checkConditions()    … 予算・時間帯・人数・重視する条件を満たしているかを確認する
 * 3. scoreMockRestaurant() … （モックのみ）シーン適合度を 0〜100 で計算する
 *
 * ライブモードでは、店舗の雰囲気などを数値化できる根拠がないため、適合度の計算は行いません。
 * 条件の確認も、取得できた事実（個室・禁煙・予算など）だけを使い、分からないものは「未確認」にします。
 */
import { AXIS_LABELS, getPreference } from "@/data/options";
import { getScene } from "@/data/scenes";
import type { ConditionCheck, ScoreBreakdown } from "@/types/api";
import type { Budget, Restaurant } from "@/types/restaurant";
import type { Axis, AxisWeights, PreferenceSelection, SceneId, StructuredQuery } from "@/types/search";

/** 「できれば」で選ばれた条件1つあたり、対応する評価軸に足す重み */
const PREFERENCE_WEIGHT_BOOST = 0.1;

/** シーンの重みに、重視する条件の分を足して合計 1.0 に正規化する */
export function computeWeights(sceneId: SceneId, preferences: PreferenceSelection[]): AxisWeights {
  const base = { ...(getScene(sceneId)?.weights ?? {}) } as Record<Axis, number>;
  for (const pref of preferences) {
    const axis = getPreference(pref.id).axis;
    if (axis) base[axis] = (base[axis] ?? 0) + PREFERENCE_WEIGHT_BOOST;
  }
  const total = Object.values(base).reduce((sum, w) => sum + w, 0);
  const normalized: AxisWeights = {};
  for (const [axis, w] of Object.entries(base) as [Axis, number][]) {
    normalized[axis] = Math.round((w / total) * 1000) / 1000;
  }
  return normalized;
}

/** 時間帯に合わせて、比較に使う予算（ランチ or 通常）を選ぶ */
export function budgetForTimeSlot(r: Restaurant, timeSlot: StructuredQuery["input"]["timeSlot"]): Budget | null {
  if (timeSlot === "lunch" && r.lunchBudget) return r.lunchBudget.value;
  return r.budget?.value ?? null;
}

/** 予算が「上限を一部超える可能性がある」か（最低額は予算内だが最高額が予算を超える） */
export function isBudgetPartial(r: Restaurant, query: StructuredQuery): boolean {
  const max = query.input.budgetMax;
  const budget = budgetForTimeSlot(r, query.input.timeSlot);
  return max !== null && budget?.min !== undefined && budget.min <= max && (budget.max === undefined || budget.max > max);
}

/** 条件ごとの確認結果を作る */
export function checkConditions(r: Restaurant, query: StructuredQuery): ConditionCheck[] {
  const checks: ConditionCheck[] = [];
  const { input } = query;
  const mock = r.mock;

  // ── 予算 ──
  if (input.budgetMax !== null) {
    const budget = budgetForTimeSlot(r, input.timeSlot);
    const label = `予算 ${input.budgetMax.toLocaleString("ja-JP")}円以内`;
    if (!budget || budget.min === undefined) {
      checks.push({ key: "budget", label, status: "unknown", level: "basic", detail: budget?.label });
    } else if (budget.min > input.budgetMax) {
      checks.push({ key: "budget", label, status: "unmet", level: "basic", detail: budget.label });
    } else {
      const partial = isBudgetPartial(r, query);
      checks.push({
        key: "budget",
        label,
        status: "met",
        level: "basic",
        detail: partial ? `${budget.label}（内容により超える場合あり）` : budget.label,
      });
    }
  }

  // ── 時間帯 ──
  if (input.timeSlot !== "any") {
    const labels = { lunch: "ランチ営業", dinner: "ディナー営業", cafe: "カフェ利用" } as const;
    const label = labels[input.timeSlot];
    if (mock) {
      checks.push({ key: "time", label, status: mock.timeSlots.includes(input.timeSlot) ? "met" : "unmet", level: "basic" });
    } else if (input.timeSlot === "lunch" && r.lunch) {
      checks.push({ key: "time", label, status: r.lunch.value ? "met" : "unmet", level: "basic" });
    } else {
      checks.push({ key: "time", label, status: "unknown", level: "basic", detail: "営業時間をご確認ください" });
    }
  }

  // ── 人数（3名以上のときのみ表示） ──
  if (input.people >= 3) {
    const label = `${input.people}名で利用`;
    if (mock) {
      checks.push({ key: "people", label, status: mock.maxPeople >= input.people ? "met" : "unmet", level: "basic" });
    } else {
      checks.push({ key: "people", label, status: "unknown", level: "basic", detail: "席数は店舗にご確認ください" });
    }
  }

  // ── 重視する条件 ──
  for (const pref of query.preferences) {
    const def = getPreference(pref.id);
    const base = { key: pref.id, label: def.label, level: pref.level } as const;

    if (def.check === "fact") {
      const f = pref.id === "private-room" ? r.privateRoom : r.nonSmoking;
      if (!f) checks.push({ ...base, status: "unknown" });
      else checks.push({ ...base, status: f.value ? "met" : "unmet", detail: f.note });
      continue;
    }

    // 雰囲気などの主観的な条件は、モックの架空データでのみ判定できる
    if (!mock) {
      checks.push({ ...base, status: "unknown" });
    } else if (def.check === "tag") {
      checks.push({ ...base, status: mock.tags.includes(pref.id) ? "met" : "unmet" });
    } else if (def.axis) {
      checks.push({ ...base, status: mock.axes[def.axis] >= 4 ? "met" : "unmet" });
    }
  }

  return checks;
}

/** 必須条件・基本条件のうち、満たしていないことが確認できたものがあるか */
export function hasConfirmedUnmet(checks: ConditionCheck[]): boolean {
  return checks.some((c) => (c.level === "must" || c.level === "basic") && c.status === "unmet");
}

/** ジャンルがキーワードに一致するか（例：キーワード「和食」とジャンル「高級和食・会席」） */
export function matchesKeyword(r: Restaurant, keywords: string[]): boolean {
  const genre = r.genre?.value ?? "";
  return keywords.some((k) => genre.includes(k) || r.name.includes(k));
}

/**
 * モック店舗のシーン適合度（0〜99）
 *
 * 基本点：評価軸の値（1〜5）を 0〜100 に換算し、重みを掛けて合計
 * 加点・減点：
 *   - シーンに特に向いている店舗 … +5
 *   - 「できれば」の条件を満たす … +3 / 満たさない … -4
 *   - ジャンルのキーワードに一致 … +6
 *   - 予算を一部超える可能性 … -3
 */
export function scoreMockRestaurant(
  r: Restaurant,
  query: StructuredQuery,
  checks: ConditionCheck[],
): { score: number; breakdown: ScoreBreakdown[] } | null {
  const mock = r.mock;
  if (!mock) return null;

  const breakdown: ScoreBreakdown[] = (Object.entries(query.weights) as [Axis, number][])
    .map(([axis, weight]) => ({
      axis,
      label: AXIS_LABELS[axis],
      weight,
      score: Math.round(((mock.axes[axis] - 1) / 4) * 100),
    }))
    .sort((a, b) => b.weight - a.weight);

  const base = breakdown.reduce((sum, b) => sum + b.weight * b.score, 0);

  let bonus = 0;
  if (mock.goodFor.includes(query.input.scene)) bonus += 5;
  for (const c of checks) {
    if (c.level !== "want") continue;
    bonus += c.status === "met" ? 3 : -4;
  }
  if (query.keywords.length > 0 && matchesKeyword(r, query.keywords)) bonus += 6;
  if (isBudgetPartial(r, query)) bonus -= 3;

  const score = Math.max(0, Math.min(99, Math.round(base * 0.92 + bonus)));
  return { score, breakdown };
}
