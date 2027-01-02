import { ImageResponse } from "next/og";
import { getBragTopic } from "@/lib/data/brag-sheet";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "DeleDev Engineering Architecture Spec";

export default async function BragTopicOpengraphImage({
  params,
}: {
  params: Promise<{ project: string; topic: string }>;
}) {
  const { project: projectSlug, topic: topicSlug } = await params;
  const match = await getBragTopic(projectSlug, topicSlug);

  const projectName = match?.project.name ?? "DeleDev";
  const specIndex = match?.topic.index ?? "01";
  const title = match?.topic.title ?? "Engineering Architecture Spec";
  const summary =
    match?.topic.shortSummary ??
    "Deep-dive engineering decisions, security invariants, and measurable production outcomes.";
  const metrics = match?.topic.metrics.slice(0, 3) ?? [];

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "54px 70px",
          background:
            "radial-gradient(circle at 84% 18%, #242a36 0%, #14171e 45%, #0d0e11 100%)",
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
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <div
              style={{
                width: 44,
                height: 44,
                borderRadius: 10,
                background: "linear-gradient(145deg, #222733 0%, #0d0e11 75%)",
                border: "1px solid rgba(214, 220, 230, 0.3)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                <path
                  d="M4 4h8.2c4.4 0 7.8 3.2 7.8 8s-3.4 8-7.8 8H4V4Zm3.6 3.2v9.6h4.4c2.5 0 4.3-1.8 4.3-4.8s-1.8-4.8-4.3-4.8H7.6Z"
                  fill="#F4F6FA"
                />
                <rect x="20.2" y="16.8" width="2.8" height="3.2" rx="0.6" fill="#D6DCE6" />
              </svg>
            </div>
            <div
              style={{
                fontSize: 18,
                fontWeight: 700,
                letterSpacing: 3,
                color: "#D6DCE6",
                textTransform: "uppercase",
                display: "flex",
              }}
            >
              {projectName} · SPEC {specIndex}
            </div>
          </div>

          <div
            style={{
              fontSize: 15,
              letterSpacing: 2,
              color: "rgba(214, 220, 230, 0.6)",
              display: "flex",
            }}
          >
            DELEDEV.COM/BRAG-SHEET
          </div>
        </div>

        {/* Center headline & summary */}
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{
              fontSize: 52,
              fontWeight: 700,
              letterSpacing: -1.6,
              lineHeight: 1.08,
              color: "#FFFFFF",
              display: "flex",
            }}
          >
            {title}.
          </div>
          <div
            style={{
              fontSize: 21,
              marginTop: 18,
              lineHeight: 1.45,
              color: "rgba(244, 246, 250, 0.72)",
              display: "flex",
            }}
          >
            {summary}
          </div>
        </div>

        {/* Bottom 3 telemetry cards */}
        <div style={{ display: "flex", gap: 16, width: "100%" }}>
          {metrics.map((m) => (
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
                borderLeft: "3px solid #D6DCE6",
              }}
            >
              <div
                style={{
                  fontSize: 26,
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
                  marginTop: 4,
                  letterSpacing: 1.2,
                  textTransform: "uppercase",
                  color: "#7DD3FC",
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
