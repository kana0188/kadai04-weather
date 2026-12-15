import type { Metadata } from "next";
import { FavoritesView } from "@/components/FavoritesView";

export const metadata: Metadata = { title: "お気に入り" };

export default function FavoritesPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-10 px-5 pt-10 sm:px-8 sm:pt-14">
      <div className="space-y-3">
        <p className="font-display text-base tracking-[0.2em] text-gold uppercase">Favorites</p>
        <h1 className="font-serif text-2xl font-medium text-forest sm:text-[2rem]">お気に入り</h1>
        <p className="text-sm text-muted">
          保存したお店と、あなた自身のメモ・評価です。この情報はお使いのブラウザにだけ保存されます。
        </p>
      </div>
      <FavoritesView />
    </div>
  );
}
