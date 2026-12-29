import type { NextConfig } from "next";

// Brauzer himoyasi: sayt boshqa saytlar ichida ochilmaydi (clickjacking), faqat
// ruxsat etilgan manbalardan yuklaydi va faqat HTTPS orqali ishlaydi.
const dev = process.env.NODE_ENV !== "production";
const SUPABASE = "https://*.supabase.co";
const CSP = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${dev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https:",
  "media-src 'self' blob: https:",
  "font-src 'self' data:",
  `connect-src 'self' ${SUPABASE} wss://*.supabase.co${dev ? " ws:" : ""}`,
  // Desmos — SAT Math'dagi grafik kalkulyator (iframe)
  "frame-src https://www.youtube.com https://www.youtube-nocookie.com https://player.vimeo.com https://www.desmos.com",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
].join("; ");
const SECURITY_HEADERS = [
  { key: "Content-Security-Policy", value: CSP },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  { key: "Permissions-Policy", value: "camera=(), geolocation=(), payment=(), usb=(), microphone=(self)" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin-allow-popups" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async redirects() {
    // Platforma endi faqat IELTS uchun: eski SAT havolalari bosh sahifaga qaytadi
    return [
      { source: "/sat", destination: "/", permanent: false },
      { source: "/sat/:path*", destination: "/", permanent: false },
      { source: "/admin/super", destination: "/admin/ielts", permanent: false },
      { source: "/admin/sat", destination: "/admin/ielts", permanent: false },
    ];
  },
  async headers() {
    return [
      { source: "/:path*", headers: SECURITY_HEADERS },
      // AI va boshqa API javoblari hech qayerda keshlanmasin
      { source: "/api/:path*", headers: [{ key: "Cache-Control", value: "no-store" }] },
    ];
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
