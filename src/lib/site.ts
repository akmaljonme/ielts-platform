// Saytning to'liq manzili: Telegram/Google uchun havolalar, sitemap va robots shundan quriladi.
// Boshqa domen ulansa, NEXT_PUBLIC_SITE_URL ni o'rnating (masalan, https://bandup.uz).
const PRODUCTION = "https://ielts-platformm.vercel.app";
const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  (vercel ? `https://${vercel}` : process.env.NODE_ENV === "production" ? PRODUCTION : "http://localhost:3000")
).replace(/\/$/, "");
