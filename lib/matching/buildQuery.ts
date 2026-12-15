/**
 * 検索条件の構造化
 *
 * フォームの入力（SearchInput）と、自由記述の解釈結果（FreeTextInterpretation）を合わせて、
 * 検索・評価に使う StructuredQuery を作ります。
 *
 * 優先順位のルール
 * - フォームで選んだ条件が基本。自由記述から読み取った条件は「追加」する
 * - 自由記述で「必須」と読み取れた条件は、フォームで「できれば」でも「必須」に引き上げる
 * - 予算はフォームの指定を優先し、未指定のときだけ自由記述の金額を使う
 */
import { AXIS_LABELS, getPreference } from "@/data/options";
import { getScene } from "@/data/scenes";
import type { QuerySummary } from "@/types/api";
import type { Axis, FreeTextInterpretation, PreferenceSelection, SearchInput, StructuredQuery } from "@/types/search";
import { computeWeights } from "./scoring";

export function buildStructuredQuery(
  input: SearchInput,
  interpretation: FreeTextInterpretation,
  interpretedBy: StructuredQuery["interpretedBy"],
): StructuredQuery {
  const scene = getScene(input.scene)!;

  // 条件の統合
  const preferences: PreferenceSelection[] = input.preferences.map((p) => ({ ...p }));
  for (const extra of interpretation.preferences) {
    const existing = preferences.find((p) => p.id === extra.id);
    if (!existing) preferences.push(extra);
    else if (extra.level === "must") existing.level = "must";
  }

  // 予算の統合
  const notes = [...interpretation.notes];
  const effectiveInput: SearchInput = { ...input, preferences };
  if (input.budgetMax === null && interpretation.budgetMax !== null) {
    effectiveInput.budgetMax = interpretation.budgetMax;
    notes.push(`ご予算を ${interpretation.budgetMax.toLocaleString("ja-JP")}円以内 として検索しました`);
  } else if (input.budgetMax !== null && interpretation.budgetMax !== null && input.budgetMax !== interpretation.budgetMax) {
    notes.push("文章中のご予算より、フォームで選んだご予算を優先しました");
  }

  // 選定基準の説明文
  const extraLabels = preferences.map((p) => `「${getPreference(p.id).label}${p.level === "must" ? "（必須）" : ""}」`);
  const criteriaSummary =
    extraLabels.length > 0 ? `${scene.criteria}あわせて、${extraLabels.join("")}を考慮しています。` : scene.criteria;

  return {
    input: effectiveInput,
    preferences,
    keywords: interpretation.keywords,
    weights: computeWeights(input.scene, preferences),
    criteriaSummary,
    interpretedNotes: notes,
    scenePhrase: interpretation.scenePhrase ?? scene.phrase,
    interpretedBy,
  };
}

/** 画面表示用に、StructuredQuery を QuerySummary へ変換する */
export function toQuerySummary(query: StructuredQuery): QuerySummary {
  return {
    input: query.input,
    preferences: query.preferences,
    keywords: query.keywords,
    criteriaSummary: query.criteriaSummary,
    interpretedNotes: query.interpretedNotes,
    interpretedBy: query.interpretedBy,
    weights: (Object.entries(query.weights) as [Axis, number][])
      .map(([axis, weight]) => ({ axis, label: AXIS_LABELS[axis], weight }))
      .sort((a, b) => b.weight - a.weight),
  };
}
