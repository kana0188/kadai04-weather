import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

/** 結果なし・エラー・未登録などの「空の状態」を表示する共通コンポーネント */
export function EmptyState({
  icon: Icon,
  title,
  children,
  actions,
}: {
  icon: LucideIcon;
  title: string;
  children?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <div className="fade-in rounded-sm border border-line bg-surface px-6 py-14 text-center sm:px-12">
      <Icon className="mx-auto size-8 text-gold" strokeWidth={1.2} aria-hidden />
      <h2 className="mt-5 font-serif text-lg font-medium text-forest sm:text-xl">{title}</h2>
      {children && <div className="mx-auto mt-4 max-w-lg space-y-3 text-sm leading-relaxed text-muted">{children}</div>}
      {actions && <div className="mt-8 flex flex-wrap items-center justify-center gap-3">{actions}</div>}
    </div>
  );
}

export const primaryButtonClass =
  "inline-flex items-center gap-2 rounded-sm bg-forest px-6 py-3 text-sm text-ivory transition-colors hover:bg-forest-deep";
export const secondaryButtonClass =
  "inline-flex items-center gap-2 rounded-sm border border-line bg-surface px-6 py-3 text-sm text-ink transition-colors hover:border-gold";
