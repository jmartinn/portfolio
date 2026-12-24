import { SITE_URL } from "@/lib/constants";
import { getBlogPosts } from "@/lib/db/blog";

export async function GET() {
  const posts = await getBlogPosts();

  // The guids keep the bare domain: changing them would make feed readers
  // show every existing post as new.
  const rssItems = posts
    .map((post) => {
      const pubDate = new Date(post.metadata.publishedAt).toUTCString();
      return `
        <item>
          <title><![CDATA[${post.metadata.title}]]></title>
          <description><![CDATA[${post.metadata.summary}]]></description>
          <link>${SITE_URL}/blog/${post.slug}</link>
          <guid isPermaLink="false">https://jmartinn.com/blog/${post.slug}</guid>
          <pubDate>${pubDate}</pubDate>
        </item>
      `;
    })
    .join("");

  const rss = `<?xml version="1.0" encoding="UTF-8" ?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Juan Pedro Martin - Blog</title>
    <description>Thoughts, guides, and explorations on design, development, and the spaces in between.</description>
    <link>${SITE_URL}</link>
    <atom:link href="${SITE_URL}/rss" rel="self" type="application/rss+xml" />
    <language>en-US</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
    <managingEditor>juamp_m@hotmail.com (Juan Pedro Martin)</managingEditor>
    <webMaster>juamp_m@hotmail.com (Juan Pedro Martin)</webMaster>
    ${rssItems}
  </channel>
</rss>`;

  return new Response(rss, {
    headers: {
      "Content-Type": "application/xml",
      "Cache-Control": "public, s-maxage=1200, stale-while-revalidate=600",
    },
  });
}
