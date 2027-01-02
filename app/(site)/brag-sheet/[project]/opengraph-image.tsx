import { ImageResponse } from "next/og";
import { getBragProject } from "@/lib/data/brag-sheet";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "DeleDev Engineering Brag Sheet Project";

export default async function BragProjectOpengraphImage({
  params,
}: {
  params: Promise<{ project: string }>;
}) {
  const { project: projectSlug } = await params;
  const project = await getBragProject(projectSlug);

  const title = project?.name ?? "Engineering Brag Sheet";
  const subtitle =
    project?.subtitle ?? "Architecture Decisions, Invariants & Shipped Outcomes";
  const meta = project
    ? `${project.index} · ${project.domain.toUpperCase()} · ${project.timeline}`
    : "DELEDEV · BRAG SHEET";
  const role = project?.role ?? "Software Engineer & Systems Architect";
  const specCount = project?.topics.length ?? 0;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "58px 72px",
          background:
            "radial-gradient(circle at 80% 22%, #242a36 0%, #14171e 45%, #0d0e11 100%)",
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
                fontSize: 19,
                fontWeight: 700,
                letterSpacing: 3.5,
                color: "#D6DCE6",
                display: "flex",
              }}
            >
              DELEDEV / BRAG SHEET
            </div>
          </div>

          <div
            style={{
              fontSize: 16,
              letterSpacing: 2,
              color: "#7DD3FC",
              display: "flex",
            }}
          >
            {specCount} ARCHITECTURE {specCount === 1 ? "SPEC" : "SPECS"}
          </div>
        </div>

        {/* Center project title */}
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{
              fontSize: 18,
              letterSpacing: 4,
              color: "#D6DCE6",
              textTransform: "uppercase",
              display: "flex",
            }}
          >
            {meta}
          </div>
          <div
            style={{
              fontSize: 78,
              fontWeight: 700,
              letterSpacing: -2.5,
              marginTop: 12,
              lineHeight: 1.02,
              color: "#FFFFFF",
              display: "flex",
            }}
          >
            {title}.
          </div>
          <div
            style={{
              fontSize: 25,
              marginTop: 18,
              color: "rgba(244, 246, 250, 0.78)",
              display: "flex",
            }}
          >
            {subtitle}
          </div>
        </div>

        {/* Bottom bar */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "1px solid rgba(255, 255, 255, 0.14)",
            paddingTop: 22,
            fontSize: 17,
            letterSpacing: 1.5,
            color: "rgba(214, 220, 230, 0.68)",
          }}
        >
          <div style={{ display: "flex" }}>{role}</div>
          <div style={{ display: "flex", color: "#D6DCE6" }}>
            AYODELE JOHN · DELEDEV.COM
          </div>
        </div>
      </div>
    ),
    size,
  );
}
