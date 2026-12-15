/** 検索中の表示（スケルトンUI） */
export function LoadingState({ message = "あなたのシーンにふさわしいお店を探しています。", cards = 3 }: { message?: string; cards?: number }) {
  return (
    <div role="status" aria-live="polite" className="space-y-8">
      <p className="flex items-center justify-center gap-3 text-center font-serif text-[15px] text-forest">
        <span className="size-1.5 animate-pulse rounded-full bg-gold" aria-hidden />
        {message}
      </p>
      {Array.from({ length: cards }, (_, i) => (
        <div key={i} className="grid overflow-hidden rounded-sm border border-line bg-surface md:grid-cols-[5fr_7fr]">
          <div className="skeleton aspect-[4/3] rounded-none md:aspect-auto md:min-h-[22rem]" />
          <div className="space-y-5 p-8">
            <div className="skeleton h-3 w-24" />
            <div className="skeleton h-7 w-2/3" />
            <div className="skeleton h-3 w-1/2" />
            <div className="space-y-2 pt-3">
              <div className="skeleton h-4 w-full" />
              <div className="skeleton h-4 w-11/12" />
              <div className="skeleton h-4 w-3/5" />
            </div>
            <div className="flex gap-2 pt-2">
              <div className="skeleton h-6 w-24 rounded-full" />
              <div className="skeleton h-6 w-28 rounded-full" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
