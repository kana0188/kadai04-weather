/**
 * GET /api/restaurants/[id]
 *
 * 店舗1件の詳細を返す Route Handler です。
 * クエリに検索条件（scene, area など）が付いている場合は、その条件での評価も一緒に返します。
 *
 * 例：/api/restaurants/mock-001?scene=business&area=札幌&time=dinner&people=2
 */
import { NextResponse, type NextRequest } from "next/server";
import { clientKey, isRateLimited } from "@/lib/rateLimit";
import { getRestaurantDetail } from "@/lib/services/restaurantService";
import { fromSearchParams } from "@/lib/validation";
import type { ApiErrorResponse, RestaurantDetailResponse } from "@/types/api";

const DETAIL_LIMIT_PER_MINUTE = 60;

export async function GET(
  request: NextRequest,
  ctx: RouteContext<"/api/restaurants/[id]">,
): Promise<NextResponse<RestaurantDetailResponse | ApiErrorResponse>> {
  if (isRateLimited(`detail:${clientKey(request)}`, DETAIL_LIMIT_PER_MINUTE)) {
    return NextResponse.json({ error: "短時間に多くのリクエストが行われました。" }, { status: 429 });
  }

  const { id } = await ctx.params;
  const params = request.nextUrl.searchParams;
  // 検索条件付きで開かれた場合だけ、条件を検証して評価に使う
  const validation = params.has("scene") ? fromSearchParams(params) : null;
  const input = validation?.ok ? validation.value : null;

  try {
    const result = await getRestaurantDetail(decodeURIComponent(id), input);
    if (!result.ok) return NextResponse.json({ error: result.error }, { status: result.status });
    return NextResponse.json(result.data);
  } catch (error) {
    console.error("[scene] detail failed:", error instanceof Error ? error.name : "UnknownError");
    return NextResponse.json({ error: "店舗情報の取得中に問題が発生しました。" }, { status: 500 });
  }
}
