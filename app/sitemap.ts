import type { MetadataRoute } from "next";

import { siteRoutes } from "@/lib/config/navigation";
import { SITE_URL } from "@/lib/constants";
import { getBlogPosts } from "@/lib/db/blog";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const posts = await getBlogPosts();

  const blogs = posts.map((post) => ({
    url: `${SITE_URL}/blog/${post.slug}`,
    lastModified: post.metadata.updatedAt ?? post.metadata.publishedAt,
  }));

  const routes = siteRoutes.map((route) => ({
    url: `${SITE_URL}${route}`,
  }));

  return [...routes, { url: `${SITE_URL}/resume` }, ...blogs];
}
