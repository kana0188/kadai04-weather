"use client";

import { Heart } from "lucide-react";
import { useFavorites, useIsClient } from "@/lib/hooks/useStorage";
import { addFavorite, removeFavorite } from "@/lib/storage";
import type { Restaurant } from "@/types/restaurant";
import type { SceneId } from "@/types/search";

interface Props {
  restaurant: Pick<Restaurant, "id" | "name" | "kind">;
  scene: SceneId | null;
  variant?: "button" | "icon";
}

/** お気に入りの登録・解除ボタン（LocalStorage に保存） */
export function FavoriteButton({ restaurant, scene, variant = "button" }: Props) {
  const favorites = useFavorites();
  const isClient = useIsClient();
  const saved = Boolean(favorites[restaurant.id]);

  const toggle = () => {
    if (saved) {
      removeFavorite(restaurant.id);
    } else {
      addFavorite({
        restaurantId: restaurant.id,
        scene,
        // 架空店舗の名前だけは控えておく（実在店舗の情報は保存しない）
        mockName: restaurant.kind === "mock" ? restaurant.name : undefined,
      });
    }
  };

  const label = saved ? "お気に入りから外す" : "お気に入りに追加";

  if (variant === "icon") {
    return (
      <button
        type="button"
        onClick={toggle}
        disabled={!isClient}
        aria-pressed={saved}
        aria-label={`${restaurant.name}を${label}`}
        className="grid size-10 place-items-center rounded-full border border-line bg-surface/90 text-gold backdrop-blur transition-colors hover:border-gold"
      >
        <Heart className="size-[18px]" strokeWidth={1.6} fill={saved ? "currentColor" : "none"} />
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={!isClient}
      aria-pressed={saved}
      className={`inline-flex items-center justify-center gap-2 rounded-sm border px-4 py-2.5 text-sm transition-colors ${
        saved ? "border-gold bg-gold-soft text-ink" : "border-line bg-surface text-ink hover:border-gold"
      }`}
    >
      <Heart className="size-4 text-gold" strokeWidth={1.6} fill={saved ? "currentColor" : "none"} aria-hidden />
      {saved ? "保存済み" : "お気に入り"}
    </button>
  );
}
