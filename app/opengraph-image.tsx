import { ImageResponse } from "next/og";

export const alt = "KN — Komron Nazarov, Software Developer · FinTech";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#080808", color: "#fff", padding: 72 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 22, fontSize: 28 }}>
        <span style={{ display: "flex", borderLeft: "6px solid #e50914", paddingLeft: 18, fontWeight: 700 }}>KN</span>
        <span style={{ color: "#a1a1a1" }}>Technology &amp; Management</span>
      </div>
      <div style={{ display: "flex", flexDirection: "column" }}>
        <span style={{ fontSize: 84, fontWeight: 700, letterSpacing: -4 }}>Komron Nazarov</span>
        <span style={{ fontSize: 34, color: "#a1a1a1", marginTop: 12 }}>Software Developer · iOS &amp; FinTech</span>
      </div>
      <div style={{ display: "flex", borderTop: "1px solid #353535", paddingTop: 26, fontSize: 24, color: "#a1a1a1" }}>Dushanbe, Tajikistan</div>
    </div>,
    size,
  );
}
