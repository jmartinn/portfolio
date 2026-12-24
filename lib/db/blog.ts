import fs from "node:fs/promises";
import path from "node:path";

import { cache } from "react";

import { READING_SPEED_WPM } from "@/lib/constants";

export type PostMetadata = {
  title: string;
  publishedAt: string;
  updatedAt?: string;
  summary: string;
  image?: string;
  keywords?: string[];
};

export type Post = {
  slug: string;
  metadata: PostMetadata;
  readingTime: string;
};

const CONTENT_DIR = path.join(process.cwd(), "content");

function readingTime(source: string): string {
  const body = source.replace(/^---\s*[\s\S]*?\s*---/, "").trim();
  return `${Math.ceil(body.split(/\s+/).length / READING_SPEED_WPM)} min read`;
}

/** YAML keywords may be a comma-separated string or a list. */
function normalizeMetadata(frontmatter: Record<string, unknown>): PostMetadata {
  const { keywords } = frontmatter;
  return {
    ...frontmatter,
    keywords:
      typeof keywords === "string"
        ? keywords
            .split(",")
            .map((keyword) => keyword.trim())
            .filter(Boolean)
        : keywords,
  } as PostMetadata;
}

/** Every post slug, from the filenames in content/. */
async function getSlugs(): Promise<string[]> {
  const files = await fs.readdir(CONTENT_DIR);
  return files
    .filter((file) => file.endsWith(".mdx"))
    .map((file) => file.slice(0, -".mdx".length));
}

/** A post's metadata, or undefined if no such post exists. */
export const getBlogPost = cache(
  async (slug: string): Promise<Post | undefined> => {
    if (!(await getSlugs()).includes(slug)) return undefined;

    const [{ frontmatter }, source] = await Promise.all([
      import(`@/content/${slug}.mdx`),
      fs.readFile(path.join(CONTENT_DIR, `${slug}.mdx`), "utf-8"),
    ]);
    if (!frontmatter) throw new Error(`No frontmatter in ${slug}.mdx`);

    return {
      slug,
      metadata: normalizeMetadata(frontmatter),
      readingTime: readingTime(source),
    };
  }
);

/** All posts, newest first. */
export const getBlogPosts = cache(async (): Promise<Post[]> => {
  const posts = await Promise.all((await getSlugs()).map(getBlogPost));
  return posts
    .filter((post) => post !== undefined)
    .sort(
      (a, b) =>
        Date.parse(b.metadata.publishedAt) - Date.parse(a.metadata.publishedAt)
    );
});
