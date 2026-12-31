import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { ImageResponse } from "next/og";

export const ogSize = { width: 1200, height: 630 };
export const ogContentType = "image/png";

async function geistFonts() {
  const [regular, medium] = await Promise.all([
    readFile(join(process.cwd(), "public/fonts/Geist-Regular.ttf")),
    readFile(join(process.cwd(), "public/fonts/Geist-Medium.ttf")),
  ]);

  return [
    {
      name: "Geist",
      data: regular,
      style: "normal" as const,
      weight: 400 as const,
    },
    {
      name: "Geist",
      data: medium,
      style: "normal" as const,
      weight: 500 as const,
    },
  ];
}

export async function ogImage({
  kicker,
  title,
  detail,
}: {
  kicker: string;
  title: string;
  detail: string;
}) {
  const titleSize = title.length > 42 ? 56 : 72;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#faf8f5",
          color: "#1c1a17",
          padding: "72px 80px",
          fontFamily: "Geist",
        }}
      >
        <div style={{ display: "flex", fontSize: 28, color: "#6b6560" }}>
          {kicker}
        </div>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 24,
          }}
        >
          <div
            style={{
              display: "flex",
              width: 64,
              height: 4,
              backgroundColor: "#bc4c2a",
            }}
          />
          <div
            style={{
              display: "flex",
              fontSize: titleSize,
              fontWeight: 500,
              lineHeight: 1.15,
              letterSpacing: "-0.03em",
            }}
          >
            {title}
          </div>
        </div>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            fontSize: 28,
            color: "#6b6560",
          }}
        >
          <div style={{ display: "flex" }}>{detail}</div>
          <div style={{ display: "flex" }}>jmartinn.com</div>
        </div>
      </div>
    ),
    {
      ...ogSize,
      fonts: await geistFonts(),
    }
  );
}
