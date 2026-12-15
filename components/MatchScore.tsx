import type { ScoreBreakdown } from "@/types/api";

/**
 * シーン適合度の表示（モックモードのみ）
 * ライブモードでは数値の根拠がないため、このコンポーネントは表示しません。
 */
export function MatchScore({ score, size = "md" }: { score: number; size?: "md" | "lg" }) {
  return (
    <div className="inline-flex flex-col items-end">
      <span className="text-[10px] tracking-[0.15em] text-muted">シーン適合度</span>
      <span className="flex items-baseline gap-0.5 text-forest">
        <span className={`font-display leading-none font-medium ${size === "lg" ? "text-5xl" : "text-4xl"}`}>{score}</span>
        <span className="text-xs text-muted">/100</span>
      </span>
      <span className="mt-1 text-[10px] text-muted">架空データによる参考値</span>
    </div>
  );
}

/** 評価軸ごとの内訳（重み・スコア）を細いバーで表示 */
export function ScoreBreakdownList({ breakdown }: { breakdown: ScoreBreakdown[] }) {
  return (
    <ul className="space-y-3">
      {breakdown.map((b) => (
        <li key={b.axis} className="grid grid-cols-[7.5rem_1fr_2.5rem] items-center gap-3 text-sm">
          <span>
            {b.label}
            <span className="ml-1 text-[11px] text-muted">{Math.round(b.weight * 100)}%</span>
          </span>
          <span className="h-1.5 overflow-hidden rounded-full bg-mist" aria-hidden>
            <span className="block h-full rounded-full bg-gold" style={{ width: `${b.score}%` }} />
          </span>
          <span className="text-right font-display text-base text-forest">{b.score}</span>
        </li>
      ))}
    </ul>
  );
}
