import Link from "next/link";
import { Suspense } from "react";
import { FavoritesNavLink } from "./FavoritesNavLink";
import { Logo } from "./Logo";
import { ModeBanner } from "./ModeBanner";

export function Header() {
  return (
    <header className="sticky top-0 z-40">
      {/* モード表示はリクエスト時に決まるため、Suspense で囲んで後から表示する */}
      <Suspense fallback={null}>
        <ModeBanner />
      </Suspense>
      <div className="border-b border-line bg-ivory/90 backdrop-blur supports-[backdrop-filter]:bg-ivory/75">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8">
          <Logo />
          <nav className="flex items-center gap-2 sm:gap-5" aria-label="メインナビゲーション">
            <Link href="/#search" className="text-sm text-muted transition-colors hover:text-forest">
              お店を探す
            </Link>
            <FavoritesNavLink />
          </nav>
        </div>
      </div>
    </header>
  );
}
