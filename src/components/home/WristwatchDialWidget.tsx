"use client";

import * as React from "react";

export interface TimezoneOption {
  id: string;
  label: string;
  zone: string; // "auto" or IANA timezone
}

export const WATCH_TIMEZONES: TimezoneOption[] = [
  { id: "auto", label: "Local Auto", zone: "auto" },
  { id: "ist", label: "India - IST", zone: "Asia/Kolkata" },
  { id: "cet", label: "Switzerland / Geneva - CET", zone: "Europe/Zurich" },
  { id: "gst", label: "Dubai - GST", zone: "Asia/Dubai" },
  { id: "gmt", label: "UK / London - GMT", zone: "Europe/London" },
  { id: "est", label: "USA / New York - EST", zone: "America/New_York" },
  { id: "jst", label: "Japan - JST", zone: "Asia/Tokyo" },
];

type MovementMode = "automatic" | "quartz";

interface ZonedTimeParts {
  hours: number;
  minutes: number;
  seconds: number;
  ms: number;
  dayNum: string;
  dateLabel: string;
  digitalTime: string;
  tzShort: string;
}

function getZonedTimeParts(date: Date, resolvedZone: string): ZonedTimeParts {
  const partsFormatter = new Intl.DateTimeFormat("en-GB", {
    timeZone: resolvedZone,
    hour12: false,
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    weekday: "short",
    day: "2-digit",
    month: "short",
    timeZoneName: "short",
  });

  const parts = partsFormatter.formatToParts(date);
  const pick = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((p) => p.type === type)?.value ?? "";

  const hRaw = Number.parseInt(pick("hour"), 10);
  const hours = Number.isFinite(hRaw) ? hRaw % 24 : 10;
  const mRaw = Number.parseInt(pick("minute"), 10);
  const minutes = Number.isFinite(mRaw) ? mRaw : 10;
  const sRaw = Number.parseInt(pick("second"), 10);
  const seconds = Number.isFinite(sRaw) ? sRaw : 0;
  const ms = date.getMilliseconds();

  const pad = (n: number) => String(n).padStart(2, "0");
  return {
    hours,
    minutes,
    seconds,
    ms,
    dayNum: pick("day") || "04",
    dateLabel: `${pick("weekday") || "Fri"}, ${pick("day") || "04"} ${pick("month") || "Dec"}`,
    digitalTime: `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`,
    tzShort: pick("timeZoneName") || resolvedZone,
  };
}

export function WristwatchDialWidget({
  slideBadge,
  footerSlot,
}: {
  slideBadge?: string;
  footerSlot?: React.ReactNode;
}) {
  const [selectedTzId, setSelectedTzId] = React.useState<string>("auto");
  const [localZone, setLocalZone] = React.useState<string>("Asia/Kolkata");
  const [movementMode, setMovementMode] =
    React.useState<MovementMode>("automatic");
  const [now, setNow] = React.useState<Date | null>(null);
  const [isTransitioningTz, setIsTransitioningTz] = React.useState(false);

  React.useEffect(() => {
    try {
      const detected = Intl.DateTimeFormat().resolvedOptions().timeZone;
      if (detected) setLocalZone(detected);
    } catch {
      // keep fallback zone
    }
    setNow(new Date());
  }, []);

  React.useEffect(() => {
    if (!now) return;

    if (movementMode === "automatic") {
      let frameId = 0;
      const tick = () => {
        setNow(new Date());
        frameId = window.requestAnimationFrame(tick);
      };
      frameId = window.requestAnimationFrame(tick);
      return () => window.cancelAnimationFrame(frameId);
    }

    const timer = window.setInterval(() => {
      setNow(new Date());
    }, 200);
    return () => window.clearInterval(timer);
  }, [movementMode, now !== null]); // eslint-disable-line react-hooks/exhaustive-deps

  const activeOption =
    WATCH_TIMEZONES.find((z) => z.id === selectedTzId) ?? WATCH_TIMEZONES[0]!;
  const resolvedZone =
    activeOption.zone === "auto" ? localZone : activeOption.zone;

  const handleTimezoneChange = (nextId: string) => {
    setIsTransitioningTz(true);
    setSelectedTzId(nextId);
    setNow(new Date());
    window.setTimeout(() => setIsTransitioningTz(false), 450);
  };

  const parts: ZonedTimeParts = now
    ? getZonedTimeParts(now, resolvedZone)
    : {
        hours: 10,
        minutes: 10,
        seconds: 30,
        ms: 0,
        dayNum: "04",
        dateLabel: "Horology",
        digitalTime: "10:10:30",
        tzShort: "Local",
      };

  // Automatic 28,800 vph = 8 beats per second (0.75° per 125ms step)
  const automaticFraction = Math.floor(parts.ms / 125) / 8;
  const secondValue =
    movementMode === "automatic"
      ? parts.seconds + automaticFraction
      : parts.seconds;

  const secondAngle = secondValue * 6;
  const minuteAngle = parts.minutes * 6 + parts.seconds * 0.1;
  const hourAngle = (parts.hours % 12) * 30 + parts.minutes * 0.5;

  const handTransition = isTransitioningTz
    ? "transform 0.42s cubic-bezier(0.22, 1, 0.36, 1)"
    : "none";

  return (
    <div className="relative mx-auto max-w-md rounded-[8px] border border-[#A8864A]/45 bg-[var(--bg-surface)] p-5 text-[var(--text-primary)] sm:p-6">
      {/* Header + Live Zone Pill */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] pb-3 text-[11px] uppercase tracking-[0.14em]">
        <span className="font-semibold text-[#A8864A]">
          WatchoSpec Live Calibre
        </span>
        <span className="text-[var(--text-secondary)] tabular-nums">
          {slideBadge ? `${slideBadge} · ` : ""}
          {parts.tzShort}
        </span>
      </div>

      {/* Controls: Timezone Dropdown + Movement Switch */}
      <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        <label className="block space-y-1">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
            Timezone
          </span>
          <select
            aria-label="Select wristwatch timezone"
            value={selectedTzId}
            onChange={(e) => handleTimezoneChange(e.target.value)}
            className="w-full rounded-[5px] border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-2.5 py-1.5 text-xs font-medium text-[var(--text-primary)] focus:border-[#A8864A] focus:outline-none"
          >
            {WATCH_TIMEZONES.map((opt) => (
              <option key={opt.id} value={opt.id}>
                {opt.id === "auto" ? `Local Auto (${localZone})` : opt.label}
              </option>
            ))}
          </select>
        </label>

        <div className="space-y-1">
          <span className="block text-[10px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
            Escapement Motion
          </span>
          <div
            role="group"
            aria-label="Watch movement motion toggle"
            className="grid grid-cols-2 rounded-[5px] border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-0.5 text-[11px]"
          >
            <button
              type="button"
              onClick={() => setMovementMode("automatic")}
              className={`rounded-[4px] px-2 py-1 font-medium transition-colors ${
                movementMode === "automatic"
                  ? "bg-[#A8864A] text-white"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              Auto 8 bps
            </button>
            <button
              type="button"
              onClick={() => setMovementMode("quartz")}
              className={`rounded-[4px] px-2 py-1 font-medium transition-colors ${
                movementMode === "quartz"
                  ? "bg-[#A8864A] text-white"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              Quartz 1 Hz
            </button>
          </div>
        </div>
      </div>

      {/* Wristwatch Dial SVG with Sculpted Lugs, Strap Shoulders & Fluted Crown */}
      <div className="my-4 flex flex-col items-center justify-center">
        <svg
          viewBox="0 0 260 280"
          className="h-56 w-52 sm:h-60 sm:w-56"
          role="img"
          aria-label={`Live analog wristwatch showing ${parts.digitalTime} in ${resolvedZone}`}
        >
          <defs>
            <linearGradient id="goldBezel" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#C4A05E" />
              <stop offset="50%" stopColor="#A8864A" />
              <stop offset="100%" stopColor="#7C5F2C" />
            </linearGradient>
            <linearGradient id="lugMetal" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#949AA3" />
              <stop offset="50%" stopColor="#D6DCE3" />
              <stop offset="100%" stopColor="#7C828B" />
            </linearGradient>
            <radialGradient id="dialSunburst" cx="50%" cy="42%" r="60%">
              <stop offset="0%" stopColor="#1E3F38" />
              <stop offset="70%" stopColor="#122823" />
              <stop offset="100%" stopColor="#0C1B18" />
            </radialGradient>
          </defs>

          {/* Upper Strap & Sculpted Watch Lugs */}
          <rect x="86" y="4" width="88" height="36" rx="4" fill="#23262B" />
          <line x1="94" y1="8" x2="94" y2="38" stroke="#A8864A" strokeWidth="0.7" opacity="0.55" />
          <line x1="166" y1="8" x2="166" y2="38" stroke="#A8864A" strokeWidth="0.7" opacity="0.55" />
          <path d="M72 58 L84 18 L92 18 L90 54 Z" fill="url(#lugMetal)" />
          <path d="M188 58 L176 18 L168 18 L170 54 Z" fill="url(#lugMetal)" />

          {/* Lower Strap & Sculpted Watch Lugs */}
          <rect x="86" y="240" width="88" height="36" rx="4" fill="#23262B" />
          <line x1="94" y1="242" x2="94" y2="272" stroke="#A8864A" strokeWidth="0.7" opacity="0.55" />
          <line x1="166" y1="242" x2="166" y2="272" stroke="#A8864A" strokeWidth="0.7" opacity="0.55" />
          <path d="M72 222 L84 262 L92 262 L90 226 Z" fill="url(#lugMetal)" />
          <path d="M188 222 L176 262 L168 262 L170 226 Z" fill="url(#lugMetal)" />

          {/* Crown Guards & Knurled 3 o'clock Crown */}
          <path d="M214 123 L225 127 L225 132 L216 132 Z" fill="url(#lugMetal)" />
          <path d="M214 157 L225 153 L225 148 L216 148 Z" fill="url(#lugMetal)" />
          <rect x="220" y="130" width="13" height="20" rx="3" fill="url(#goldBezel)" />
          <line x1="223" y1="133" x2="231" y2="133" stroke="#533D18" strokeWidth="1" />
          <line x1="223" y1="137" x2="231" y2="137" stroke="#533D18" strokeWidth="1" />
          <line x1="223" y1="141" x2="231" y2="141" stroke="#533D18" strokeWidth="1" />
          <line x1="223" y1="145" x2="231" y2="145" stroke="#533D18" strokeWidth="1" />

          {/* Outer Steel Case & Gold Bezel Ring */}
          <circle cx="130" cy="140" r="92" fill="url(#lugMetal)" />
          <circle cx="130" cy="140" r="85" fill="url(#goldBezel)" />
          <circle cx="130" cy="140" r="79" fill="url(#dialSunburst)" />

          {/* Outer Minute Track (60 markers) */}
          {Array.from({ length: 60 }, (_, i) => {
            const angle = i * 6;
            const isMajor = i % 5 === 0;
            return (
              <line
                key={i}
                x1="130"
                y1={isMajor ? "65" : "66"}
                x2="130"
                y2={isMajor ? "75" : "70"}
                stroke={isMajor ? "#E5C98B" : "#C8C2B5"}
                strokeWidth={isMajor ? "2.4" : "0.9"}
                strokeLinecap="round"
                opacity={isMajor ? 0.95 : 0.55}
                transform={`rotate(${angle} 130 140)`}
              />
            );
          })}

          {/* Subtle Dial Signature & Movement Rate */}
          <text
            x="130"
            y="102"
            textAnchor="middle"
            fill="#F7F4EE"
            fontSize="8.5"
            fontWeight="600"
            letterSpacing="2.2"
          >
            WATCHOSPEC
          </text>
          <text
            x="130"
            y="181"
            textAnchor="middle"
            fill="#C4A05E"
            fontSize="6.5"
            letterSpacing="1.3"
          >
            {movementMode === "automatic" ? "AUTOMATIC 28,800 VPH" : "PRECISION QUARTZ"}
          </text>

          {/* 3 O'Clock Framed Date Aperture */}
          <rect
            x="175"
            y="133"
            width="20"
            height="14"
            rx="2"
            fill="#F7F4EE"
            stroke="#A8864A"
            strokeWidth="1.2"
          />
          <text
            x="185"
            y="143"
            textAnchor="middle"
            fill="#15181D"
            fontSize="8.5"
            fontWeight="700"
          >
            {parts.dayNum}
          </text>

          {/* Hour Hand */}
          <g
            style={{
              transform: `rotate(${hourAngle}deg)`,
              transformOrigin: "130px 140px",
              transition: handTransition,
            }}
          >
            <polygon points="127,144 130,90 133,144" fill="#F7F4EE" />
            <line x1="130" y1="96" x2="130" y2="128" stroke="#A8864A" strokeWidth="1.4" />
          </g>

          {/* Minute Hand */}
          <g
            style={{
              transform: `rotate(${minuteAngle}deg)`,
              transformOrigin: "130px 140px",
              transition: handTransition,
            }}
          >
            <polygon points="128,146 130,72 132,146" fill="#F7F4EE" />
            <line x1="130" y1="78" x2="130" y2="130" stroke="#C4A05E" strokeWidth="1.2" />
          </g>

          {/* Gold Sweep / Tick Second Hand */}
          <g
            style={{
              transform: `rotate(${secondAngle}deg)`,
              transformOrigin: "130px 140px",
              transition: handTransition,
            }}
          >
            <line
              x1="130"
              y1="158"
              x2="130"
              y2="67"
              stroke="#C4A05E"
              strokeWidth="1.4"
              strokeLinecap="round"
            />
            <circle cx="130" cy="154" r="2.2" fill="#A8864A" />
          </g>

          {/* Center Pinion Cap */}
          <circle cx="130" cy="140" r="4.2" fill="#A8864A" />
          <circle cx="130" cy="140" r="1.8" fill="#122823" />
        </svg>

        {/* Digital Time & Date Aperture Bar */}
        <div className="mt-1 inline-flex items-center gap-3 rounded-[5px] border border-[#A8864A]/35 bg-[var(--bg-subtle)] px-3.5 py-1.5 text-xs tabular-nums">
          <span className="font-semibold text-[var(--text-primary)]">
            {parts.digitalTime}
          </span>
          <span className="text-[#A8864A]">·</span>
          <span className="text-[var(--text-secondary)]">{parts.dateLabel}</span>
        </div>
      </div>

      {footerSlot}
    </div>
  );
}
