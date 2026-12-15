"use client";

import { useSearchParams } from "next/navigation";
import { fromSearchParams } from "@/lib/validation";
import { SearchForm } from "./SearchForm";

/**
 * URLに検索条件が付いていれば、フォームに反映して表示する
 * （結果ページの「条件を編集」から戻ってきたときに、入力をやり直さなくて済むように）
 */
export function SearchSection() {
  const params = useSearchParams();
  const parsed = params.has("scene") ? fromSearchParams(params) : null;
  const initial = parsed?.ok ? parsed.value : undefined;
  // 条件が変わったらフォームを作り直す
  return <SearchForm key={params.toString()} initial={initial} />;
}
