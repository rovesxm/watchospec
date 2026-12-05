"use client";

import * as React from "react";
import { QUICK_COLOR_SWATCHES } from "@/lib/domain/theme-studio";

export function ColorControl({
  label,
  value,
  onChange,
  description,
}: {
  label: string;
  value: string;
  onChange: (hex: string) => void;
  description?: string;
}) {
  const safePickerValue = /^#[0-9a-fA-F]{6}$/.test(value.trim())
    ? value.trim()
    : "#A8864A";

  return (
    <div className="space-y-2 rounded-[5px] border border-[var(--border-hairline)] bg-[var(--bg-subtle)]/40 p-3">
      <div className="flex items-start justify-between gap-2">
        <div>
          <label className="block text-xs font-semibold text-[var(--text-primary)]">
            {label}
          </label>
          {description && (
            <p className="text-[11px] text-[var(--text-secondary)]">
              {description}
            </p>
          )}
        </div>
        <span
          className="h-5 w-5 shrink-0 rounded-full border border-[var(--border-hairline)]"
          style={{ backgroundColor: safePickerValue }}
          title={safePickerValue}
        />
      </div>

      <div className="flex items-center gap-2">
        <input
          type="color"
          aria-label={`${label} color wheel`}
          value={safePickerValue}
          onChange={(e) => onChange(e.target.value.toUpperCase())}
          className="h-9 w-11 cursor-pointer rounded-[4px] border border-[var(--border-hairline)] bg-transparent p-0.5"
        />
        <input
          type="text"
          aria-label={`${label} hex value`}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="#A8864A"
          maxLength={7}
          className="h-9 w-full rounded-[4px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 font-mono text-xs text-[var(--text-primary)] focus:border-[var(--accent-color)] focus:outline-none"
        />
      </div>

      <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
        <span className="text-[10px] uppercase tracking-wider text-[var(--text-secondary)]">
          Quick:
        </span>
        {QUICK_COLOR_SWATCHES.map((swatch) => {
          const active = safePickerValue.toUpperCase() === swatch.hex;
          return (
            <button
              key={swatch.name}
              type="button"
              title={`${swatch.name} (${swatch.hex})`}
              onClick={() => onChange(swatch.hex)}
              className={`inline-flex items-center gap-1 rounded-[4px] border px-1.5 py-0.5 text-[10px] font-medium transition-colors ${
                active
                  ? "border-[var(--accent-color)] bg-[var(--bg-surface)] text-[var(--text-primary)]"
                  : "border-[var(--border-hairline)] bg-[var(--bg-surface)]/70 text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              <span
                className="inline-block h-2.5 w-2.5 rounded-full border border-black/15"
                style={{ backgroundColor: swatch.hex }}
              />
              {swatch.name}
            </button>
          );
        })}
      </div>
    </div>
  );
}
