import { ImageResponse } from "next/og";

export const size = { width: 32, height: 32 };
export const contentType = "image/png";

export default function Icon() {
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
          borderRadius: 7,
          border: "1px solid rgba(214, 220, 230, 0.28)",
        }}
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
          {/* Architectural geometric "D" monogram in brushed platinum */}
          <path
            d="M4 4h8.2c4.4 0 7.8 3.2 7.8 8s-3.4 8-7.8 8H4V4Zm3.6 3.2v9.6h4.4c2.5 0 4.3-1.8 4.3-4.8s-1.8-4.8-4.3-4.8H7.6Z"
            fill="#F4F6FA"
          />
          <rect x="20.2" y="16.8" width="2.8" height="3.2" rx="0.6" fill="#D6DCE6" />
        </svg>
      </div>
    ),
    size,
  );
}
