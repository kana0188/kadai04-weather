import type { Metadata } from "next";
import { Suspense } from "react";
import { RestaurantDetailView } from "@/components/RestaurantDetailView";

export const metadata: Metadata = { title: "店舗詳細" };

/**
 * 店舗詳細ページ（/restaurants/[id]）
 * URLの店舗IDと検索条件はクライアントコンポーネントで読み取り、/api/restaurants/[id] から情報を取得します。
 */
export default function RestaurantPage() {
  return (
    <div className="mx-auto max-w-6xl px-5 pt-10 sm:px-8">
      <Suspense fallback={<div className="skeleton aspect-[16/9] w-full" />}>
        <RestaurantDetailView />
      </Suspense>
    </div>
  );
}
