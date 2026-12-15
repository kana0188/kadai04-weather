import { ExternalLink } from "lucide-react";
import type { Restaurant } from "@/types/restaurant";

/**
 * 公式サイト・予約ページ・Google マップへのリンク
 * 実データのリンクがある場合だけ表示します。架空店舗では、架空のURLを作らずに案内文を出します。
 */
export function ExternalLinks({ restaurant, layout = "inline" }: { restaurant: Restaurant; layout?: "inline" | "stack" }) {
  const { links } = restaurant;
  const items = [
    links.hotpepper && { href: links.hotpepper, label: "ホットペッパーで見る・予約する" },
    links.website && { href: links.website, label: "公式サイト" },
    links.googleMaps && { href: links.googleMaps, label: "Google マップで見る" },
  ].filter(Boolean) as { href: string; label: string }[];

  if (items.length === 0) {
    return (
      <p className="text-xs text-muted">
        {restaurant.kind === "mock" ? "架空の店舗のため、公式サイト・予約ページはありません。" : "外部ページへのリンクは取得できませんでした。"}
      </p>
    );
  }

  return (
    <div className={layout === "stack" ? "flex flex-col gap-2" : "flex flex-wrap gap-x-5 gap-y-2"}>
      {items.map((item) => (
        <a
          key={item.href}
          href={item.href}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-sm text-forest underline-offset-4 hover:text-gold hover:underline"
        >
          {item.label}
          <ExternalLink className="size-3.5" strokeWidth={1.6} aria-hidden />
        </a>
      ))}
    </div>
  );
}
