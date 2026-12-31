import { ogContentType, ogImage, ogSize } from "@/lib/og";

export const alt = "Juan Pedro Martín";
export const size = ogSize;
export const contentType = ogContentType;

export default async function Image() {
  return ogImage({
    kicker: "Frontend Engineer",
    title: "Juan Pedro Martín",
    detail: "Spain",
  });
}
