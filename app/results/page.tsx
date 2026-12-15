import type { Metadata } from "next";
import { Suspense } from "react";
import { LoadingState } from "@/components/LoadingState";
import { ResultsView } from "@/components/ResultsView";

export const metadata: Metadata = { title: "検索結果" };

/**
 * 検索結果ページ（/results?scene=...&area=...）
 * 検索条件はURLのクエリにあるため、URLを読むクライアントコンポーネントを Suspense で囲んでいます。
 */
export default function ResultsPage() {
  return (
    <div className="mx-auto max-w-6xl px-5 pt-10 sm:px-8 sm:pt-14">
      <Suspense fallback={<LoadingState />}>
        <ResultsView />
      </Suspense>
    </div>
  );
}
