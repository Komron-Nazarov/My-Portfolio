import { ImageResponse } from "next/og";

export const alt = "Komron Nazarov — iOS Developer · FinTech";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const mono = "ui-monospace, Menlo, monospace";

export default function OpenGraphImage() {
  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#f5f4ef", color: "#0b0d0e", padding: 72 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: 22, fontFamily: mono, color: "#5b6168" }}>
        <span style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <span style={{ display: "flex", width: 14, height: 14, borderRadius: 7, background: "#0b7a53" }} />
          PORTFOLIO · KN
        </span>
        <span>DUSHANBE · UTC+5</span>
      </div>
      <div style={{ display: "flex", flexDirection: "column" }}>
        <span style={{ fontSize: 96, fontWeight: 700, letterSpacing: -4, lineHeight: 1 }}>Komron Nazarov</span>
        <span style={{ fontSize: 36, color: "#34393e", marginTop: 22 }}>iOS developer building financial products</span>
      </div>
      <div style={{ display: "flex", borderTop: "2px solid #0b0d0e", paddingTop: 24, fontSize: 24, fontFamily: mono, color: "#34393e", gap: 48 }}>
        <span>iOS · Swift · SwiftUI</span>
        <span>Web · Go · Python</span>
        <span>TJ · RU · EN</span>
      </div>
    </div>,
    size,
  );
}
