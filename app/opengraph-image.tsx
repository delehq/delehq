import { ImageResponse } from "next/og";
import { getProfile } from "@/lib/data/profile";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpengraphImage() {
  const profile = await getProfile();
  const fullName = profile?.full_name ?? "Ayodele Miracle John";
  const tagline = profile?.tagline ?? "SOFTWARE ENGINEER";

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 76px",
          background:
            "radial-gradient(circle at 82% 20%, #242a36 0%, #14171e 42%, #0d0e11 100%)",
          color: "#F4F6FA",
          border: "1px solid rgba(214, 220, 230, 0.14)",
        }}
      >
        {/* Top bar: Monogram + Brand */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            width: "100%",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
            <div
              style={{
                width: 56,
                height: 56,
                borderRadius: 12,
                background: "linear-gradient(145deg, #222733 0%, #0d0e11 75%)",
                border: "1px solid rgba(214, 220, 230, 0.3)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none">
                <path
                  d="M4 4h8.2c4.4 0 7.8 3.2 7.8 8s-3.4 8-7.8 8H4V4Zm3.6 3.2v9.6h4.4c2.5 0 4.3-1.8 4.3-4.8s-1.8-4.8-4.3-4.8H7.6Z"
                  fill="#F4F6FA"
                />
                <rect x="20.2" y="16.8" width="2.8" height="3.2" rx="0.6" fill="#D6DCE6" />
              </svg>
            </div>
            <div
              style={{
                fontSize: 22,
                fontWeight: 700,
                letterSpacing: 4,
                color: "#D6DCE6",
                display: "flex",
              }}
            >
              DELEDEV
            </div>
          </div>

          <div
            style={{
              fontSize: 18,
              letterSpacing: 2,
              color: "rgba(214, 220, 230, 0.65)",
              display: "flex",
            }}
          >
            WWW.DELEDEV.COM
          </div>
        </div>

        {/* Center headline */}
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{
              fontSize: 22,
              letterSpacing: 5,
              color: "#D6DCE6",
              textTransform: "uppercase",
              display: "flex",
            }}
          >
            {tagline}
          </div>
          <div
            style={{
              fontSize: 78,
              fontWeight: 700,
              letterSpacing: -2,
              marginTop: 14,
              lineHeight: 1.04,
              color: "#FFFFFF",
              display: "flex",
            }}
          >
            {fullName}
          </div>
          <div
            style={{
              fontSize: 24,
              marginTop: 20,
              color: "rgba(244, 246, 250, 0.72)",
              display: "flex",
            }}
          >
            Production Backend Systems · FinTech · Multi-Tenant SaaS · AI &amp; Cloud
          </div>
        </div>

        {/* Bottom hairline bar */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "1px solid rgba(255, 255, 255, 0.14)",
            paddingTop: 22,
            fontSize: 17,
            letterSpacing: 2,
            color: "rgba(214, 220, 230, 0.58)",
          }}
        >
          <div style={{ display: "flex" }}>ARCHITECTURE · CASE STUDIES · BRAG SHEET</div>
          <div style={{ display: "flex", color: "#D6DCE6" }}>OBSIDIAN &amp; TITANIUM</div>
        </div>
      </div>
    ),
    size,
  );
}
