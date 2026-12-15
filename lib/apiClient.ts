/**
 * ブラウザから自分のサーバー（Route Handler）を呼び出す関数
 *
 * ブラウザは Google やホットペッパーに直接アクセスしません。
 * 必ず自分のサーバーの /api/... を呼び出し、サーバーが外部APIとやり取りします。
 *
 *   ブラウザ（この関数） ──▶ /api/search ──▶ 外部API
 *                       ◀── 整形済みJSON ◀──
 */
import { toSearchParams } from "@/lib/validation";
import type { ApiErrorResponse, RestaurantDetailResponse, SearchResponse } from "@/types/api";
import type { SearchInput } from "@/types/search";

export class ApiRequestError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly details?: string[],
  ) {
    super(message);
    this.name = "ApiRequestError";
  }
}

/** レスポンスを確認し、エラーならサーバーが返したメッセージで例外を投げる */
async function handle<T>(res: Response): Promise<T> {
  if (res.ok) return (await res.json()) as T;
  let body: ApiErrorResponse | null = null;
  try {
    body = (await res.json()) as ApiErrorResponse;
  } catch {
    // JSON でないエラー（ネットワーク機器のエラーページなど）
  }
  throw new ApiRequestError(body?.error ?? "通信に失敗しました。", res.status, body?.details);
}

/** 検索：POST /api/search */
export async function requestSearch(input: SearchInput, signal?: AbortSignal): Promise<SearchResponse> {
  const res = await fetch("/api/search", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
    signal,
  });
  return handle<SearchResponse>(res);
}

/** 店舗詳細：GET /api/restaurants/[id]（検索条件があれば評価も一緒に取得） */
export async function requestRestaurant(
  id: string,
  input: SearchInput | null,
  signal?: AbortSignal,
): Promise<RestaurantDetailResponse> {
  const query = input ? `?${toSearchParams(input).toString()}` : "";
  const res = await fetch(`/api/restaurants/${encodeURIComponent(id)}${query}`, { signal });
  return handle<RestaurantDetailResponse>(res);
}
