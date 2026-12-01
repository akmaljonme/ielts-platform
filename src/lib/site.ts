// Saytning to'liq manzili: Telegram/Google uchun havolalar, sitemap va robots shundan quriladi.
// Domen ulanganda NEXT_PUBLIC_SITE_URL ni o'rnating (masalan, https://bandup.uz).
const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || (vercel ? `https://${vercel}` : "http://localhost:3000")).replace(/\/$/, "");
