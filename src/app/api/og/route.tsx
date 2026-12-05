import type { NextRequest } from "next/server";
import { ImageResponse } from "next/og";
import { getWatchBySlug } from "@/lib/data/catalogue";
import { getSiteSettings } from "@/lib/data/site-settings";
import {
  computeSpecoScore,
  computeWatchSpecScore,
  extractSpecoScoreInputs,
} from "@/lib/domain/specoscore";
import { resolveWatchImageForOg } from "@/lib/og/watch-image-data";

export const runtime = "nodejs";

const OG_SIZE = { width: 1200, height: 630 };

function sanitizeOgText(value: string): string {
  // Replace INR symbol with "INR " so Satori never triggers a remote font fetch for ₹
  return value.replace(/₹\s*/g, "INR ").trim();
}

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const rawTitle = searchParams.get("title")?.trim() ?? "";
  const rawSubtitle = searchParams.get("subtitle")?.trim() ?? "";
  const slug = searchParams.get("slug")?.trim() ?? "";
  const imageParam = searchParams.get("image")?.trim() ?? "";

  let resolvedImageUrl: string | null = imageParam || null;
  let kicker = "WATCHOSPEC INDIA · VERIFIED HOROLOGY";
  let title = rawTitle || "WatchoSpec — Know Your Watch";
  let subtitle =
    rawSubtitle ||
    "Side-by-Side Watch Comparisons • SpecoScore • Transparent INR Retail";
  let detailStrip =
    "watchospec.in • Traditional Wristwatches • Pan-India Collector Exchange";

  if (slug) {
    const [{ watch }, { settings }] = await Promise.all([
      getWatchBySlug(slug),
      getSiteSettings(),
    ]);
    if (watch) {
      kicker = `WATCHOSPEC INDIA • ${watch.brand.name.toUpperCase()}`;
      if (!rawTitle) {
        title = `${watch.brand.name} ${watch.name}`;
      }
      const primaryImg =
        watch.images.find((i) => i.is_primary)?.public_url ??
        watch.images[0]?.public_url ??
        null;
      if (!resolvedImageUrl && primaryImg) {
        resolvedImageUrl = primaryImg;
      }
      if (!rawSubtitle) {
        const specoInputs = extractSpecoScoreInputs(watch.specoscore);
        const speco = computeSpecoScore(
          specoInputs,
          settings.specoscore_weights,
          watch.specoscore?.owner_override_score
        );
        const score =
          speco.effectiveScore ?? computeWatchSpecScore(watch) ?? "N/A";
        const pricePart =
          watch.price_inr !== null
            ? `INR ${watch.price_inr.toLocaleString("en-IN")}`
            : "INR N/A";
        subtitle = `${pricePart} • SpecoScore ${score}/100`;
      }
      detailStrip = `${watch.case_diameter_mm ? `${watch.case_diameter_mm} mm` : "Classic"} • ${watch.crystal_material ?? "Verified Crystal"} • ${watch.water_resistance_display ?? "Verified WR"}`;
    }
  }

  const safeTitle = sanitizeOgText(title);
  const safeSubtitle = sanitizeOgText(subtitle);
  const safeDetailStrip = sanitizeOgText(detailStrip);
  const imgDataUri = await resolveWatchImageForOg(resolvedImageUrl);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "stretch",
          background: "#0E1211",
          color: "#F7F4EE",
          padding: 48,
          border: "8px solid #1F2724",
        }}
      >
        {/* Left Editorial Column */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            width: imgDataUri ? "62%" : "100%",
            paddingRight: imgDataUri ? 36 : 0,
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div
              style={{
                display: "flex",
                fontSize: 18,
                fontWeight: 700,
                letterSpacing: 3,
                color: "#C6A45E",
              }}
            >
              {kicker}
            </div>

            <div
              style={{
                display: "flex",
                fontSize: safeTitle.length > 34 ? 44 : 52,
                fontWeight: 700,
                lineHeight: 1.12,
                color: "#F7F4EE",
                marginTop: 6,
              }}
            >
              {safeTitle}
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
            <div
              style={{
                display: "flex",
                background: "#161C1A",
                border: "1px solid #C6A45E",
                borderRadius: 12,
                padding: "16px 22px",
                fontSize: 24,
                fontWeight: 600,
                color: "#D8B979",
              }}
            >
              {safeSubtitle}
            </div>

            <div style={{ display: "flex", fontSize: 18, color: "#949A96" }}>
              {safeDetailStrip}
            </div>
          </div>
        </div>

        {/* Right Watch Stage when image provided */}
        {imgDataUri && (
          <div
            style={{
              width: "36%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              background: "#1D2422",
              borderRadius: 16,
              border: "2px solid #26302D",
              padding: 20,
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={imgDataUri}
              alt={safeTitle}
              style={{
                width: 340,
                height: 340,
                objectFit: "contain",
                borderRadius: 10,
              }}
            />
          </div>
        )}
      </div>
    ),
    OG_SIZE
  );
}
