import * as React from "react";

/**
 * Refined neutral placeholder for watches without verified owner/licensed photography.
 * Strictly adheres to Rule A4: never shows unrelated or AI-generated watch photos.
 */
export function WatchPlaceholder({
  label = "Image pending",
  aspect = "aspect-[4/5]",
  className = "",
}: {
  label?: string;
  aspect?: string;
  className?: string;
}) {
  return (
    <div
      className={`relative flex flex-col items-center justify-center overflow-hidden bg-[var(--bg-subtle)] text-[var(--text-secondary)] ${aspect} ${className}`}
    >
      <svg
        viewBox="0 0 240 300"
        fill="none"
        className="h-3/4 w-3/4 max-w-[160px]"
        aria-hidden="true"
      >
        <path
          d="M90 36 H150 L146 84 H94 L90 36 Z"
          stroke="currentColor"
          strokeWidth="1.35"
          strokeLinejoin="round"
          opacity="0.4"
        />
        <path
          d="M94 216 H146 L150 264 H90 L94 216 Z"
          stroke="currentColor"
          strokeWidth="1.35"
          strokeLinejoin="round"
          opacity="0.4"
        />
        <path
          d="M84 96 L94 84 M156 96 L146 84 M84 204 L94 216 M156 204 L146 216"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
          opacity="0.55"
        />
        <circle
          cx="120"
          cy="150"
          r="58"
          stroke="currentColor"
          strokeWidth="1.6"
          opacity="0.65"
        />
        <circle
          cx="120"
          cy="150"
          r="49"
          stroke="currentColor"
          strokeWidth="1"
          strokeDasharray="2 4"
          opacity="0.42"
        />
        <rect
          x="178"
          y="142"
          width="7"
          height="16"
          rx="1.5"
          stroke="currentColor"
          strokeWidth="1.4"
          opacity="0.6"
        />
        <line
          x1="120"
          y1="106"
          x2="120"
          y2="114"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          opacity="0.65"
        />
        <line
          x1="120"
          y1="186"
          x2="120"
          y2="194"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          opacity="0.65"
        />
        <line
          x1="120"
          y1="150"
          x2="99"
          y2="133"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          opacity="0.7"
        />
        <line
          x1="120"
          y1="150"
          x2="145"
          y2="125"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
          opacity="0.7"
        />
        <circle cx="120" cy="150" r="2.8" fill="currentColor" opacity="0.7" />
      </svg>
      <span className="mt-1 text-[11px] font-medium tracking-[0.12em] uppercase opacity-80">
        {label}
      </span>
    </div>
  );
}
