import { ImageResponse } from "next/og";
import { getPublishedWatches } from "@/lib/data/catalogue";
import { getSiteSettings } from "@/lib/data/site-settings";
import {
  computeSpecoScore,
  computeWatchSpecScore,
  extractSpecoScoreInputs,
} from "@/lib/domain/specoscore";
import { resolveWatchImageForOg } from "@/lib/og/watch-image-data";
import type { WatchWithRelations } from "@/types/database";

export const OG_COMPARE_SIZE = { width: 1200, height: 630 };

export async function renderCompareOgCard(slugs?: string[]) {
  const [{ watches }, { settings }] = await Promise.all([
    getPublishedWatches(),
    getSiteSettings(),
  ]);

  let pair: WatchWithRelations[] = [];
  if (slugs && slugs.length >= 2) {
    pair = slugs
      .map((s) => watches.find((w) => w.slug === s))
      .filter((w): w is WatchWithRelations => Boolean(w))
      .slice(0, 2);
  }

  if (pair.length < 2) {
    const prx = watches.find((w) => w.slug.includes("tissot-prx"));
    const seiko = watches.find((w) => w.slug.includes("seiko-5"));
    pair = [prx, seiko].filter((w): w is WatchWithRelations => Boolean(w));
    if (pair.length < 2) {
      pair = watches.slice(0, 2);
    }
  }

  const [left, right] = pair;
  const [leftImg, rightImg] = await Promise.all([
    resolveWatchImageForOg(
      left?.images.find((i) => i.is_primary)?.public_url ??
        left?.images[0]?.public_url ??
        null
    ),
    resolveWatchImageForOg(
      right?.images.find((i) => i.is_primary)?.public_url ??
        right?.images[0]?.public_url ??
        null
    ),
  ]);

  const getScore = (w?: WatchWithRelations) => {
    if (!w) return "—";
    const s = computeSpecoScore(
      extractSpecoScoreInputs(w.specoscore),
      settings.specoscore_weights,
      w.specoscore?.owner_override_score
    );
    return String(s.effectiveScore ?? computeWatchSpecScore(w) ?? "—");
  };

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#0E1211",
          color: "#F7F4EE",
          padding: 44,
          border: "8px solid #1F2724",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <span
            style={{
              fontSize: 20,
              fontWeight: 700,
              letterSpacing: 3,
              color: "#C6A45E",
            }}
          >
            WATCHOSPEC COMPARISON ENGINE
          </span>
          <span style={{ fontSize: 18, color: "#949A96" }}>
            INR Specs • Green-Bar Winners • SpecoScore
          </span>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "stretch",
            justifyContent: "space-between",
            gap: 24,
            marginTop: 18,
            marginBottom: 18,
            flex: 1,
          }}
        >
          {[
            { watch: left, img: leftImg },
            { watch: right, img: rightImg },
          ].map(({ watch, img }, idx) => (
            <div
              key={idx}
              style={{
                width: "46%",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                background: "#161C1A",
                border: "1px solid #26302D",
                borderRadius: 14,
                padding: 24,
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 20,
                }}
              >
                <div
                  style={{
                    width: 170,
                    height: 170,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    background: "#1D2422",
                    borderRadius: 10,
                    border: "1px solid #26302D",
                    padding: 10,
                  }}
                >
                  {img ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={img}
                      alt={watch?.name ?? "Watch"}
                      style={{
                        width: 150,
                        height: 150,
                        objectFit: "contain",
                      }}
                    />
                  ) : (
                    <span style={{ fontSize: 18, color: "#C6A45E" }}>
                      {watch?.brand.name ?? "Watch"}
                    </span>
                  )}
                </div>

                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    flex: 1,
                  }}
                >
                  <span
                    style={{
                      fontSize: 14,
                      letterSpacing: 2,
                      color: "#C6A45E",
                      fontWeight: 700,
                    }}
                  >
                    {watch?.brand.name.toUpperCase() ?? "WATCH"}
                  </span>
                  <span
                    style={{
                      fontSize: 28,
                      fontWeight: 700,
                      color: "#F7F4EE",
                      marginTop: 6,
                      lineHeight: 1.15,
                    }}
                  >
                    {watch?.name ?? "Catalogue Timepiece"}
                  </span>
                  <span
                    style={{
                      fontSize: 22,
                      color: "#D5D1C8",
                      marginTop: 10,
                      fontWeight: 600,
                    }}
                  >
                    {watch?.price_inr !== null && watch?.price_inr !== undefined
                      ? `INR ${watch.price_inr.toLocaleString("en-IN")}`
                      : "INR N/A"}
                  </span>
                </div>
              </div>

              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  borderTop: "1px solid #26302D",
                  paddingTop: 14,
                  marginTop: 16,
                }}
              >
                <span style={{ fontSize: 16, color: "#949A96" }}>
                  {`${watch?.case_diameter_mm ? `${watch.case_diameter_mm} mm` : "Verified"} • ${watch?.crystal_material ?? "Crystal"}`}
                </span>
                <span
                  style={{
                    background: "#1F2724",
                    border: "1px solid #C6A45E",
                    color: "#D8B979",
                    padding: "6px 14px",
                    borderRadius: 6,
                    fontSize: 18,
                    fontWeight: 700,
                  }}
                >
                  {`Score ${getScore(watch)}/100`}
                </span>
              </div>
            </div>
          ))}
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            fontSize: 16,
            color: "#949A96",
          }}
        >
          <span>Compare 2–4 traditional wristwatches side by side</span>
          <span>watchospec.in/compare</span>
        </div>
      </div>
    ),
    OG_COMPARE_SIZE
  );
}
