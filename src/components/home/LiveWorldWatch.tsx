"use client";

import * as React from "react";
import { Check, ChevronDown, Globe, Search } from "lucide-react";

export type WatchMovementMode = "automatic" | "quartz";

interface TimezoneOption {
  zone: string;
  countryLabel: string;
  cityLabel: string;
  offsetLabel: string;
  displayLabel: string;
  searchText: string;
}

const DEFAULT_ZONE = "Asia/Kolkata";

const CITY_COUNTRY_MAP: Record<string, string> = {
  Kolkata: "India",
  Calcutta: "India",
  Zurich: "Switzerland",
  Geneva: "Switzerland",
  Tokyo: "Japan",
  London: "United Kingdom",
  New_York: "United States",
  Los_Angeles: "United States",
  Chicago: "United States",
  Denver: "United States",
  Phoenix: "United States",
  Anchorage: "United States",
  Honolulu: "United States",
  Paris: "France",
  Berlin: "Germany",
  Busingen: "Germany",
  Rome: "Italy",
  Madrid: "Spain",
  Lisbon: "Portugal",
  Amsterdam: "Netherlands",
  Brussels: "Belgium",
  Vienna: "Austria",
  Athens: "Greece",
  Dublin: "Ireland",
  Stockholm: "Sweden",
  Oslo: "Norway",
  Copenhagen: "Denmark",
  Helsinki: "Finland",
  Warsaw: "Poland",
  Prague: "Czechia",
  Budapest: "Hungary",
  Bucharest: "Romania",
  Istanbul: "Turkey",
  Moscow: "Russia",
  Dubai: "UAE",
  Riyadh: "Saudi Arabia",
  Doha: "Qatar",
  Kuwait: "Kuwait",
  Muscat: "Oman",
  Bahrain: "Bahrain",
  Singapore: "Singapore",
  Hong_Kong: "Hong Kong",
  Shanghai: "China",
  Taipei: "Taiwan",
  Seoul: "South Korea",
  Bangkok: "Thailand",
  Jakarta: "Indonesia",
  Kuala_Lumpur: "Malaysia",
  Manila: "Philippines",
  Ho_Chi_Minh: "Vietnam",
  Dhaka: "Bangladesh",
  Karachi: "Pakistan",
  Colombo: "Sri Lanka",
  Kathmandu: "Nepal",
  Sydney: "Australia",
  Melbourne: "Australia",
  Perth: "Australia",
  Brisbane: "Australia",
  Auckland: "New Zealand",
  Toronto: "Canada",
  Vancouver: "Canada",
  Montreal: "Canada",
  Mexico_City: "Mexico",
  Sao_Paulo: "Brazil",
  Buenos_Aires: "Argentina",
  Santiago: "Chile",
  Bogota: "Colombia",
  Lima: "Peru",
  Cairo: "Egypt",
  Johannesburg: "South Africa",
  Nairobi: "Kenya",
  Lagos: "Nigeria",
  Casablanca: "Morocco",
  Jerusalem: "Israel",
  Beirut: "Lebanon",
  Amman: "Jordan",
  Tehran: "Iran",
};

const FALLBACK_TIMEZONES = [
  "Asia/Kolkata",
  "Europe/Zurich",
  "Europe/London",
  "America/New_York",
  "America/Los_Angeles",
  "Asia/Tokyo",
  "Asia/Dubai",
  "Asia/Singapore",
  "Europe/Paris",
  "Europe/Berlin",
  "Australia/Sydney",
];

function getShortOffset(zone: string, refDate: Date): string {
  try {
    const parts = new Intl.DateTimeFormat("en-GB", {
      timeZone: zone,
      timeZoneName: "shortOffset",
    }).formatToParts(refDate);
    const val = parts.find((p) => p.type === "timeZoneName")?.value;
    if (val) return val === "GMT" ? "GMT+0" : val;
  } catch {
    // ignore unsupported zone
  }
  return "GMT";
}

function buildTimezoneOption(zone: string, refDate: Date): TimezoneOption {
  const parts = zone.split("/");
  const rawCity = parts[parts.length - 1] ?? zone;
  const cityClean = rawCity.replace(/_/g, " ");
  const countryMapped = CITY_COUNTRY_MAP[rawCity];
  const regionClean =
    parts.length > 2
      ? (parts[1] ?? "").replace(/_/g, " ")
      : (parts[0] ?? "").replace(/_/g, " ");
  const countryLabel = countryMapped ?? regionClean;
  const rawOffset = getShortOffset(zone, refDate);
  const offsetLabel =
    zone === DEFAULT_ZONE || zone === "Asia/Calcutta"
      ? `IST, ${rawOffset}`
      : rawOffset;

  const displayLabel =
    zone === DEFAULT_ZONE
      ? `India — Kolkata (${offsetLabel})`
      : countryLabel === cityClean
      ? `${cityClean} (${offsetLabel})`
      : `${countryLabel} / ${cityClean} (${offsetLabel})`;

  return {
    zone,
    countryLabel,
    cityLabel: cityClean,
    offsetLabel,
    displayLabel,
    searchText:
      `${zone} ${countryLabel} ${cityClean} ${offsetLabel}`.toLowerCase(),
  };
}

function computeZoneOffsetMs(zone: string): number {
  const now = new Date();
  try {
    const dtf = new Intl.DateTimeFormat("en-US", {
      timeZone: zone,
      year: "numeric",
      month: "numeric",
      day: "numeric",
      hour: "numeric",
      minute: "numeric",
      second: "numeric",
      hour12: false,
    });
    const parts = dtf.formatToParts(now);
    const getNum = (t: string) =>
      Number(parts.find((p) => p.type === t)?.value ?? "0");
    const year = getNum("year");
    const month = getNum("month");
    const day = getNum("day");
    const hour = getNum("hour") % 24;
    const minute = getNum("minute");
    const second = getNum("second");
    const targetUtc = Date.UTC(year, month - 1, day, hour, minute, second);
    const nowWholeSecUtc = Math.floor(now.getTime() / 1000) * 1000;
    return targetUtc - nowWholeSecUtc;
  } catch {
    return 19_800_000; // Default IST (+5:30)
  }
}

const DEFAULT_INDIA_OPTION: TimezoneOption = {
  zone: DEFAULT_ZONE,
  countryLabel: "India",
  cityLabel: "Kolkata",
  offsetLabel: "IST, GMT+5:30",
  displayLabel: "India — Kolkata (IST, GMT+5:30)",
  searchText: "asia/kolkata india kolkata ist gmt+5:30",
};

const HOUR_TICKS = Array.from({ length: 12 }, (_, idx) => idx * 30);
const MINUTE_TICKS = Array.from({ length: 60 }, (_, idx) => idx * 6);

export function LiveWorldWatch() {
  const [movementMode, setMovementMode] =
    React.useState<WatchMovementMode>("automatic");
  const [selectedZone, setSelectedZone] = React.useState<string>(DEFAULT_ZONE);
  const [timezoneOptions, setTimezoneOptions] = React.useState<TimezoneOption[]>([
    DEFAULT_INDIA_OPTION,
  ]);
  const [dropdownOpen, setDropdownOpen] = React.useState(false);
  const [zoneQuery, setZoneQuery] = React.useState("");

  const dropdownRef = React.useRef<HTMLDivElement>(null);
  const searchInputRef = React.useRef<HTMLInputElement>(null);

  // Zero-lag SVG hand refs (mutated directly in rAF; ZERO React state updates per frame)
  const hourHandRef = React.useRef<SVGGElement>(null);
  const minuteHandRef = React.useRef<SVGGElement>(null);
  const secondHandRef = React.useRef<SVGGElement>(null);
  const digitalTimeRef = React.useRef<HTMLSpanElement>(null);
  const dateWindowRef = React.useRef<SVGTextElement>(null);

  const modeRef = React.useRef<WatchMovementMode>(movementMode);
  const offsetMsRef = React.useRef<number>(19_800_000);

  React.useEffect(() => {
    modeRef.current = movementMode;
  }, [movementMode]);

  // Populate all world countries & timezones dynamically on mount via Intl.supportedValuesOf('timeZone')
  React.useEffect(() => {
    const refDate = new Date();
    const intlAny = Intl as unknown as {
      supportedValuesOf?: (key: string) => string[];
    };
    const rawZones =
      typeof intlAny.supportedValuesOf === "function"
        ? intlAny.supportedValuesOf("timeZone")
        : FALLBACK_TIMEZONES;

    const deduped = new Set<string>([DEFAULT_ZONE, ...rawZones]);
    const list: TimezoneOption[] = [];
    for (const z of deduped) {
      if (!z.includes("/") && z !== "UTC") continue;
      list.push(buildTimezoneOption(z, refDate));
    }

    const indiaItem =
      list.find((o) => o.zone === DEFAULT_ZONE) ?? DEFAULT_INDIA_OPTION;
    const rest = list
      .filter((o) => o.zone !== DEFAULT_ZONE)
      .sort((a, b) => a.displayLabel.localeCompare(b.displayLabel));

    setTimezoneOptions([indiaItem, ...rest]);
  }, []);

  React.useEffect(() => {
    offsetMsRef.current = computeZoneOffsetMs(selectedZone);
  }, [selectedZone]);

  React.useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setDropdownOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", onOutside);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onOutside);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  React.useEffect(() => {
    if (dropdownOpen) {
      window.setTimeout(() => searchInputRef.current?.focus(), 10);
    }
  }, [dropdownOpen]);

  // Direct rAF hand animation + digital/date DOM text updates without any per-frame React setState
  React.useEffect(() => {
    let rafId = 0;
    let lastSecond = -1;
    let lastDay = -1;
    let lastMinuteCheck = -1;

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    const renderFrame = () => {
      const nowMs = Date.now();
      const localMs = nowMs + offsetMsRef.current;
      const totalSec = Math.floor(localMs / 1000);
      const ms = ((localMs % 1000) + 1000) % 1000;
      const sec = ((totalSec % 60) + 60) % 60;
      const min = ((Math.floor(totalSec / 60) % 60) + 60) % 60;
      const hr24 = ((Math.floor(totalSec / 3600) % 24) + 24) % 24;
      const hr12 = hr24 % 12;

      if (min !== lastMinuteCheck) {
        lastMinuteCheck = min;
        offsetMsRef.current = computeZoneOffsetMs(selectedZone);
      }

      const mode = modeRef.current;
      // Automatic: crisp 28,800 vph (8 beats per second = 125ms quantized sweep)
      // Quartz: crisp 1 Hz step per second
      const effectiveSec =
        prefersReducedMotion || mode === "quartz"
          ? sec
          : sec + (Math.floor(ms / 125) * 125) / 1000;

      const secDeg = effectiveSec * 6;
      const minDeg = (min + sec / 60) * 6;
      const hourDeg = (hr12 + min / 60 + sec / 3600) * 30;

      if (hourHandRef.current) {
        hourHandRef.current.setAttribute(
          "transform",
          `rotate(${hourDeg.toFixed(2)} 100 100)`
        );
      }
      if (minuteHandRef.current) {
        minuteHandRef.current.setAttribute(
          "transform",
          `rotate(${minDeg.toFixed(2)} 100 100)`
        );
      }
      if (secondHandRef.current) {
        secondHandRef.current.setAttribute(
          "transform",
          `rotate(${secDeg.toFixed(2)} 100 100)`
        );
      }

      if (sec !== lastSecond) {
        lastSecond = sec;
        if (digitalTimeRef.current) {
          const hh = String(hr24).padStart(2, "0");
          const mm = String(min).padStart(2, "0");
          const ss = String(sec).padStart(2, "0");
          digitalTimeRef.current.textContent = `${hh}:${mm}:${ss}`;
        }

        const localDate = new Date(localMs);
        const dom = localDate.getUTCDate();
        if (dom !== lastDay) {
          lastDay = dom;
          if (dateWindowRef.current) {
            dateWindowRef.current.textContent = String(dom);
          }
        }
      }

      if (document.visibilityState === "visible") {
        rafId = window.requestAnimationFrame(renderFrame);
      }
    };

    const handleVisibility = () => {
      if (document.visibilityState === "visible") {
        window.cancelAnimationFrame(rafId);
        rafId = window.requestAnimationFrame(renderFrame);
      } else {
        window.cancelAnimationFrame(rafId);
      }
    };

    document.addEventListener("visibilitychange", handleVisibility);
    rafId = window.requestAnimationFrame(renderFrame);

    return () => {
      window.cancelAnimationFrame(rafId);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [selectedZone]);

  const activeOption = React.useMemo(
    () =>
      timezoneOptions.find((o) => o.zone === selectedZone) ??
      DEFAULT_INDIA_OPTION,
    [timezoneOptions, selectedZone]
  );

  const filteredZones = React.useMemo(() => {
    const q = zoneQuery.trim().toLowerCase();
    if (!q) return timezoneOptions;
    return timezoneOptions.filter((o) => o.searchText.includes(q));
  }, [timezoneOptions, zoneQuery]);

  return (
    <div
      aria-label="Live World-Time Watch"
      className="mx-auto w-full max-w-[340px] rounded-[12px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 shadow-sm"
    >
      {/* Top Header + Automatic/Quartz Segmented Toggle */}
      <div className="flex items-center justify-between gap-2 pb-3">
        <div className="min-w-0">
          <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--text-secondary)]">
            Live Calibre
          </p>
          <p className="truncate text-xs font-semibold text-[var(--text-primary)] tabular-nums">
            <span ref={digitalTimeRef}>--:--:--</span>
          </p>
        </div>

        <div
          role="group"
          aria-label="Watch movement mode"
          className="inline-flex rounded-full border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-0.5"
        >
          <button
            type="button"
            aria-pressed={movementMode === "automatic"}
            onClick={() => setMovementMode("automatic")}
            className={`rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors duration-150 ${
              movementMode === "automatic"
                ? "bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs"
                : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            }`}
          >
            Automatic
          </button>
          <button
            type="button"
            aria-pressed={movementMode === "quartz"}
            onClick={() => setMovementMode("quartz")}
            className={`rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors duration-150 ${
              movementMode === "quartz"
                ? "bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs"
                : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            }`}
          >
            Quartz
          </button>
        </div>
      </div>

      {/* Minimalist Swiss Dial SVG */}
      <div className="mx-auto flex items-center justify-center py-1">
        <svg
          viewBox="0 0 200 200"
          className="h-44 w-44 sm:h-48 sm:w-48 select-none"
          role="img"
          aria-label={`Analog Swiss watch displaying time in ${activeOption.displayLabel} in ${movementMode} mode`}
        >
          <defs>
            <linearGradient id="watchBezelSteel" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#D4D4D8" />
              <stop offset="45%" stopColor="#71717A" />
              <stop offset="100%" stopColor="#27272A" />
            </linearGradient>
            <radialGradient id="watchDialSheen" cx="35%" cy="30%" r="75%">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.06" />
              <stop offset="100%" stopColor="#000000" stopOpacity="0.08" />
            </radialGradient>
          </defs>

          {/* Outer brushed steel / obsidian bezel */}
          <circle
            cx="100"
            cy="100"
            r="96"
            fill="url(#watchBezelSteel)"
          />
          <circle
            cx="100"
            cy="100"
            r="89"
            className="fill-[#141416] dark:fill-[#0E0E10]"
            stroke="#52525B"
            strokeWidth="0.75"
          />

          {/* Matte dial face */}
          <circle
            cx="100"
            cy="100"
            r="84"
            className="fill-[#FAFAFA] dark:fill-[#161618]"
          />
          <circle cx="100" cy="100" r="84" fill="url(#watchDialSheen)" />

          {/* Minute track ticks */}
          {MINUTE_TICKS.map((deg) => {
            const isMajor = deg % 30 === 0;
            return (
              <line
                key={deg}
                x1="100"
                y1="19"
                x2="100"
                y2={isMajor ? "24" : "22"}
                strokeWidth={isMajor ? "1.1" : "0.6"}
                className="stroke-[#71717A] dark:stroke-[#71717A]"
                transform={`rotate(${deg} 100 100)`}
              />
            );
          })}

          {/* Crisp metallic baton hour indices (skip 3 o'clock for date window) */}
          {HOUR_TICKS.map((deg) => {
            if (deg === 90) return null;
            if (deg === 0) {
              return (
                <g key={deg}>
                  <rect
                    x="96.8"
                    y="26"
                    width="2.4"
                    height="12"
                    rx="0.6"
                    className="fill-[#18181B] dark:fill-[#E4E4E7]"
                  />
                  <rect
                    x="100.8"
                    y="26"
                    width="2.4"
                    height="12"
                    rx="0.6"
                    className="fill-[#18181B] dark:fill-[#E4E4E7]"
                  />
                </g>
              );
            }
            return (
              <rect
                key={deg}
                x="98.6"
                y="26"
                width="2.8"
                height="10.5"
                rx="0.6"
                className="fill-[#27272A] dark:fill-[#D4D4D8]"
                transform={`rotate(${deg} 100 100)`}
              />
            );
          })}

          {/* Subtle Date Window at 3 o'clock */}
          <rect
            x="151"
            y="92.5"
            width="19"
            height="15"
            rx="2"
            className="fill-[#F4F4F5] stroke-[#D4D4D8] dark:fill-[#27272A] dark:stroke-[#3F3F46]"
            strokeWidth="0.9"
          />
          <text
            ref={dateWindowRef}
            x="160.5"
            y="103"
            textAnchor="middle"
            fontSize="9"
            fontWeight="600"
            className="fill-[#18181B] dark:fill-[#F4F4F5] tabular-nums"
          >
            --
          </text>

          {/* Dial Micro-Branding */}
          <text
            x="100"
            y="62"
            textAnchor="middle"
            fontSize="6.5"
            fontWeight="700"
            letterSpacing="1.6"
            className="fill-[#18181B] dark:fill-[#F4F4F5]"
          >
            WATCHOSPEC
          </text>
          <text
            x="100"
            y="142"
            textAnchor="middle"
            fontSize="5.2"
            fontWeight="600"
            letterSpacing="1.2"
            className="fill-[#71717A] dark:fill-[#A1A1AA]"
          >
            {movementMode === "automatic" ? "28,800 VPH · 8 BPS" : "QUARTZ · 1 HZ"}
          </text>

          {/* Hour Hand */}
          <g ref={hourHandRef}>
            <polygon
              points="97.5,104 98.3,53 100,48 101.7,53 102.5,104"
              className="fill-[#18181B] dark:fill-[#F4F4F5]"
            />
          </g>

          {/* Minute Hand */}
          <g ref={minuteHandRef}>
            <polygon
              points="98.2,106 98.8,34 100,29 101.2,34 101.8,106"
              className="fill-[#27272A] dark:fill-[#E4E4E7]"
            />
          </g>

          {/* Seconds Hand */}
          <g ref={secondHandRef}>
            <line
              x1="100"
              y1="118"
              x2="100"
              y2="25"
              stroke="#DC2626"
              strokeWidth="1.15"
              strokeLinecap="round"
            />
            <circle cx="100" cy="116" r="2.2" fill="#DC2626" />
          </g>

          {/* Precision Center Pinion */}
          <circle
            cx="100"
            cy="100"
            r="3.8"
            className="fill-[#18181B] stroke-[#D4D4D8] dark:fill-[#F4F4F5] dark:stroke-[#52525B]"
            strokeWidth="1"
          />
        </svg>
      </div>

      {/* All Countries & World Timezones Searchable Selector */}
      <div ref={dropdownRef} className="relative mt-2.5">
        <button
          type="button"
          onClick={() => setDropdownOpen((prev) => !prev)}
          aria-haspopup="listbox"
          aria-expanded={dropdownOpen}
          aria-label="Select world country or timezone"
          className="flex h-9 w-full items-center justify-between gap-2 rounded-[6px] border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-3 text-left text-xs text-[var(--text-primary)] transition-colors hover:border-[var(--text-primary)]/35"
        >
          <span className="flex min-w-0 items-center gap-2">
            <Globe
              className="h-3.5 w-3.5 shrink-0 text-[var(--text-secondary)]"
              strokeWidth={1.5}
            />
            <span className="truncate font-medium tabular-nums">
              {activeOption.displayLabel}
            </span>
          </span>
          <ChevronDown
            className={`h-3.5 w-3.5 shrink-0 text-[var(--text-secondary)] transition-transform duration-150 ${
              dropdownOpen ? "rotate-180" : ""
            }`}
            strokeWidth={1.5}
          />
        </button>

        {dropdownOpen && (
          <div className="absolute bottom-full left-0 right-0 z-50 mb-1.5 overflow-hidden rounded-[8px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] shadow-xl">
            <div className="flex items-center gap-2 border-b border-[var(--border-hairline)] px-2.5 py-2">
              <Search
                className="h-3.5 w-3.5 shrink-0 text-[var(--text-secondary)]"
                strokeWidth={1.5}
              />
              <input
                ref={searchInputRef}
                type="text"
                value={zoneQuery}
                onChange={(e) => setZoneQuery(e.target.value)}
                placeholder="Search country, city, or GMT..."
                aria-label="Filter world timezones"
                className="w-full bg-transparent text-xs text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:outline-none"
              />
            </div>

            <ul
              role="listbox"
              aria-label="World timezones"
              className="max-h-56 overflow-y-auto divide-y divide-[var(--border-hairline)]/60 p-1"
            >
              {filteredZones.length === 0 ? (
                <li className="px-2.5 py-3 text-center text-[11px] text-[var(--text-secondary)]">
                  No matching countries or cities.
                </li>
              ) : (
                filteredZones.slice(0, 80).map((opt) => {
                  const isSelected = opt.zone === selectedZone;
                  return (
                    <li key={opt.zone}>
                      <button
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        onClick={() => {
                          setSelectedZone(opt.zone);
                          setDropdownOpen(false);
                          setZoneQuery("");
                        }}
                        className={`flex w-full items-center justify-between gap-2 rounded-[5px] px-2.5 py-1.5 text-left text-xs transition-colors ${
                          isSelected
                            ? "bg-[var(--bg-subtle)] font-semibold text-[var(--text-primary)]"
                            : "text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
                        }`}
                      >
                        <span className="truncate tabular-nums">
                          {opt.displayLabel}
                        </span>
                        {isSelected && (
                          <Check
                            className="h-3.5 w-3.5 shrink-0 text-[var(--text-primary)]"
                            strokeWidth={1.5}
                          />
                        )}
                      </button>
                    </li>
                  );
                })
              )}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
