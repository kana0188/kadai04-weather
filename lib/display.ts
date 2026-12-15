/**
 * 画面表示用の小さなヘルパー（クライアント・サーバー共通）
 */
import { toSearchParams } from "@/lib/validation";
import type { DataSource, Fact } from "@/types/restaurant";
import type { SearchInput } from "@/types/search";

export const UNVERIFIED = "未確認";

export function sourceLabel(source: DataSource): string {
  return { mock: "デモデータ", google: "Google", hotpepper: "ホットペッパー" }[source];
}

/** あり／なし／未確認 の表示 */
export function describeBoolean(f: Fact<boolean> | null, yes = "あり", no = "なし"): { text: string; status: "met" | "unmet" | "unknown" } {
  if (!f) return { text: UNVERIFIED, status: "unknown" };
  return { text: f.value ? yes : no, status: f.value ? "met" : "unmet" };
}

/** 架空の評価軸の値（1〜5）を言葉に */
export function axisLevel(value: number): string {
  if (value >= 5) return "◎ とても良い";
  if (value >= 4) return "○ 良い";
  if (value >= 3) return "△ 普通";
  return "－ 控えめ";
}

/** 店舗詳細ページへのリンク（検索条件を引き継ぐ） */
export function restaurantHref(id: string, input?: SearchInput | null): string {
  const base = `/restaurants/${encodeURIComponent(id)}`;
  return input ? `${base}?${toSearchParams(input).toString()}` : base;
}

export function formatDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, "0")}.${String(d.getDate()).padStart(2, "0")}`;
}
