import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(145deg, #1e232d 0%, #0d0e11 72%)",
          position: "relative",
        }}
      >
        <svg width="124" height="124" viewBox="0 0 24 24" fill="none">
          {/* Subtle architectural viewfinder ticks */}
          <path
            d="M1.5 4.2V1.5h2.7M19.8 1.5h2.7v2.7M1.5 19.8v2.7h2.7M19.8 22.5h2.7v-2.7"
            stroke="rgba(214,220,230,0.38)"
            strokeWidth="0.9"
          />
          {/* Architectural geometric "D" monogram in brushed platinum */}
          <path
            d="M4.5 4.5h7.8c4.3 0 7.5 3.1 7.5 7.5s-3.2 7.5-7.5 7.5H4.5v-15Zm3.5 3.1v8.8h4.1c2.4 0 4.1-1.7 4.1-4.4s-1.7-4.4-4.1-4.4H8Z"
            fill="#F4F6FA"
          />
          <rect x="19.6" y="16.5" width="2.6" height="3" rx="0.5" fill="#D6DCE6" />
        </svg>
      </div>
    ),
    size,
  );
}
