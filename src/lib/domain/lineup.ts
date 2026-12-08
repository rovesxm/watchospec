import type { WatchWithRelations } from "@/types/database";

export type LineupTab =
  | "all"
  | "retro_heritage"
  | "automatic"
  | "manual"
  | "digital"
  | "dive_sport"
  | "dress";

export type LineupTabCounts = Record<LineupTab, number>;

export function matchesLineupTab(
  watch: WatchWithRelations,
  tab: LineupTab
): boolean {
  if (tab === "all") return true;
  const styles = watch.watch_styles ?? [];
  switch (tab) {
    case "retro_heritage":
      return (
        styles.includes("retro_vintage") ||
        watch.brand.slug === "hmt" ||
        watch.slug.includes("f-91w") ||
        watch.slug.includes("a158")
      );
    case "automatic":
      return watch.movement_type === "automatic";
    case "manual":
      return watch.movement_type === "manual";
    case "digital":
      return (
        watch.movement_type === "digital" ||
        watch.category === "digital" ||
        styles.includes("digital")
      );
    case "dive_sport":
      return (
        watch.category === "diver" ||
        watch.category === "chronograph" ||
        watch.category === "gmt" ||
        watch.category === "pilot" ||
        styles.includes("diver") ||
        styles.includes("chronograph") ||
        (watch.water_resistance_m ?? 0) >= 100
      );
    case "dress":
      return watch.category === "dress" || styles.includes("dress");
    default:
      return true;
  }
}

export function computeLineupTabCounts(
  watches: WatchWithRelations[]
): LineupTabCounts {
  const counts: LineupTabCounts = {
    all: 0,
    retro_heritage: 0,
    automatic: 0,
    manual: 0,
    digital: 0,
    dive_sport: 0,
    dress: 0,
  };

  for (const w of watches) {
    if (w.category === "smart_hybrid") continue;
    counts.all += 1;
    if (matchesLineupTab(w, "retro_heritage")) counts.retro_heritage += 1;
    if (matchesLineupTab(w, "automatic")) counts.automatic += 1;
    if (matchesLineupTab(w, "manual")) counts.manual += 1;
    if (matchesLineupTab(w, "digital")) counts.digital += 1;
    if (matchesLineupTab(w, "dive_sport")) counts.dive_sport += 1;
    if (matchesLineupTab(w, "dress")) counts.dress += 1;
  }

  return counts;
}
