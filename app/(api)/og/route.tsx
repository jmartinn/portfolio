import { ImageResponse } from "next/og";
import { NextRequest } from "next/server";

import { OG_TITLE_MAX_LENGTH } from "@/lib/constants";

export const runtime = "edge";

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const postTitle = (searchParams.get("title")?.trim() || "Blog Post").slice(
    0,
    OG_TITLE_MAX_LENGTH
  );

  const font = fetch(
    new URL("../../../public/fonts/Montserrat-Semibold.ttf", import.meta.url)
  ).then((res) => res.arrayBuffer());
  const fontData = await font;

  return new ImageResponse(
    (
      <div
        style={{
          height: "100%",
          width: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-start",
          justifyContent: "center",
          backgroundImage: "url(https://www.jmartinn.com/og-bg.png)",
        }}
      >
        <div
          style={{
            marginLeft: 190,
            marginRight: 190,
            display: "flex",
            fontSize: 130,
            fontFamily: "Montserrat",
            fontStyle: "normal",
            color: "white",
            lineHeight: "120px",
            whiteSpace: "pre-wrap",
          }}
        >
          {postTitle}
        </div>
      </div>
    ),
    {
      width: 1920,
      height: 1080,
      fonts: [
        {
          name: "Montserrat",
          data: fontData,
          style: "normal",
        },
      ],
    }
  );
}
