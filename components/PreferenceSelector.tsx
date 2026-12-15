"use client";

import { Check } from "lucide-react";
import { PREFERENCES } from "@/data/options";
import type { PreferenceId, PreferenceLevel, PreferenceSelection } from "@/types/search";

interface Props {
  value: PreferenceSelection[];
  onChange: (next: PreferenceSelection[]) => void;
}

/**
 * 重視する条件の選択（複数選択できるチップ）
 * 個室・禁煙は、選択すると「できれば／必須」を切り替えられます。
 */
export function PreferenceSelector({ value, onChange }: Props) {
  const isSelected = (id: PreferenceId) => value.some((p) => p.id === id);

  const toggle = (id: PreferenceId) => {
    onChange(isSelected(id) ? value.filter((p) => p.id !== id) : [...value, { id, level: "want" }]);
  };

  const setLevel = (id: PreferenceId, level: PreferenceLevel) => {
    onChange(value.map((p) => (p.id === id ? { ...p, level } : p)));
  };

  const requirable = PREFERENCES.filter((p) => p.canBeRequired && isSelected(p.id));

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2.5">
        {PREFERENCES.map((pref) => {
          const selected = isSelected(pref.id);
          return (
            <button
              key={pref.id}
              type="button"
              aria-pressed={selected}
              onClick={() => toggle(pref.id)}
              className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-sm transition-colors duration-200 ${
                selected
                  ? "border-forest bg-forest text-ivory"
                  : "border-line bg-surface text-ink hover:border-gold/70"
              }`}
            >
              {selected && <Check className="size-3.5 text-gold" strokeWidth={2.2} aria-hidden />}
              {pref.label}
            </button>
          );
        })}
      </div>

      {requirable.length > 0 && (
        <div className="space-y-3 rounded-sm border border-line bg-mist/60 p-4">
          <p className="text-xs text-muted">条件の重要度を選べます。「必須」にした条件を満たさないことが分かったお店は、候補から外します。</p>
          {requirable.map((pref) => {
            const level = value.find((p) => p.id === pref.id)?.level ?? "want";
            return (
              <div key={pref.id} className="flex flex-wrap items-center justify-between gap-3">
                <span className="text-sm font-medium">{pref.label}</span>
                <div role="radiogroup" aria-label={`${pref.label}の重要度`} className="inline-flex rounded-full border border-line bg-surface p-0.5 text-xs">
                  {(["want", "must"] as const).map((lv) => (
                    <button
                      key={lv}
                      type="button"
                      role="radio"
                      aria-checked={level === lv}
                      onClick={() => setLevel(pref.id, lv)}
                      className={`rounded-full px-4 py-1.5 transition-colors ${
                        level === lv ? "bg-forest text-ivory" : "text-muted hover:text-ink"
                      }`}
                    >
                      {lv === "want" ? "できれば" : "必須"}
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
