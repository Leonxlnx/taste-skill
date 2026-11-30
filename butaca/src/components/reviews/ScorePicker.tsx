"use client";

import { SCORE_MAX, SCORE_MIN } from "@/lib/categories";

const VALUES = Array.from({ length: SCORE_MAX - SCORE_MIN + 1 }, (_, i) => i + SCORE_MIN);

interface ScorePickerProps {
  name: string;
  value: number | null;
  onChange(value: number): void;
  invalid?: boolean;
  describedBy?: string;
  label: string;
}

/**
 * Diez casillas de radio: se recorre con las flechas del teclado como cualquier
 * grupo de radio nativo, y las casillas hasta la nota elegida quedan rellenas.
 */
export function ScorePicker({ name, value, onChange, invalid, describedBy, label }: ScorePickerProps) {
  return (
    <div
      role="radiogroup"
      aria-label={label}
      aria-invalid={invalid || undefined}
      aria-describedby={describedBy}
      className="grid grid-cols-10 gap-1"
    >
      {VALUES.map((n) => {
        const filled = value !== null && n <= value;
        const selected = value === n;
        return (
          <label
            key={n}
            className={`relative flex h-11 cursor-pointer items-center justify-center rounded-box text-[15px] font-semibold tabular transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-amber ${
              filled ? "bg-amber text-amber-ink" : "bg-well text-muted hover:bg-raised hover:text-ink"
            }`}
          >
            <input
              type="radio"
              name={name}
              value={n}
              checked={selected}
              onChange={() => onChange(n)}
              className="sr-only"
            />
            {n}
          </label>
        );
      })}
    </div>
  );
}
