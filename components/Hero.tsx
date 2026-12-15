import { ArrowRight } from "lucide-react";
import Link from "next/link";

export function Hero() {
  return (
    <section className="mx-auto grid max-w-6xl items-center gap-12 px-5 pt-12 pb-16 sm:px-8 md:grid-cols-[1.1fr_0.9fr] md:pt-20 md:pb-24">
      <div className="fade-in space-y-8">
        <p className="font-display text-lg tracking-wide text-gold italic sm:text-xl">Find the right place for the right moment.</p>
        <h1 className="font-serif text-[2.1rem] leading-[1.5] font-medium text-forest sm:text-5xl sm:leading-[1.45]">
          大切な時間に、
          <br />
          ふさわしい一軒を。
        </h1>
        <div className="h-px w-16 bg-gold" aria-hidden />
        <p className="max-w-md text-[15px] leading-loose text-muted">
          何を食べるかではなく、誰と、どんな時間を過ごしたいか。
          <br className="hidden sm:inline" />
          利用シーンや相手との関係性、ご予算、空間の好みから、その時間にふさわしいお店を最大3軒まで厳選してご提案します。
        </p>
        <div className="flex flex-wrap items-center gap-4">
          <Link
            href="#search"
            className="group inline-flex items-center gap-3 rounded-sm bg-forest px-7 py-3.5 text-sm tracking-wider text-ivory transition-colors hover:bg-forest-deep"
          >
            シーンから探す
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" strokeWidth={1.6} aria-hidden />
          </Link>
          <Link href="/favorites" className="text-sm text-muted underline-offset-4 hover:text-forest hover:underline">
            お気に入りを見る
          </Link>
        </div>
      </div>

      <div className="fade-in relative mx-auto w-full max-w-sm md:max-w-none" style={{ animationDelay: "120ms" }}>
        <div className="absolute -inset-3 -z-10 translate-x-5 translate-y-5 border border-gold/50" aria-hidden />
        {/* eslint-disable-next-line @next/next/no-img-element -- ローカルのSVGイラストのため最適化は不要 */}
        <img
          src="/images/hero.svg"
          alt="キャンドルとワイングラスが置かれたテーブルのイラスト"
          className="aspect-[9/11] w-full object-cover shadow-soft"
        />
        <p className="mt-3 text-right font-display text-sm text-muted italic">— for every meaningful moment</p>
      </div>
    </section>
  );
}
