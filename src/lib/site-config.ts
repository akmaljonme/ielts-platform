// Sayt sozlamalari: nom, logo, asosiy rang, aloqa. Super Admin panelidan o'zgartiriladi (site_config jadvali).
// Kodni o'zgartirmasdan saytning ko'rinishini boshqarish uchun. Qiymat bo'sh bo'lsa — koddagi standart ishlatiladi.
import { BRAND } from "./brand";

export interface SiteConfig {
  /** Sayt nomi (logotipdagi so'z) */
  name: string;
  /** Qisqa shior */
  tagline: string;
  /** Logotip rasmi (https). Bo'sh bo'lsa — nomning o'zi yoziladi */
  logoUrl: string;
  /** Asosiy rang (#rrggbb). Bo'sh bo'lsa — standart zumrad */
  accent: string;
  /** Pro va yordam uchun Telegram foydalanuvchi nomi (@siz) */
  telegram: string;
  /** "Shadowing qanday qilinadi" videosi (YouTube yoki mp4) */
  shadowingVideo: string;
  /** Qishki bezak: auto — 1-dekabrdan 15-yanvargacha, on — doim, off — hech qachon */
  winter: "auto" | "on" | "off";
}

export const SITE_DEFAULTS: SiteConfig = { name: BRAND.name, tagline: BRAND.tagline, logoUrl: BRAND.logoUrl, accent: "", telegram: "e_sarvar", shadowingVideo: BRAND.shadowingIntroVideo, winter: "auto" };

const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const https = (v: unknown) => {
  const s = str(v, 500);
  return /^https:\/\/[^\s"'<>]+$/.test(s) ? s : "";
};

/** Bazadan yoki AI'dan kelgan qiymatni tozalaydi: faqat ma'lum maydonlar, to'g'ri ko'rinishda */
export function cleanSite(input: unknown): Partial<SiteConfig> {
  const o = (input && typeof input === "object" ? input : {}) as Record<string, unknown>;
  const out: Partial<SiteConfig> = {};
  if ("name" in o) { const v = str(o.name, 24).replace(/[<>]/g, ""); if (v.length >= 2) out.name = v; }
  if ("tagline" in o) out.tagline = str(o.tagline, 140).replace(/[<>]/g, "");
  if ("logoUrl" in o) out.logoUrl = https(o.logoUrl);
  if ("accent" in o) { const v = str(o.accent, 7).toLowerCase(); out.accent = /^#[0-9a-f]{6}$/.test(v) ? v : ""; }
  if ("telegram" in o) { const v = str(o.telegram, 40).replace(/^@|^https:\/\/t\.me\//, ""); if (/^[a-zA-Z0-9_]{4,32}$/.test(v)) out.telegram = v; }
  if ("shadowingVideo" in o) out.shadowingVideo = https(o.shadowingVideo);
  if ("winter" in o && (o.winter === "auto" || o.winter === "on" || o.winter === "off")) out.winter = o.winter;
  return out;
}
export const mergeSite = (stored: unknown): SiteConfig => {
  const c = cleanSite(stored);
  return { ...SITE_DEFAULTS, ...Object.fromEntries(Object.entries(c).filter(([k, v]) => v !== "" || k === "tagline")) } as SiteConfig;
};

/** Rang juda och bo'lsa, ustidagi oq matn o'qilmaydi — bunday rang asosiy rang sifatida qabul qilinmaydi */
export function accentUsable(hex: string): boolean {
  if (!/^#[0-9a-f]{6}$/.test(hex)) return false;
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return 1.05 / (lum + 0.05) >= 3.6; // oq matn bilan kontrast
}
