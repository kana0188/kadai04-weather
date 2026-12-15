"use client";

import { Heart } from "lucide-react";
import Link from "next/link";
import { useFavorites } from "@/lib/hooks/useStorage";

/** ヘッダーのお気に入りリンク（保存件数をバッジで表示） */
export function FavoritesNavLink() {
  const count = Object.keys(useFavorites()).length;
  return (
    <Link
      href="/favorites"
      className="group inline-flex items-center gap-2 rounded-full border border-line bg-surface/70 px-3.5 py-1.5 text-sm text-ink transition-colors hover:border-gold"
    >
      <Heart className="size-4 text-gold transition-transform group-hover:scale-110" strokeWidth={1.6} aria-hidden />
      <span className="hidden sm:inline">お気に入り</span>
      {count > 0 && (
        <span className="min-w-5 rounded-full bg-forest px-1.5 text-center text-[11px] leading-5 text-ivory" aria-label={`${count}件`}>
          {count}
        </span>
      )}
    </Link>
  );
}
