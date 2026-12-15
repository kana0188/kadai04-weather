import Link from "next/link";
import type { ReactNode } from "react";
import { UNVERIFIED, axisLevel, describeBoolean, restaurantHref, sourceLabel } from "@/lib/display";
import type { Recommendation } from "@/types/api";
import type { Fact } from "@/types/restaurant";
import type { Axis, SearchInput } from "@/types/search";
import { StatusIcon } from "./ConditionList";

interface Row {
  label: string;
  render: (rec: Recommendation) => ReactNode;
}

function Source({ fact }: { fact: Fact<unknown> | null }) {
  if (!fact) return null;
  return <span className="mt-0.5 block text-[10px] text-muted">{sourceLabel(fact.source)}</span>;
}

function Unverified() {
  return <span className="text-caution">{UNVERIFIED}</span>;
}

function BooleanCell({ fact }: { fact: Fact<boolean> | null }) {
  const { text, status } = describeBoolean(fact);
  return (
    <span className="inline-flex items-start gap-1.5">
      <StatusIcon status={status} className="mt-1 size-3.5" />
      <span>
        <span className={status === "unknown" ? "text-caution" : ""}>{text}</span>
        {fact?.note && <span className="block text-[11px] text-muted">{fact.note}</span>}
        <Source fact={fact} />
      </span>
    </span>
  );
}

/** 雰囲気・会話のしやすさは、モックの架空データでのみ表示できる */
function AxisCell({ rec, axis }: { rec: Recommendation; axis: Axis }) {
  const value = rec.restaurant.mock?.axes[axis];
  if (value === undefined) return <Unverified />;
  return (
    <span>
      {axisLevel(value)}
      <span className="mt-0.5 block text-[10px] text-muted">架空の評価</span>
    </span>
  );
}

function List({ items, empty = "—" }: { items: string[]; empty?: string }) {
  if (items.length === 0) return <span className="text-muted">{empty}</span>;
  return (
    <ul className="space-y-1">
      {items.map((t) => (
        <li key={t} className="leading-relaxed">
          ・{t}
        </li>
      ))}
    </ul>
  );
}

/**
 * 比較表：最大3店舗を同じ評価軸で並べる
 * 取得できない項目は「未確認」と表示する
 */
export function ComparisonTable({ results, input }: { results: Recommendation[]; input: SearchInput }) {
  const hasScore = results.some((r) => r.matchScore !== null);

  const rows: Row[] = [
    ...(hasScore
      ? [{ label: "シーン適合度", render: (rec: Recommendation) => <span className="font-display text-2xl text-forest">{rec.matchScore}</span> }]
      : []),
    {
      label: "予算",
      render: ({ restaurant: r }) => {
        const b = input.timeSlot === "lunch" && r.lunchBudget ? r.lunchBudget : r.budget;
        return b ? (
          <span>
            {b.value.label}
            <Source fact={b} />
          </span>
        ) : (
          <Unverified />
        );
      },
    },
    {
      label: "料理ジャンル",
      render: ({ restaurant: r }) =>
        r.genre ? (
          <span>
            {r.genre.value}
            <Source fact={r.genre} />
          </span>
        ) : (
          <Unverified />
        ),
    },
    { label: "個室", render: ({ restaurant: r }) => <BooleanCell fact={r.privateRoom} /> },
    { label: "禁煙", render: ({ restaurant: r }) => <BooleanCell fact={r.nonSmoking} /> },
    {
      label: "アクセス",
      render: ({ restaurant: r }) =>
        r.access ? (
          <span>
            {r.access.value}
            <Source fact={r.access} />
          </span>
        ) : (
          <Unverified />
        ),
    },
    { label: "会話のしやすさ", render: (rec) => <AxisCell rec={rec} axis="conversation" /> },
    { label: "空間・雰囲気", render: (rec) => <AxisCell rec={rec} axis="atmosphere" /> },
    {
      label: "おすすめ理由",
      // 同じシーンでは理由文が似るため、店舗ごとに異なる「おすすめポイント」を優先して並べる
      render: (rec) => {
        const points = rec.restaurant.mock?.highlights ?? rec.restaurant.features?.value ?? [];
        return points.length > 0 ? <List items={points.slice(0, 2)} /> : <span className="font-serif leading-relaxed">{rec.reasons[0]}</span>;
      },
    },
    { label: "注意点", render: (rec) => <List items={rec.cautions.slice(0, 3)} /> },
    { label: "未確認事項", render: (rec) => <List items={rec.unverified} empty="なし" /> },
  ];

  return (
    <div className="overflow-x-auto rounded-sm border border-line bg-surface shadow-soft">
      <table className="w-full min-w-[640px] border-collapse text-left text-[13px]">
        <caption className="sr-only">候補店舗の比較表</caption>
        <thead>
          <tr className="border-b border-line">
            <th scope="col" className="sticky left-0 z-10 w-32 bg-surface p-4 text-[11px] font-normal tracking-[0.15em] text-muted">
              比較項目
            </th>
            {results.map((rec) => (
              <th key={rec.restaurant.id} scope="col" className="min-w-[12rem] p-4 align-bottom font-normal">
                <span className="block font-display text-base text-gold italic">No.{rec.rank}</span>
                <Link href={restaurantHref(rec.restaurant.id, input)} className="font-serif text-[15px] font-medium text-forest hover:underline">
                  {rec.restaurant.name}
                </Link>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.label} className="border-b border-line last:border-b-0">
              <th scope="row" className="sticky left-0 z-10 bg-surface p-4 align-top text-xs font-medium whitespace-nowrap text-muted">
                {row.label}
              </th>
              {results.map((rec) => (
                <td key={rec.restaurant.id} className="p-4 align-top">
                  {row.render(rec)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
