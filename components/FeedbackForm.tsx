"use client";

import { Check, Star } from "lucide-react";
import { useState } from "react";
import { formatDate } from "@/lib/display";
import { useFeedbacks, useIsClient } from "@/lib/hooks/useStorage";
import { deleteFeedback, saveFeedback, type FeedbackEntry, type Rating } from "@/lib/storage";

const ITEMS = [
  { key: "food", label: "料理" },
  { key: "atmosphere", label: "雰囲気" },
  { key: "service", label: "接客" },
  { key: "conversation", label: "会話のしやすさ" },
] as const;

const REVISIT = [
  { value: "yes", label: "また行きたい" },
  { value: "maybe", label: "機会があれば" },
  { value: "no", label: "今回限り" },
] as const;

type Draft = Omit<FeedbackEntry, "updatedAt" | "restaurantId">;

const EMPTY: Draft = { visitDate: "", food: 0, atmosphere: 0, service: 0, conversation: 0, revisit: null };

function StarRating({ label, value, onChange }: { label: string; value: Rating; onChange: (v: Rating) => void }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <span className="text-sm">{label}</span>
      <div role="radiogroup" aria-label={label} className="flex gap-1">
        {([1, 2, 3, 4, 5] as const).map((n) => (
          <button
            key={n}
            type="button"
            role="radio"
            aria-checked={value === n}
            aria-label={`${n}点`}
            onClick={() => onChange(value === n ? 0 : n)}
            className="p-0.5 text-gold transition-transform hover:scale-110"
          >
            <Star className="size-5" strokeWidth={1.4} fill={n <= value ? "currentColor" : "none"} />
          </button>
        ))}
      </div>
    </div>
  );
}

/**
 * 利用後の評価（あなた自身の評価）
 * 外部サービスの口コミとは別に、このブラウザにだけ保存されます。
 */
export function FeedbackForm({ restaurantId }: { restaurantId: string }) {
  const isClient = useIsClient();
  const saved = useFeedbacks()[restaurantId];
  if (!isClient) return <div className="skeleton h-64" />;
  // 店舗が変わったときだけフォームを作り直す（保存済みの値は初期値として使う）
  return <FeedbackFormInner key={restaurantId} restaurantId={restaurantId} saved={saved} />;
}

function FeedbackFormInner({ restaurantId, saved }: { restaurantId: string; saved?: FeedbackEntry }) {
  const [draft, setDraft] = useState<Draft>(saved ? { ...EMPTY, ...saved } : EMPTY);
  const [justSaved, setJustSaved] = useState(false);
  const isEmpty = !draft.visitDate && !draft.revisit && ITEMS.every((i) => draft[i.key] === 0);

  const update = (patch: Partial<Draft>) => {
    setDraft((d) => ({ ...d, ...patch }));
    setJustSaved(false);
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        saveFeedback({ restaurantId, ...draft });
        setJustSaved(true);
      }}
      className="space-y-5"
    >
      <div>
        <label htmlFor="visitDate" className="mb-2 block text-xs tracking-wider text-muted">
          利用日
        </label>
        <input
          id="visitDate"
          type="date"
          value={draft.visitDate}
          onChange={(e) => update({ visitDate: e.target.value })}
          className="w-full rounded-sm border border-line bg-surface px-4 py-2.5 text-sm focus:border-forest focus:outline-none"
        />
      </div>

      <div className="space-y-3">
        {ITEMS.map((item) => (
          <StarRating key={item.key} label={item.label} value={draft[item.key]} onChange={(v) => update({ [item.key]: v })} />
        ))}
      </div>

      <div>
        <p className="mb-2 text-xs tracking-wider text-muted" id="revisit-label">
          また利用したいですか？
        </p>
        <div role="radiogroup" aria-labelledby="revisit-label" className="flex flex-wrap gap-2">
          {REVISIT.map((r) => (
            <button
              key={r.value}
              type="button"
              role="radio"
              aria-checked={draft.revisit === r.value}
              onClick={() => update({ revisit: draft.revisit === r.value ? null : r.value })}
              className={`rounded-sm border px-3 py-2 text-xs whitespace-nowrap transition-colors ${
                draft.revisit === r.value ? "border-forest bg-forest text-ivory" : "border-line hover:border-gold"
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3 pt-1">
        <button
          type="submit"
          disabled={isEmpty}
          className="rounded-sm bg-forest px-5 py-2.5 text-sm text-ivory transition-colors hover:bg-forest-deep disabled:opacity-40"
        >
          評価を保存する
        </button>
        {saved && (
          <button
            type="button"
            onClick={() => {
              deleteFeedback(restaurantId);
              setDraft(EMPTY);
              setJustSaved(false);
            }}
            className="text-xs text-muted underline-offset-4 hover:text-danger hover:underline"
          >
            評価を削除
          </button>
        )}
        <span aria-live="polite" className="text-xs text-forest">
          {justSaved && (
            <span className="inline-flex items-center gap-1">
              <Check className="size-3.5" aria-hidden />
              保存しました
            </span>
          )}
          {!justSaved && saved && <span className="text-muted">最終更新：{formatDate(saved.updatedAt)}</span>}
        </span>
      </div>
    </form>
  );
}
