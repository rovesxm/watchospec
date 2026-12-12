import * as React from "react";

export interface WatchoSpecLogoProps {
  variant?: "icon" | "full";
  size?: number;
  className?: string;
  showBadge?: boolean;
  responsiveMobile?: boolean;
}

interface DialTick {
  key: number;
  x1: string;
  y1: string;
  x2: string;
  y2: string;
  strokeWidth: number;
  strokeOpacity: number;
}

const DIAL_TICKS: DialTick[] = Array.from({ length: 60 }, (_, i) => {
  const angleRad = ((i * 6 - 90) * Math.PI) / 180;
  const isCardinal = i % 15 === 0;
  const isHour = i % 5 === 0;
  const rOuter = 39.2;
  const rInner = isCardinal ? 30.2 : isHour ? 31.8 : 36.2;

  return {
    key: i,
    x1: (50 + rOuter * Math.cos(angleRad)).toFixed(2),
    y1: (50 + rOuter * Math.sin(angleRad)).toFixed(2),
    x2: (50 + rInner * Math.cos(angleRad)).toFixed(2),
    y2: (50 + rInner * Math.sin(angleRad)).toFixed(2),
    strokeWidth: isCardinal ? 2.4 : isHour ? 1.9 : 0.95,
    strokeOpacity: isHour ? 0.96 : 0.8,
  };
});

export function WatchoSpecDialSvg({
  size = 34,
  className = "",
}: {
  size?: number;
  className?: string;
}) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 100 100"
      width={size}
      height={size}
      fill="none"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    >
      {/* Deep forest-green circular dial */}
      <circle cx="50" cy="50" r="47.5" fill="#0E1512" />

      {/* Brushed champagne-gold double-ring bezel */}
      <circle
        cx="50"
        cy="50"
        r="46.5"
        stroke="#D6B881"
        strokeWidth="3.2"
      />
      <circle
        cx="50"
        cy="50"
        r="42"
        stroke="#D6B881"
        strokeWidth="1.15"
      />

      {/* Crisp ivory radial hour & minute markers */}
      <g>
        {DIAL_TICKS.map((tick) => (
          <line
            key={tick.key}
            x1={tick.x1}
            y1={tick.y1}
            x2={tick.x2}
            y2={tick.y2}
            stroke="#F5F2EB"
            strokeWidth={tick.strokeWidth}
            strokeOpacity={tick.strokeOpacity}
            strokeLinecap="round"
          />
        ))}
      </g>

      {/* Geometric 'W' monogram centered below 12 o'clock */}
      <path
        d="M41.2 24.5 L47.2 35.2 L53.0 24.5 L48.0 24.5 L52.8 35.2 L58.8 24.5"
        stroke="#D6B881"
        strokeWidth="2.05"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Precision watch hands set to 10:10 */}
      <line
        x1="50"
        y1="50"
        x2="31"
        y2="38"
        stroke="#D6B881"
        strokeWidth="3.1"
        strokeLinecap="round"
      />
      <line
        x1="50"
        y1="50"
        x2="76"
        y2="34"
        stroke="#D6B881"
        strokeWidth="2.5"
        strokeLinecap="round"
      />

      {/* Hollow center pinion */}
      <circle
        cx="50"
        cy="50"
        r="3.3"
        fill="#0E1512"
        stroke="#D6B881"
        strokeWidth="2.1"
      />
    </svg>
  );
}

export function WatchoSpecLogo({
  variant = "full",
  size = 34,
  className = "",
  showBadge = true,
  responsiveMobile = false,
}: WatchoSpecLogoProps) {
  if (variant === "icon") {
    return (
      <span className={`inline-flex items-center justify-center ${className}`}>
        <WatchoSpecDialSvg size={size} />
      </span>
    );
  }

  return (
    <span
      className={`group inline-flex shrink-0 items-center ${
        responsiveMobile ? "gap-1.5 sm:gap-2.5" : "gap-2.5"
      } select-none ${className}`}
    >
      <WatchoSpecDialSvg
        size={size}
        className={`transition-transform duration-200 ease-out group-hover:scale-[1.03] ${
          responsiveMobile ? "h-7 w-7 sm:h-[34px] sm:w-[34px]" : ""
        }`}
      />
      <span className="inline-flex items-start gap-1 shrink-0">
        <span
          className={`font-editorial shrink-0 font-semibold leading-none tracking-[-0.015em] text-[var(--text-primary)] dark:text-[#F5F2EB] transition-colors duration-150 group-hover:text-[var(--accent-gold)] dark:group-hover:text-[#D6B881] ${
            responsiveMobile
              ? "text-base sm:text-[1.42rem]"
              : "text-[1.28rem] sm:text-[1.42rem]"
          }`}
        >
          WatchoSpec
        </span>
        {showBadge && (
          <sup className="hidden sm:inline-block top-0 font-sans text-[9.5px] font-semibold uppercase tracking-[0.2em] text-[#B08D4F] dark:text-[#D6B881] leading-none pt-0.5">
            IN
          </sup>
        )}
      </span>
    </span>
  );
}

export default WatchoSpecLogo;
