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
export const alt = "WatchoSpec — Watch Specifications, INR Price & SpecoScore";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function WatchOpenGraphImage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [{ watch }, { settings }] = await Promise.all([
    getWatchBySlug(slug),
    getSiteSettings(),
  ]);

  if (!watch) {
    return new ImageResponse(
      (
        <div
          style={{
            width: "100%",
            height: "100%",
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            alignItems: "center",
            background: "#0E1211",
            color: "#F7F4EE",
            fontFamily: "serif",
          }}
        >
          <div style={{ fontSize: 28, color: "#C6A45E", letterSpacing: 4 }}>
            WATCHOSPEC INDIA
          </div>
          <div style={{ fontSize: 54, marginTop: 16 }}>
            Verified Horological Reference
          </div>
        </div>
      ),
      size
    );
  }

  const primaryUrl =
    watch.images.find((i) => i.is_primary)?.public_url ??
    watch.images[0]?.public_url ??
    null;
  const imgDataUri = await resolveWatchImageForOg(primaryUrl);

  const specoInputs = extractSpecoScoreInputs(watch.specoscore);
  const speco = computeSpecoScore(
    specoInputs,
    settings.specoscore_weights,
    watch.specoscore?.owner_override_score
  );
  const score =
    speco.effectiveScore ?? computeWatchSpecScore(watch) ?? "N/A";
  const inrLabel =
    watch.price_inr !== null
      ? `INR ${watch.price_inr.toLocaleString("en-IN")}`
      : "Price N/A";

  const movementLabel = watch.movement_type
    ? watch.movement_type.replace("_", " ").toUpperCase()
    : "WATCH";

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          background: "#0E1211",
          color: "#F7F4EE",
          padding: 48,
          justifyContent: "space-between",
          alignItems: "stretch",
          border: "8px solid #1F2724",
        }}
      >
        {/* Left Details */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            width: "62%",
            paddingRight: 32,
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 14,
                fontSize: 18,
                letterSpacing: 3,
                color: "#C6A45E",
                fontWeight: 700,
              }}
            >
              <span>WATCHOSPEC INDIA</span>
              <span style={{ color: "#4B5954" }}>•</span>
              <span>{watch.brand.name.toUpperCase()}</span>
            </div>

            <div
              style={{
                fontSize: 50,
                fontWeight: 700,
                lineHeight: 1.12,
                color: "#F7F4EE",
                marginTop: 8,
              }}
            >
              {watch.name}
            </div>

            {watch.reference_number && (
              <div style={{ display: "flex", fontSize: 20, color: "#949A96", marginTop: 4 }}>
                {`Ref. ${watch.reference_number}`}
              </div>
            )}
          </div>

          {/* Spec Pills */}
          <div style={{ display: "flex", gap: 14, flexWrap: "wrap" }}>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                background: "#161C1A",
                border: "1px solid #26302D",
                borderRadius: 10,
                padding: "14px 20px",
              }}
            >
              <span style={{ fontSize: 13, color: "#949A96" }}>INDIA PRICE</span>
              <span
                style={{
                  fontSize: 28,
                  fontWeight: 700,
                  color: "#F7F4EE",
                  marginTop: 4,
                }}
              >
                {inrLabel}
              </span>
            </div>

            <div
              style={{
                display: "flex",
                flexDirection: "column",
                background: "#1F2724",
                border: "1px solid #C6A45E",
                borderRadius: 10,
                padding: "14px 20px",
              }}
            >
              <span style={{ fontSize: 13, color: "#D8B979" }}>SPECOSCORE</span>
              <span
                style={{
                  fontSize: 28,
                  fontWeight: 700,
                  color: "#F7F4EE",
                  marginTop: 4,
                }}
              >
                {`${score} / 100`}
              </span>
            </div>

            <div
              style={{
                display: "flex",
                flexDirection: "column",
                background: "#161C1A",
                border: "1px solid #26302D",
                borderRadius: 10,
                padding: "14px 20px",
              }}
            >
              <span style={{ fontSize: 13, color: "#949A96" }}>KEY SPECS</span>
              <span
                style={{
                  fontSize: 20,
                  fontWeight: 600,
                  color: "#D5D1C8",
                  marginTop: 8,
                }}
              >
                {`${watch.case_diameter_mm ? `${watch.case_diameter_mm} mm` : "Classic"} · ${watch.water_resistance_display ?? movementLabel}`}
              </span>
            </div>
          </div>

          <div style={{ display: "flex", fontSize: 17, color: "#949A96" }}>
            {`watchospec.in • Crystal: ${watch.crystal_material ?? "Verified"} • Movement: ${movementLabel}`}
          </div>
        </div>

        {/* Right Watch Stage */}
        <div
          style={{
            width: "36%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "#1D2422",
            borderRadius: 16,
            border: "2px solid #26302D",
            padding: 24,
          }}
        >
          {imgDataUri ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={imgDataUri}
              alt={watch.name}
              style={{
                width: 340,
                height: 340,
                objectFit: "contain",
                borderRadius: 10,
              }}
            />
          ) : (
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                color: "#C6A45E",
                fontSize: 26,
                textAlign: "center",
              }}
            >
              <span>{watch.brand.name}</span>
              <span style={{ color: "#F7F4EE", marginTop: 8 }}>{watch.name}</span>
            </div>
          )}
        </div>
      </div>
    ),
    size
  );
}
