import { ImageResponse } from "next/og";
import { marks } from "./data/kn-logo";
import { ogName, ogRole } from "./data/og-text";

export const alt = "KN — Komron Nazarov, iOS Developer · FinTech";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "space-between", background: "#111112", color: "#fff", padding: 72 }}>
      <svg width="690" height="180" viewBox="0 -90 690 180">
        <path d={ogName} fill="#fff" />
        <path d={ogRole} fill="#bdbdbf" transform="translate(4 62)" />
      </svg>
      <svg width="300" height="300" viewBox={marks.main.viewBox}>
        <path d={marks.main.ring + marks.main.letters} fill="#fff" />
      </svg>
    </div>,
    size,
  );
}
