/**
 * フォームの選択肢と、評価軸・重視条件の定義
 */
import type { Axis, BudgetMax, PreferenceId, TimeSlot } from "@/types/search";

/** 評価軸の表示名 */
export const AXIS_LABELS: Record<Axis, string> = {
  conversation: "会話のしやすさ",
  atmosphere: "空間・雰囲気",
  service: "接客",
  food: "料理",
  access: "アクセス",
  special: "特別感",
  ease: "入りやすさ",
  comfort: "居心地",
  value: "予算とのバランス",
};

export const TIME_SLOTS: { value: TimeSlot; label: string }[] = [
  { value: "any", label: "指定なし" },
  { value: "lunch", label: "ランチ" },
  { value: "dinner", label: "ディナー" },
  { value: "cafe", label: "カフェ" },
];

export const BUDGET_OPTIONS: { value: BudgetMax; label: string }[] = [
  { value: null, label: "指定なし" },
  { value: 3000, label: "3,000円以内" },
  { value: 5000, label: "5,000円以内" },
  { value: 8000, label: "8,000円以内" },
  { value: 10000, label: "10,000円以内" },
  { value: 15000, label: "15,000円以内" },
  { value: 20000, label: "20,000円以内" },
  { value: 30000, label: "30,000円以内" },
];

export const ALLOWED_BUDGETS: BudgetMax[] = BUDGET_OPTIONS.map((b) => b.value);

/**
 * 重視する条件
 * - axis：重み付けを強める評価軸（「できれば」で選んだ場合に使う）
 * - check：条件を満たしているかの確認方法
 *     fact … 個室・禁煙のように、店舗データの事実で確認する（ライブモードでもホットペッパーで確認できる）
 *     tag  … モック店舗の特徴タグで確認する（ライブモードでは「未確認」）
 *     axis … モック店舗の評価軸の値で確認する（ライブモードでは「未確認」）
 * - canBeRequired：「必須」にできるかどうか
 */
export interface PreferenceDefinition {
  id: PreferenceId;
  label: string;
  axis?: Axis;
  check: "fact" | "tag" | "axis";
  canBeRequired: boolean;
}

export const PREFERENCES: PreferenceDefinition[] = [
  { id: "calm", label: "落ち着いた空間", axis: "atmosphere", check: "tag", canBeRequired: false },
  { id: "conversation", label: "会話のしやすさ", axis: "conversation", check: "axis", canBeRequired: false },
  { id: "food", label: "料理の質", axis: "food", check: "axis", canBeRequired: false },
  { id: "service", label: "接客の良さ", axis: "service", check: "axis", canBeRequired: false },
  { id: "private-room", label: "個室", check: "fact", canBeRequired: true },
  { id: "luxury", label: "高級感", axis: "special", check: "tag", canBeRequired: false },
  { id: "stylish", label: "おしゃれ", axis: "atmosphere", check: "tag", canBeRequired: false },
  { id: "special", label: "非日常感", axis: "special", check: "axis", canBeRequired: false },
  { id: "casual", label: "気取らない雰囲気", axis: "ease", check: "tag", canBeRequired: false },
  { id: "access", label: "アクセスの良さ", axis: "access", check: "axis", canBeRequired: false },
  { id: "local", label: "その土地ならではの料理", axis: "food", check: "tag", canBeRequired: false },
  { id: "solo-friendly", label: "一人でも入りやすい", axis: "ease", check: "tag", canBeRequired: false },
  { id: "non-smoking", label: "禁煙", check: "fact", canBeRequired: true },
  { id: "view", label: "景色の良さ", axis: "atmosphere", check: "tag", canBeRequired: false },
  { id: "relaxed", label: "ゆっくり過ごせる", axis: "comfort", check: "axis", canBeRequired: false },
];

export const PREFERENCE_IDS = PREFERENCES.map((p) => p.id);

export function getPreference(id: PreferenceId): PreferenceDefinition {
  const found = PREFERENCES.find((p) => p.id === id);
  if (!found) throw new Error(`Unknown preference: ${id}`);
  return found;
}

export function budgetLabel(value: BudgetMax): string {
  return BUDGET_OPTIONS.find((b) => b.value === value)?.label ?? "指定なし";
}

export function timeSlotLabel(value: TimeSlot): string {
  return TIME_SLOTS.find((t) => t.value === value)?.label ?? "指定なし";
}
