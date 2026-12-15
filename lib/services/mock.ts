/**
 * モックモードのサービス
 *
 * API_MODE=mock のとき、外部APIの代わりにこのファイルの関数が使われます。
 * - 店舗検索 … data/mockRestaurants.ts の架空店舗から、エリアで絞り込む
 * - 自由記述の解釈 … Gemini の代わりに、キーワード辞書によるルールベースで解釈する
 *
 * 外部への通信（fetch）は一切行いません。
 */
import { ALLOWED_BUDGETS } from "@/data/options";
import { MOCK_RESTAURANTS, MOCK_SUPPORTED_AREAS } from "@/data/mockRestaurants";
import type { Restaurant } from "@/types/restaurant";
import type { BudgetMax, FreeTextInterpretation, PreferenceId, PreferenceSelection } from "@/types/search";

// ─────────────────────────────────────────────
// 店舗検索
// ─────────────────────────────────────────────

/** 入力されたエリアを比較しやすい形にそろえる（空白や「駅」「周辺」を取り除く） */
export function normalizeArea(area: string): string {
  return area
    .toLowerCase()
    .replace(/[\s　]/g, "")
    .replace(/(駅周辺|周辺|付近|あたり|エリア|駅)$/u, "");
}

/** エリアに一致するモック店舗を返す */
export function findMockRestaurantsByArea(area: string): Restaurant[] {
  const target = normalizeArea(area);
  if (target.length === 0) return [];
  return MOCK_RESTAURANTS.filter((r) =>
    (r.mock?.areaKeywords ?? []).some((keyword) => {
      const kw = normalizeArea(keyword);
      // 「札幌市中央区」→「札幌」を含む、「銀座」→「銀座駅」に含まれる、のどちらでも一致とする
      return target.includes(kw) || (target.length >= 2 && kw.includes(target));
    }),
  );
}

export function getMockRestaurantById(id: string): Restaurant | null {
  return MOCK_RESTAURANTS.find((r) => r.id === id) ?? null;
}

export function getMockSupportedAreas(): string[] {
  return MOCK_SUPPORTED_AREAS;
}

// ─────────────────────────────────────────────
// 自由記述のルールベース解釈（Gemini の代替）
// ─────────────────────────────────────────────

/** 「この言葉が含まれていたら、この条件を重視している」という辞書 */
const PREFERENCE_RULES: { pattern: RegExp; id: PreferenceId; note: string }[] = [
  { pattern: /落ち着|静か|騒がしくな|うるさくな/u, id: "calm", note: "落ち着いた空間をご希望" },
  { pattern: /話せ|会話|商談|話がしやす|相談/u, id: "conversation", note: "会話のしやすさを重視" },
  { pattern: /個室|半個室|周りを気にせ/u, id: "private-room", note: "個室をご希望" },
  { pattern: /禁煙|タバコ|たばこ|煙草|煙が苦手/u, id: "non-smoking", note: "禁煙をご希望" },
  { pattern: /高級|上質|格式|ラグジュアリー/u, id: "luxury", note: "高級感をご希望" },
  { pattern: /堅苦しすぎ|堅苦しくな|カジュアル|気軽|気取らな|ラフ/u, id: "casual", note: "堅苦しすぎない雰囲気をご希望" },
  { pattern: /おしゃれ|お洒落|オシャレ|センス/u, id: "stylish", note: "おしゃれな空間をご希望" },
  { pattern: /夜景|景色|眺め|景観|ビュー/u, id: "view", note: "景色の良さをご希望" },
  { pattern: /特別|非日常|記念|サプライズ/u, id: "special", note: "特別感を重視" },
  { pattern: /美味し|おいし|料理|味が良|グルメ/u, id: "food", note: "料理の質を重視" },
  { pattern: /接客|サービス|もてなし|丁寧/u, id: "service", note: "接客の良さを重視" },
  { pattern: /駅近|駅から近|アクセス|迷わず/u, id: "access", note: "アクセスの良さを重視" },
  { pattern: /名物|郷土|ご当地|地元|その土地|らしい料理/u, id: "local", note: "その土地ならではの料理をご希望" },
  { pattern: /一人|ひとり|おひとり|1人/u, id: "solo-friendly", note: "一人でも入りやすいお店をご希望" },
  { pattern: /ゆっくり|長居|のんびり|くつろ|寛/u, id: "relaxed", note: "ゆっくり過ごせることを重視" },
];

/** 料理ジャンルのキーワード（店舗のジャンルと照合する） */
const GENRE_RULES: { pattern: RegExp; keyword: string }[] = [
  { pattern: /和食|日本料理|会席|懐石|割烹/u, keyword: "和食" },
  { pattern: /寿司|鮨|すし/u, keyword: "寿司" },
  { pattern: /フレンチ|フランス料理/u, keyword: "フレンチ" },
  { pattern: /イタリアン|イタリア料理|パスタ|ピザ/u, keyword: "イタリアン" },
  { pattern: /鉄板焼|ステーキ/u, keyword: "鉄板焼き" },
  { pattern: /ビストロ|ワイン/u, keyword: "ビストロ" },
  { pattern: /カフェ|喫茶|コーヒー|紅茶/u, keyword: "カフェ" },
  { pattern: /居酒屋|飲み放題/u, keyword: "居酒屋" },
  { pattern: /そば|蕎麦/u, keyword: "そば" },
  { pattern: /串かつ|串カツ|お好み焼き|たこ焼き|粉もん/u, keyword: "大阪料理" },
  { pattern: /海鮮|魚介|炉端/u, keyword: "炉端焼き" },
];

/** 「必ず」「絶対」などの言葉が条件の近くにあれば必須とみなす */
const MUST_PATTERN = /(必須|絶対|必ず|マスト|どうしても)/u;

/** 「1万円」「15,000円」「2万5千円」などから金額を読み取る */
function parseBudget(text: string): number | null {
  const man = text.match(/(\d+(?:\.\d+)?)\s*万(?:\s*(\d)\s*千)?\s*円?/u);
  if (man) return Math.round(Number(man[1]) * 10000 + (man[2] ? Number(man[2]) * 1000 : 0));
  const yen = text.match(/(\d{1,3}(?:,\d{3})+|\d{4,6})\s*円/u);
  if (yen) return Number(yen[1].replace(/,/g, ""));
  return null;
}

/** 金額を、フォームの予算選択肢のうち「その金額以上で最も近いもの」に丸める */
function toBudgetOption(amount: number): BudgetMax {
  const options = ALLOWED_BUDGETS.filter((b): b is Exclude<BudgetMax, null> => b !== null).sort((a, b) => a - b);
  return options.find((b) => b >= amount) ?? null;
}

export function interpretFreeTextWithRules(text: string | undefined): FreeTextInterpretation {
  const result: FreeTextInterpretation = { preferences: [], keywords: [], budgetMax: null, notes: [] };
  if (!text) return result;

  // 文ごとに分けて、「必須」の言葉が同じ文にあるかを判定する
  const sentences = text.split(/[。．.!！?？\n、,]/u).filter(Boolean);
  for (const rule of PREFERENCE_RULES) {
    const hit = sentences.find((s) => rule.pattern.test(s));
    if (!hit) continue;
    const canBeRequired = rule.id === "private-room" || rule.id === "non-smoking";
    const level: PreferenceSelection["level"] = canBeRequired && MUST_PATTERN.test(hit) ? "must" : "want";
    result.preferences.push({ id: rule.id, level });
    result.notes.push(level === "must" ? `${rule.note}（必須）` : rule.note);
  }

  // 料理ジャンルのキーワード（「高級感」と「堅苦しすぎない」のように両立しうる条件は、両方そのまま残す）
  for (const rule of GENRE_RULES) {
    if (rule.pattern.test(text) && !result.keywords.includes(rule.keyword)) {
      result.keywords.push(rule.keyword);
      result.notes.push(`ジャンル「${rule.keyword}」を優先`);
    }
  }

  const amount = parseBudget(text);
  if (amount) {
    // 予算のメモは、実際に検索へ反映したかどうかで内容が変わるため buildQuery.ts で追加する
    result.budgetMax = toBudgetOption(amount);
  }

  return result;
}
