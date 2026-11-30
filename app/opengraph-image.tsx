import { ImageResponse } from "next/og";
import { OgMark } from "@/components/brand-mark";
import { OG_FONTS, OG_FONT_FAMILY } from "@/lib/og-fonts";

export const alt = "Stub: the general ledger for agent spend";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpengraphImage() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        background: "#ffffff",
        padding: "72px 80px",
        fontFamily: OG_FONT_FAMILY,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
        <OgMark size={104} />
        <span style={{ fontSize: 56, fontWeight: 600, color: "#0f1729", letterSpacing: -1 }}>
          Stub
        </span>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            fontSize: 76,
            fontWeight: 600,
            color: "#0f1729",
            lineHeight: 1.05,
          }}
        >
          <span>One budget your</span>
          <span>agents can&apos;t break.</span>
        </div>
        <div style={{ fontSize: 30, color: "#46505f", maxWidth: 900, lineHeight: 1.35 }}>
          A double-entry spend ledger on Amazon Aurora DSQL. The database refuses the overspend.
        </div>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 24 }}>
        <div style={{ width: 40, height: 3, background: "#0f1729" }} />
        <span style={{ color: "#0f1729" }}>trystub.vercel.app</span>
      </div>
    </div>,
    { ...size, fonts: OG_FONTS },
  );
}
