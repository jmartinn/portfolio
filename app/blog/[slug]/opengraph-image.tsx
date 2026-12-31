import { notFound } from "next/navigation";

import { getBlogPost } from "@/lib/db/blog";
import { ogContentType, ogImage, ogSize } from "@/lib/og";

export const alt = "Juan Pedro Martín";
export const size = ogSize;
export const contentType = ogContentType;

export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await getBlogPost(slug);

  if (!post) {
    notFound();
  }

  return ogImage({
    kicker: "Writing",
    title: post.metadata.title,
    detail: "Juan Pedro Martín",
  });
}
