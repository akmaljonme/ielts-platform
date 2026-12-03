"use client";
import { useEffect } from "react";
import { BRAND } from "@/lib/brand";
import { accentUsable } from "@/lib/site-config";
import { useSite } from "@/lib/site.client";

/**
 * Sayt sozlamalarini sahifaga qo'llaydi: asosiy rang (CSS o'zgaruvchilari), brauzer yorlig'idagi nom, qishki bezak.
 * Hech narsa chizmaydi.
 */
export function SiteStyle() {
  const site = useSite();

  // Asosiy rang: tugmalar, belgilar va urg'ular shu rangdan hosil qilinadi
  useEffect(() => {
    const el = document.documentElement;
    const vars = ["--color-brand-400", "--color-brand-500", "--color-brand-600", "--color-brand-700", "--accent", "--btn-grad", "--block-deep", "--btn-glow"];
    if (!site.accent || !accentUsable(site.accent)) {
      vars.forEach((v) => el.style.removeProperty(v));
      return;
    }
    const a = site.accent;
    const mix = (pct: number, other: string) => `color-mix(in srgb, ${a} ${pct}%, ${other})`;
    el.style.setProperty("--color-brand-400", mix(72, "white"));
    el.style.setProperty("--color-brand-500", mix(92, "white"));
    el.style.setProperty("--color-brand-600", a);
    el.style.setProperty("--color-brand-700", mix(82, "black"));
    el.style.setProperty("--accent", a);
    el.style.setProperty("--btn-grad", `linear-gradient(135deg, ${mix(90, "white")} 0%, ${a} 58%, ${mix(88, "black")} 100%)`);
    el.style.setProperty("--block-deep", `linear-gradient(135deg, ${a} 0%, ${mix(90, "white")} 55%, ${mix(84, "white")} 100%)`);
    el.style.setProperty("--btn-glow", mix(55, "transparent"));
    return () => vars.forEach((v) => el.style.removeProperty(v));
  }, [site.accent]);

  // Qishki bezak: qo'lda yoqish yoki o'chirish (auto — sana bo'yicha, layout'dagi skript o'rnatadi)
  useEffect(() => {
    const el = document.documentElement;
    if (site.winter === "on") el.dataset.season = "winter";
    else if (site.winter === "off") delete el.dataset.season;
  }, [site.winter]);

  // Brauzer yorlig'idagi nom
  useEffect(() => {
    if (site.name === BRAND.name) return;
    const fix = () => {
      if (document.title.includes(BRAND.name)) document.title = document.title.split(BRAND.name).join(site.name);
    };
    fix();
    const title = document.querySelector("title");
    if (!title) return;
    const obs = new MutationObserver(fix);
    obs.observe(title, { childList: true, characterData: true, subtree: true });
    return () => obs.disconnect();
  }, [site.name]);

  return null;
}
