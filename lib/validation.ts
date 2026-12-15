/**
 * 入力値のバリデーション（検証）と、URLクエリとの相互変換
 *
 * ブラウザから届くデータは「信用しない」のが基本です。
 * 画面側でも入力を制限していますが、Route Handler でも必ずこの関数で検証します。
 *
 * このファイルは秘密情報を含まないため、クライアントとサーバーの両方から利用できます。
 */
import { ALLOWED_BUDGETS, PREFERENCE_IDS, getPreference } from "@/data/options";
import { SCENES } from "@/data/scenes";
import type {
  BudgetMax,
  PreferenceId,
  PreferenceSelection,
  SceneId,
  SearchInput,
  TimeSlot,
} from "@/types/search";

export const LIMITS = {
  areaMaxLength: 40,
  freeTextMaxLength: 300,
  peopleMin: 1,
  peopleMax: 30,
};

const TIME_SLOTS: TimeSlot[] = ["lunch", "dinner", "cafe", "any"];

export type ValidationResult =
  | { ok: true; value: SearchInput }
  | { ok: false; errors: string[] };

/** 制御文字を取り除き、前後の空白を削除する */
function cleanText(value: unknown, maxLength: number): string {
  if (typeof value !== "string") return "";
  return value.replace(/[\u0000-\u001f\u007f]/g, " ").trim().slice(0, maxLength);
}

function isPreferenceId(value: unknown): value is PreferenceId {
  return typeof value === "string" && (PREFERENCE_IDS as string[]).includes(value);
}

/** 未知の値（JSONなど）を検証し、正しい SearchInput に変換する */
export function validateSearchInput(raw: unknown): ValidationResult {
  const errors: string[] = [];
  if (typeof raw !== "object" || raw === null) {
    return { ok: false, errors: ["検索条件の形式が正しくありません。"] };
  }
  const data = raw as Record<string, unknown>;

  // シーン
  const scene = SCENES.find((s) => s.id === data.scene)?.id;
  if (!scene) errors.push("利用シーンを選択してください。");

  // エリア
  const area = cleanText(data.area, LIMITS.areaMaxLength);
  if (area.length === 0) errors.push("エリアを入力してください。");

  // 日付（任意。入力がある場合のみ形式をチェック）
  let date: string | undefined;
  if (typeof data.date === "string" && data.date !== "") {
    if (/^\d{4}-\d{2}-\d{2}$/.test(data.date) && !Number.isNaN(Date.parse(data.date))) {
      date = data.date;
    } else {
      errors.push("日付の形式が正しくありません。");
    }
  }

  // 時間帯
  const timeSlot = TIME_SLOTS.includes(data.timeSlot as TimeSlot) ? (data.timeSlot as TimeSlot) : "any";

  // 人数
  const people = Number(data.people);
  if (!Number.isInteger(people) || people < LIMITS.peopleMin || people > LIMITS.peopleMax) {
    errors.push(`人数は${LIMITS.peopleMin}〜${LIMITS.peopleMax}名で入力してください。`);
  }

  // 予算
  const budgetRaw = data.budgetMax === null || data.budgetMax === undefined ? null : Number(data.budgetMax);
  const budgetMax = ALLOWED_BUDGETS.includes(budgetRaw as BudgetMax) ? (budgetRaw as BudgetMax) : null;

  // 重視する条件（重複を除き、「必須」にできない条件は「できれば」に直す）
  const preferences: PreferenceSelection[] = [];
  if (Array.isArray(data.preferences)) {
    for (const item of data.preferences) {
      if (typeof item !== "object" || item === null) continue;
      const { id, level } = item as Record<string, unknown>;
      if (!isPreferenceId(id) || preferences.some((p) => p.id === id)) continue;
      const canBeRequired = getPreference(id).canBeRequired;
      preferences.push({ id, level: level === "must" && canBeRequired ? "must" : "want" });
    }
  }

  const freeText = cleanText(data.freeText, LIMITS.freeTextMaxLength) || undefined;

  if (errors.length > 0) return { ok: false, errors };
  return {
    ok: true,
    value: { scene: scene as SceneId, area, date, timeSlot, people, budgetMax, preferences, freeText },
  };
}

/**
 * SearchInput → URLクエリ文字列
 * 検索条件をURLに持たせることで、再読み込みや「戻る」でも結果ページを再現できます。
 */
export function toSearchParams(input: SearchInput): URLSearchParams {
  const params = new URLSearchParams();
  params.set("scene", input.scene);
  params.set("area", input.area);
  if (input.date) params.set("date", input.date);
  params.set("time", input.timeSlot);
  params.set("people", String(input.people));
  if (input.budgetMax !== null) params.set("budget", String(input.budgetMax));
  const must = input.preferences.filter((p) => p.level === "must").map((p) => p.id);
  const want = input.preferences.filter((p) => p.level === "want").map((p) => p.id);
  if (must.length) params.set("must", must.join(","));
  if (want.length) params.set("want", want.join(","));
  if (input.freeText) params.set("q", input.freeText);
  return params;
}

/** URLクエリ → 検証済みの SearchInput */
export function fromSearchParams(params: URLSearchParams): ValidationResult {
  const split = (key: string) => (params.get(key) ?? "").split(",").filter(Boolean);
  return validateSearchInput({
    scene: params.get("scene"),
    area: params.get("area") ?? "",
    date: params.get("date") ?? "",
    timeSlot: params.get("time") ?? "any",
    people: params.get("people") ?? "2",
    budgetMax: params.get("budget"),
    preferences: [
      ...split("must").map((id) => ({ id, level: "must" })),
      ...split("want").map((id) => ({ id, level: "want" })),
    ],
    freeText: params.get("q") ?? "",
  });
}
