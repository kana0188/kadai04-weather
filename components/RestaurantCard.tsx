import { ArrowRight, Info, MapPin, Star, TriangleAlert, Utensils, Wallet } from "lucide-react";
import Link from "next/link";
import { restaurantHref, sourceLabel } from "@/lib/display";
import type { Recommendation } from "@/types/api";
import type { SearchInput } from "@/types/search";
import { ConditionList } from "./ConditionList";
import { ExternalLinks } from "./ExternalLinks";
import { FavoriteButton } from "./FavoriteButton";
import { MatchScore } from "./MatchScore";
import { Photo } from "./Photo";

interface Props {
  recommendation: Recommendation;
  input: SearchInput;
}

/**
 * 検索結果の店舗カード
 * 情報の優先順位：写真 → 店名 → 推薦理由 → 条件 → 注意点 → 口コミ評価（控えめに）
 */
export function RestaurantCard({ recommendation, input }: Props) {
  const { restaurant: r, rank, matchScore, reasons, cautions, unverified, conditions } = recommendation;
  const budget = input.timeSlot === "lunch" && r.lunchBudget ? r.lunchBudget : r.budget;
  const points = r.mock?.highlights ?? r.features?.value ?? [];
  const href = restaurantHref(r.id, input);

  return (
    <article className="group fade-in overflow-hidden rounded-sm border border-line bg-surface shadow-soft" style={{ animationDelay: `${rank * 80}ms` }}>
      <div className="grid md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        {/* 写真（十分な面積を確保） */}
        <div className="relative">
          <Photo photo={r.photos[0]} className="aspect-[4/3] md:aspect-auto md:h-full md:min-h-[26rem]" />
          <div className="absolute top-3 right-3">
            <FavoriteButton restaurant={r} scene={input.scene} variant="icon" />
          </div>
        </div>

        <div className="flex flex-col gap-6 p-6 sm:p-8">
          {/* 順位・店名 */}
          <header className="flex items-start justify-between gap-4">
            <div className="space-y-2">
              <p className="flex items-center gap-2 text-[11px] tracking-[0.15em] text-gold">
                <span className="font-display text-lg leading-none italic">No.{rank}</span>
                <span className="text-muted">Scene. の選定順</span>
              </p>
              <h3 className="font-serif text-xl leading-snug font-medium text-forest sm:text-2xl">{r.name}</h3>
              <p className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="size-3.5" strokeWidth={1.5} aria-hidden />
                  {r.area}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Utensils className="size-3.5" strokeWidth={1.5} aria-hidden />
                  {r.genre?.value ?? "ジャンル未確認"}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Wallet className="size-3.5" strokeWidth={1.5} aria-hidden />
                  {budget ? budget.value.label : "予算未確認"}
                  {input.timeSlot === "lunch" && r.lunchBudget && "（ランチ）"}
                </span>
              </p>
            </div>
            {matchScore !== null && <MatchScore score={matchScore} />}
          </header>

          {/* 推薦理由（いちばん目立たせる） */}
          <div className="border-l-2 border-gold pl-4">
            <p className="mb-1.5 text-[11px] tracking-[0.15em] text-muted">おすすめする理由</p>
            <div className="space-y-1.5 font-serif text-[15px] leading-relaxed text-ink">
              {reasons.map((reason) => (
                <p key={reason}>{reason}</p>
              ))}
            </div>
          </div>

          {points.length > 0 && (
            <ul className="flex flex-wrap gap-2">
              {points.slice(0, 3).map((p) => (
                <li key={p} className="rounded-full bg-mist px-3 py-1 text-xs text-ink">
                  {p}
                </li>
              ))}
            </ul>
          )}

          <div className="space-y-2">
            <p className="text-[11px] tracking-[0.15em] text-muted">ご希望の条件</p>
            <ConditionList conditions={conditions} compact />
          </div>

          {/* 注意点・未確認事項 */}
          {(cautions.length > 0 || unverified.length > 0) && (
            <div className="space-y-2 rounded-sm bg-ivory px-4 py-3">
              <p className="flex items-center gap-1.5 text-[11px] tracking-[0.15em] text-caution">
                <TriangleAlert className="size-3.5" strokeWidth={1.6} aria-hidden />
                選ぶ前に知っておきたいこと
              </p>
              <ul className="space-y-1 text-[13px] leading-relaxed text-ink/90">
                {cautions.slice(0, 2).map((c) => (
                  <li key={c}>・{c}</li>
                ))}
              </ul>
              {unverified.length > 0 && (
                <p className="flex items-start gap-1.5 text-xs text-muted">
                  <Info className="mt-0.5 size-3.5 shrink-0" strokeWidth={1.6} aria-hidden />
                  未確認：{unverified.join("、")}
                </p>
              )}
            </div>
          )}

          {/* 口コミ評価（推薦理由より控えめに） */}
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-muted">
            {r.rating ? (
              <span className="inline-flex items-center gap-1.5">
                <Star className="size-3.5 text-gold" strokeWidth={1.6} fill="currentColor" aria-hidden />
                Google 口コミ {r.rating.value.rating.toFixed(1)}（{r.rating.value.count.toLocaleString("ja-JP")}件）
                {r.rating.source === "mock" && <span className="text-[11px]">※サンプル値</span>}
              </span>
            ) : (
              <span>Google 口コミ評価：未確認</span>
            )}
            <span className="text-[11px]">情報元：{r.sources.map(sourceLabel).join("・")}</span>
          </div>

          <footer className="mt-auto flex flex-col gap-4 border-t border-line pt-5 sm:flex-row sm:items-center sm:justify-between">
            <ExternalLinks restaurant={r} />
            <Link
              href={href}
              className="group/link inline-flex shrink-0 items-center justify-center gap-2 rounded-sm bg-forest px-5 py-2.5 text-sm text-ivory transition-colors hover:bg-forest-deep"
            >
              詳細を見る
              <ArrowRight className="size-4 transition-transform group-hover/link:translate-x-0.5" strokeWidth={1.6} aria-hidden />
            </Link>
          </footer>
        </div>
      </div>
    </article>
  );
}
