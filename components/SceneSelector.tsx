"use client";

import {
  Briefcase,
  Check,
  Compass,
  Gift,
  Handshake,
  HeartHandshake,
  House,
  Luggage,
  MessagesSquare,
  Sparkles,
  User,
  Users,
  Wine,
  type LucideIcon,
} from "lucide-react";
import { SCENES } from "@/data/scenes";
import type { SceneId } from "@/types/search";

/** シーンごとのアイコン（UIの関心事なので、データではなくコンポーネント側で対応付ける） */
const ICONS: Record<SceneId, LucideIcon> = {
  business: Briefcase,
  gratitude: HeartHandshake,
  "first-meeting": Handshake,
  date: Wine,
  friends: Users,
  girls: Sparkles,
  anniversary: Gift,
  family: House,
  solo: User,
  travel: Luggage,
  meeting: MessagesSquare,
  other: Compass,
};

interface Props {
  value: SceneId | null;
  onChange: (scene: SceneId) => void;
  invalid?: boolean;
}

export function SceneSelector({ value, onChange, invalid }: Props) {
  return (
    <div
      role="radiogroup"
      aria-label="利用シーン"
      aria-invalid={invalid || undefined}
      className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4"
    >
      {SCENES.map((scene) => {
        const Icon = ICONS[scene.id];
        const selected = value === scene.id;
        return (
          <button
            key={scene.id}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onChange(scene.id)}
            className={`group relative flex flex-col items-start gap-3 rounded-sm border p-4 text-left transition-all duration-200 sm:p-5 ${
              selected
                ? "border-forest bg-forest text-ivory shadow-soft"
                : "border-line bg-surface hover:-translate-y-0.5 hover:border-gold/70"
            }`}
          >
            <span className="flex w-full items-start justify-between">
              <Icon className={`size-5 ${selected ? "text-gold" : "text-forest"}`} strokeWidth={1.4} aria-hidden />
              {selected && <Check className="size-4 text-gold" strokeWidth={2} aria-hidden />}
            </span>
            <span className="space-y-1">
              <span className={`block font-display text-[13px] italic ${selected ? "text-ivory/70" : "text-gold"}`}>
                {scene.english}
              </span>
              <span className="block font-serif text-[15px] font-medium sm:text-base">{scene.label}</span>
              <span className={`block text-xs leading-relaxed ${selected ? "text-ivory/80" : "text-muted"}`}>
                {scene.description}
              </span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
