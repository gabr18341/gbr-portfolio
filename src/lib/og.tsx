/**
 * Open Graph cards (phase 8.5), 1200×630, in the site's palette and "record" motif:
 * an eyebrow, a title, a line with a record token. Built-in next/og font (Latin
 * only, which is all these cards carry), so no font file is needed.
 */
import { ImageResponse } from "next/og";

export const ogSize = { width: 1200, height: 630 };
export const ogContentType = "image/png";

const c = {
  ink: "#0a0f14",
  surface: "#0f2a2d",
  line: "#0f3d3e",
  lineStrong: "#2e6f73",
  fg: "#eadcc8",
  muted: "#7fb3b8",
  signal: "#c6601f",
  signalText: "#e08a4f",
};

export function ogCard({ eyebrow, title, subtitle, token }: { eyebrow: string; title: string; subtitle: string; token: string }) {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 80px",
          background: c.ink,
          color: c.fg,
          border: `2px solid ${c.line}`,
        }}
      >
        <div style={{ display: "flex", fontSize: 26, letterSpacing: 6, color: c.signalText, textTransform: "uppercase" }}>{eyebrow}</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <div style={{ display: "flex", fontSize: 84, fontWeight: 700, lineHeight: 1.04, letterSpacing: -2 }}>{title}</div>
          <div style={{ display: "flex", fontSize: 34, color: c.muted }}>{subtitle}</div>
        </div>
        <div style={{ display: "flex", alignItems: "center" }}>
          <div style={{ display: "flex", flexGrow: 1, height: 2, background: c.lineStrong }} />
          <div style={{ display: "flex", width: 2, height: 40, background: c.signal }} />
          <div style={{ display: "flex", width: 72, height: 2, background: c.signal }} />
          <div
            style={{
              display: "flex",
              padding: "12px 22px",
              fontSize: 22,
              letterSpacing: 4,
              color: c.signalText,
              border: `2px solid ${c.signal}`,
              borderRadius: 10,
              background: c.surface,
              textTransform: "uppercase",
            }}
          >
            {token}
          </div>
        </div>
      </div>
    ),
    ogSize,
  );
}
