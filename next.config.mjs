const isDev = process.env.NODE_ENV === "development"

/**
 * Content Security Policy without nonces (docs/app/design-decisions.md D-033): nonces would force
 * every page to render per request and lose static/ISR caching. The storefront permits the
 * opt-in Google Analytics tag and its collection endpoint; the admin retains its stricter CSP.
 * 'unsafe-inline' covers Next's inline flight data. Card payments leave by redirect.
 * No `upgrade-insecure-requests`: application URLs are relative and HSTS already pins HTTPS;
 * WebKit applies the upgrade even on loopback, which broke the production build served over HTTP (BUG-009).
 */
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline' https://www.googletagmanager.com${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' blob: data: https://*.google-analytics.com",
  "font-src 'self'",
  `connect-src 'self' https://*.google-analytics.com${isDev ? " ws: wss:" : ""}`,
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ")

const securityHeaders = [
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
]

const documentHeaders = [
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), browsing-topics=(), payment=()" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
]

/** Storefront documents; scripts/styles use their embedding document's protections. */
const STOREFRONT = "/:path((?!admin(?:/|$)|_next/static/chunks(?:/|$)).*)"

/** @type {import("next").NextConfig} */
const nextConfig = {
  // Hostinger's older glibc requires a Webpack build run with `next start` from the installed
  // application tree. Other builds retain the independently verified standalone artifact.
  output: process.env.SOLEDROP_HOSTINGER_COMPAT === "1" ? undefined : "standalone",
  outputFileTracingExcludes: {
    "/*": ["./.data/**/*", "./.env*", "./.git/**/*", "./.email-outbox/**/*", "./qa/out/**/*"],
  },
  // sharp's native addon loads libvips through the OS loader, which file tracing can't follow;
  // without these libraries /_next/image silently serves every original photo (BUG-016).
  outputFileTracingIncludes: {
    "/*": ["./node_modules/.pnpm/@img+sharp-*/node_modules/@img/*/lib/**/*"],
  },
  poweredByHeader: false,
  images: {
    loader: "custom",
    loaderFile: "./lib/image-loader.ts",
    formats: ["image/avif", "image/webp"],
    // Merchant photos use prepared /media variants; no arbitrary remote image sources.
    remotePatterns: [],
  },
  // Keep one canonical host for shoppers and search engines, including nested paths and queries.
  async redirects() {
    return [
      // Preserve links and search results after these product web addresses were renamed.
      {
        source: "/pre-loved-1",
        destination: "https://soledrop.store/pre-loved",
        permanent: true,
      },
      {
        source: "/products/m-m-s-x-adidas-forum-84-low-peanut",
        destination: "https://soledrop.store/products/court-84-low-peanut-yellow-edition",
        permanent: true,
      },
      {
        source: "/products/adidas-campus-bad-bunny",
        destination: "https://soledrop.store/products/court-buckle-low-cangrejeros-edition",
        permanent: true,
      },
      {
        source: "/products/adidas-forum-84-low-bape-30th-anniversary-blue",
        destination: "https://soledrop.store/products/court-84-low-camo-edition-blue",
        permanent: true,
      },
      {
        source: "/products/dr-seuss-x-adidas-forum-low-the-grinch",
        destination: "https://soledrop.store/products/court-low-lime-green-edition",
        permanent: true,
      },
      {
        source: "/products/adidas-forum-84-low-bape-30th-anniversary-green",
        destination: "https://soledrop.store/products/court-84-low-camo-edition-green",
        permanent: true,
      },
      {
        source: "/products/adidas-forum-84-white-blue-bird",
        destination: "https://soledrop.store/products/court-84-low-white-blue-bird",
        permanent: true,
      },
      {
        source: "/products/adidas-x-lego-orange",
        destination: "https://soledrop.store/products/colour-block-low-brick-edition-orange",
        permanent: true,
      },
      {
        source: "/products/adidas-x-lego-black-red",
        destination: "https://soledrop.store/products/colour-block-low-brick-edition-black-red",
        permanent: true,
      },
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.soledrop.store" }],
        destination: "https://soledrop.store/:path*",
        statusCode: 301,
      },
    ]
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      { source: "/:path((?!_next/static/chunks(?:/|$)).*)", headers: documentHeaders },
      // The admin gets a stricter per-request nonce CSP from proxy.ts instead (admin-design.md).
      { source: STOREFRONT, headers: [{ key: "Content-Security-Policy", value: csp }] },
      { source: "/_next/static/chunks/:path*", headers: [{ key: "Vary", value: "Sec-Fetch-Dest" }] },
      // Avoid repeating document-only headers on each JS/CSS transfer. A chunk opened as a
      // document or worker still gets the complete policy; unknown clients get it by default.
      { source: "/_next/static/chunks/:path*", missing: [{ type: "header", key: "sec-fetch-dest", value: "(?:script|style)" }], headers: [...documentHeaders, { key: "Content-Security-Policy", value: csp }] },
      // Personal and transactional responses are never cached by browsers or CDNs.
      { source: "/api/:path*", headers: [{ key: "Cache-Control", value: "no-store" }] },
    ]
  },
}

export default nextConfig
