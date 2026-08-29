import { ImageResponse } from "next/og";

export const alt = "Miscridle — Guess the daily mystery Miscrit";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const clueColors = ["#2b8b73", "#2b8b73", "#e1b64f", "#2b8b73", "#2b8b73"];

export default function OpenGraphImage() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "68px 78px",
        color: "#153f38",
        background: "linear-gradient(135deg, #f9f7e9 0%, #edf3dd 52%, #cfe5cc 100%)",
        fontFamily: "Georgia, serif",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", fontSize: 48, fontWeight: 700, letterSpacing: 3 }}>MISCRIDLE</div>
        <div
          style={{
            display: "flex",
            padding: "12px 20px",
            border: "2px solid #b79543",
            borderRadius: 999,
            color: "#8b6b25",
            fontFamily: "Arial, sans-serif",
            fontSize: 18,
            fontWeight: 700,
            letterSpacing: 2,
          }}
        >
          A NEW CHALLENGE EVERY DAY
        </div>
      </div>

      <div style={{ display: "flex", flexDirection: "column" }}>
        <div style={{ display: "flex", color: "#b1842f", fontFamily: "Arial, sans-serif", fontSize: 22, fontWeight: 700, letterSpacing: 4 }}>
          FOLLOW THE CLUES
        </div>
        <div style={{ display: "flex", marginTop: 14, fontSize: 82, lineHeight: 1, letterSpacing: -3 }}>
          Guess the <span style={{ marginLeft: 20, color: "#278a75", fontStyle: "italic" }}>Miscrit</span>
        </div>
        <div style={{ display: "flex", marginTop: 24, color: "#607c73", fontFamily: "Arial, sans-serif", fontSize: 27 }}>
          Type · Location · Rarity · Evolution
        </div>
      </div>

      <div style={{ display: "flex", gap: 14 }}>
        {clueColors.map((color, index) => (
          <div
            key={index}
            style={{
              width: 132,
              height: 28,
              display: "flex",
              border: "2px solid rgba(21, 63, 56, .18)",
              borderRadius: 7,
              background: color,
              boxShadow: "0 4px 0 rgba(21, 63, 56, .12)",
            }}
          />
        ))}
      </div>
    </div>,
    size,
  );
}
