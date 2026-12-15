import { CircleCheck, CircleDashed, CircleX } from "lucide-react";
import type { ConditionCheck, ConditionStatus } from "@/types/api";

const STATUS: Record<ConditionStatus, { icon: typeof CircleCheck; label: string; className: string }> = {
  met: { icon: CircleCheck, label: "満たしています", className: "text-forest" },
  unmet: { icon: CircleX, label: "満たしていません", className: "text-danger" },
  unknown: { icon: CircleDashed, label: "未確認", className: "text-caution" },
};

export function StatusIcon({ status, className = "size-4" }: { status: ConditionStatus; className?: string }) {
  const { icon: Icon, label, className: color } = STATUS[status];
  return <Icon className={`${className} shrink-0 ${color}`} strokeWidth={1.6} aria-label={label} />;
}

/** 条件の確認結果を一覧表示する（✓ 満たす／✕ 満たさない／◌ 未確認） */
export function ConditionList({ conditions, compact = false }: { conditions: ConditionCheck[]; compact?: boolean }) {
  if (conditions.length === 0) {
    return <p className="text-xs text-muted">確認する条件の指定はありません。</p>;
  }
  return (
    <ul className={compact ? "flex flex-wrap gap-x-4 gap-y-1.5" : "space-y-2"}>
      {conditions.map((c) => (
        <li key={c.key} className="flex items-start gap-1.5 text-[13px] leading-snug">
          <StatusIcon status={c.status} className="mt-0.5 size-3.5" />
          <span>
            {c.label}
            {c.level === "must" && <span className="ml-1 text-[11px] text-gold">必須</span>}
            {c.status === "unknown" && <span className="ml-1 text-[11px] text-caution">未確認</span>}
            {!compact && c.detail && <span className="ml-1.5 text-xs text-muted">（{c.detail}）</span>}
          </span>
        </li>
      ))}
    </ul>
  );
}
