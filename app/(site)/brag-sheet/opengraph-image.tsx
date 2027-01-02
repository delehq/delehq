import { ImageResponse } from "next/og";
import {
  getBragSummaryMetrics,
  getAllBragProjects,
  getTotalBragTopicCount,
} from "@/lib/data/brag-sheet";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "DeleDev — Engineering Brag Sheet & Architecture Specs";

export default async function BragSheetOpengraphImage() {
  const projectCount = (await getAllBragProjects()).length;
  const specCount = await getTotalBragTopicCount();
  const summaryMetrics = await getBragSummaryMetrics();

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "56px 72px",
          background:
            "radial-gradient(circle at 82% 18%, #242a36 0%, #14171e 42%, #0d0e11 100%)",
          color: "#F4F6FA",
          border: "1px solid rgba(214, 220, 230, 0.14)",
        }}
      >
        {/* Top bar */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            width: "100%",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <div
              style={{
                width: 48,
                height: 48,
                borderRadius: 10,
                background: "linear-gradient(145deg, #222733 0%, #0d0e11 75%)",
                border: "1px solid rgba(214, 220, 230, 0.3)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
                <path
                  d="M4 4h8.2c4.4 0 7.8 3.2 7.8 8s-3.4 8-7.8 8H4V4Zm3.6 3.2v9.6h4.4c2.5 0 4.3-1.8 4.3-4.8s-1.8-4.8-4.3-4.8H7.6Z"
                  fill="#F4F6FA"
                />
                <rect x="20.2" y="16.8" width="2.8" height="3.2" rx="0.6" fill="#D6DCE6" />
              </svg>
            </div>
            <div
              style={{
                fontSize: 20,
                fontWeight: 700,
                letterSpacing: 4,
                color: "#D6DCE6",
                display: "flex",
              }}
            >
              DELEDEV · BRAG SHEET
            </div>
          </div>

          <div
            style={{
              fontSize: 16,
              letterSpacing: 2,
              color: "rgba(214, 220, 230, 0.65)",
              display: "flex",
            }}
          >
            {projectCount} SYSTEMS · {specCount} SPECS
          </div>
        </div>

        {/* Center headline */}
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{
              fontSize: 18,
              letterSpacing: 4,
              color: "#7DD3FC",
              textTransform: "uppercase",
              display: "flex",
            }}
          >
            WINS, ARCHITECTURE &amp; HIGHLIGHTS
          </div>
          <div
            style={{
              fontSize: 78,
              fontWeight: 700,
              letterSpacing: -2.5,
              marginTop: 10,
              lineHeight: 1.02,
              color: "#FFFFFF",
              display: "flex",
            }}
          >
            Engineering Brag Sheet.
          </div>
          <div
            style={{
              fontSize: 22,
              marginTop: 16,
              color: "rgba(244, 246, 250, 0.72)",
              display: "flex",
            }}
          >
            Ayodele John — Production SaaS, FinTech Ledgers, AI Ops &amp; Cloud Systems
          </div>
        </div>

        {/* Bottom 4 KPI telemetry cards */}
        <div style={{ display: "flex", gap: 16, width: "100%" }}>
          {summaryMetrics.map((m) => (
            <div
              key={m.label}
              style={{
                flex: 1,
                display: "flex",
                flexDirection: "column",
                padding: "16px 20px",
                borderRadius: 12,
                background: "rgba(21, 23, 28, 0.92)",
                border: "1px solid rgba(255, 255, 255, 0.12)",
              }}
            >
              <div
                style={{
                  fontSize: 32,
                  fontWeight: 700,
                  color: "#FFFFFF",
                  display: "flex",
                }}
              >
                {m.value}
              </div>
              <div
                style={{
                  fontSize: 13,
                  marginTop: 6,
                  letterSpacing: 1.2,
                  textTransform: "uppercase",
                  color: "#D6DCE6",
                  display: "flex",
                }}
              >
                {m.label}
              </div>
            </div>
          ))}
        </div>
      </div>
    ),
    size,
  );
}
