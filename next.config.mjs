import createMDX from "@next/mdx";

/**
 * @typedef {import('next').NextConfig} NextConfig
 */

// Only this site's own Blob store may be optimized, not every store on Vercel.
const blobHostname = new URL(
  process.env.NEXT_PUBLIC_BLOB_BASE_URL ??
    "https://unset.public.blob.vercel-storage.com"
).hostname;

// React needs eval in development only.
const devScripts = process.env.NODE_ENV === "development"
  ? "'unsafe-eval' https://va.vercel-scripts.com"
  : "";

// Inline scripts stay allowed: a nonce would force every page to render per request.
const ContentSecurityPolicy = `
    default-src 'self';
    script-src 'self' 'unsafe-inline' https://www.googletagmanager.com https://vercel.live ${devScripts};
    object-src 'none';
    base-uri 'self';
    form-action 'self';
    style-src 'self' 'unsafe-inline';
    img-src * blob: data:;
    media-src 'self' https://*.public.blob.vercel-storage.com;
    connect-src *;
    font-src 'self' data:;
    frame-src 'self' vercel.live;
    frame-ancestors 'none';
`;

const securityHeaders = [
  {
    key: "Content-Security-Policy",
    value: ContentSecurityPolicy.replace(/\n/g, ""),
  },
  {
    key: "Referrer-Policy",
    value: "origin-when-cross-origin",
  },
  {
    key: "X-Content-Type-Options",
    value: "nosniff",
  },
  {
    key: "X-DNS-Prefetch-Control",
    value: "on",
  },
  {
    key: "Strict-Transport-Security",
    value: "max-age=31536000; includeSubDomains; preload",
  },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=()",
  },
];

/** @type {NextConfig} */
const nextConfig = {
  experimental: {
    viewTransition: true,
  },
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "i.scdn.co",
        pathname: "**",
      },
      {
        protocol: "https",
        hostname: blobHostname,
        pathname: "**",
      },
    ],
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: securityHeaders,
      },
    ];
  },
  pageExtensions: ["md", "mdx", "ts", "tsx"],
};

/**
 * MDX configuration with Turbopack-compatible string-based plugin syntax.
 * Using strings instead of imports allows Turbopack to serialize plugin options.
 */
const withMDX = createMDX({
  options: {
    remarkPlugins: [
      "remark-gfm",
      "remark-frontmatter",
      "remark-mdx-frontmatter",
    ],
    rehypePlugins: [
      [
        "rehype-pretty-code",
        {
          theme: {
            dark: "github-dark",
            light: "rose-pine-dawn",
          },
          keepBackground: true,
          defaultLang: "plaintext",
        },
      ],
    ],
  },
});

export default withMDX(nextConfig);
