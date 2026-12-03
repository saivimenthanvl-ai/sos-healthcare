import { ImageResponse } from "next/og";

export const alt = "SOS Healthcare";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "#b91c1c",
          color: "#ffffff",
        }}
      >
        <div style={{ fontSize: 96, fontWeight: 700 }}>SOS Healthcare</div>
        <div style={{ fontSize: 38, marginTop: 24 }}>Emergency guidance and nearby hospital discovery</div>
      </div>
    ),
    size
  );
}
