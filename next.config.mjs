/** @type {import('next').NextConfig} */
const securityHeaders = [
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  {
    key: "Content-Security-Policy",
    value: [
      "default-src 'self'",
      "img-src 'self' data:",
      "style-src 'self' 'unsafe-inline'",
      "script-src 'self' 'unsafe-inline' 'unsafe-eval'",
      "connect-src 'self'",
      "font-src 'self' data:",
      "frame-ancestors 'none'",
      "base-uri 'self'",
      "form-action 'self'",
    ].join("; "),
  },
];

const SITE = "https://trystub.vercel.app";

async function sandboxRedirects() {
  if (process.env.STUB_SANDBOX !== "1") return [];
  return [
    { source: "/", destination: "/dashboard", permanent: false },
    ...[
      "/features",
      "/how-it-works",
      "/security",
      "/docs",
      "/proof",
      "/llms.txt",
      "/sitemap.xml",
    ].map((source) => ({ source, destination: `${SITE}${source}`, permanent: false })),
  ];
}

const nextConfig = {
  serverExternalPackages: ["pg", "@aws-sdk/dsql-signer", "@electric-sql/pglite"],
  outputFileTracingIncludes: { "/**": ["./db/schema.sql", "./db/sandbox-seed.sql"] },
  redirects: sandboxRedirects,
  async headers() {
    return [{ source: "/(.*)", headers: securityHeaders }];
  },
};

export default nextConfig;
