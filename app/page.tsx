import { ListChecks, Scale, Sparkles } from "lucide-react";
import { Suspense } from "react";
import { Hero } from "@/components/Hero";
import { SearchForm } from "@/components/SearchForm";
import { SearchSection } from "@/components/SearchSection";

const STEPS = [
  {
    icon: Sparkles,
    title: "シーンから選ぶ",
    text: "料理のジャンルではなく、誰と、どんな時間を過ごすかから探し始めます。",
  },
  {
    icon: ListChecks,
    title: "最大3軒に厳選",
    text: "たくさんの候補ではなく、目的に合うお店だけを、理由と注意点を添えてご提案します。",
  },
  {
    icon: Scale,
    title: "同じ基準で比べる",
    text: "予算・個室・会話のしやすさなどを並べて比較し、迷わず決められます。",
  },
];

export default function HomePage() {
  return (
    <>
      <Hero />

      <section className="border-y border-line bg-surface">
        <div className="mx-auto grid max-w-6xl gap-8 px-5 py-12 sm:px-8 md:grid-cols-3">
          {STEPS.map(({ icon: Icon, title, text }) => (
            <div key={title} className="flex gap-4">
              <Icon className="mt-1 size-5 shrink-0 text-gold" strokeWidth={1.4} aria-hidden />
              <div>
                <h2 className="font-serif text-base font-medium text-forest">{title}</h2>
                <p className="mt-1 text-sm leading-relaxed text-muted">{text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section id="search" className="mx-auto max-w-4xl scroll-mt-24 px-5 pt-20 sm:px-8">
        <div className="mb-12 text-center">
          <p className="font-display text-base tracking-[0.2em] text-gold uppercase">Concierge</p>
          <h2 className="mt-3 font-serif text-2xl font-medium text-forest sm:text-3xl">今日は、どんな時間を過ごしたいですか？</h2>
          <p className="mt-4 text-sm text-muted">その時間を、少し特別に。いくつかの質問にお答えください。</p>
        </div>
        <div className="rounded-sm border border-line bg-surface/60 p-5 sm:p-10">
          {/* URLの検索条件を読むコンポーネントは Suspense で囲む（Next.js の要件） */}
          <Suspense fallback={<SearchForm />}>
            <SearchSection />
          </Suspense>
        </div>
      </section>
    </>
  );
}
