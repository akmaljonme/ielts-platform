"use client";
import { useRef, useState } from "react";
import { Loader2, Sparkles, Upload } from "lucide-react";
import { aiFetch, supabase } from "@/lib/account";
import { accentUsable, cleanSite, type SiteConfig } from "@/lib/site-config";
import { resetSite, saveSite, useSite } from "@/lib/site.client";
import { cn } from "@/lib/utils";
import { Logo } from "../Logo";

const LABEL: Record<keyof SiteConfig, string> = { name: "Sayt nomi", tagline: "Shior", logoUrl: "Logo", accent: "Asosiy rang", telegram: "Telegram", shadowingVideo: "Shadowing qo'llanma videosi", winter: "Qishki bezak" };
const WINTER = { auto: "Avtomatik (1-dekabr – 15-yanvar)", on: "Doim yoqilgan", off: "O'chirilgan" } as const;
const PRESETS = ["#0f7b6c", "#1d4ed8", "#7c3aed", "#b91c1c", "#c2410c", "#0f766e", "#be185d", "#1e293b"];
const show = (k: keyof SiteConfig, v: unknown) => (k === "winter" ? WINTER[v as keyof typeof WINTER] : v === "" ? "(bo'sh — standart)" : String(v));

/** Super Admin: sayt nomi, logosi, rangi va aloqa ma'lumotlari + oddiy gap bilan o'zgartiradigan AI yordamchi. */
export function SiteSettings() {
  const site = useSite();
  const [draft, setDraft] = useState<Partial<SiteConfig>>({});
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const file = useRef<HTMLInputElement>(null);
  // AI yordamchi
  const [ask, setAsk] = useState("");
  const [thinking, setThinking] = useState(false);
  const [ai, setAi] = useState<{ reply: string; changes: Partial<SiteConfig> } | null>(null);

  const v = { ...site, ...draft };
  const dirty = (Object.keys(draft) as (keyof SiteConfig)[]).filter((k) => draft[k] !== site[k]);
  const set = <K extends keyof SiteConfig>(k: K, val: SiteConfig[K]) => setDraft((p) => ({ ...p, [k]: val }));
  const accentBad = !!v.accent && !accentUsable(v.accent);

  async function apply(patch: Partial<SiteConfig>) {
    setBusy(true);
    setMsg(null);
    const err = await saveSite(patch);
    setBusy(false);
    if (err) return setMsg(err);
    setDraft({});
    setAi(null);
    setMsg("Saqlandi. O'quvchilarda sahifa yangilanganda ko'rinadi.");
  }

  /** Sozlamalar o'chiriladi (standart qiymatlar yozib qo'yilmaydi) — keyin kodda nom yoki rang o'zgarsa, sayt shunga ergashadi */
  async function reset() {
    setBusy(true);
    setMsg(null);
    const err = await resetSite();
    setBusy(false);
    setDraft({});
    setAi(null);
    setMsg(err ?? "Boshlang'ich holatga qaytarildi.");
  }

  async function uploadLogo(f: File | null) {
    if (!f) return;
    if (!/^image\/(png|jpeg|webp)$/.test(f.type)) return setMsg("Logo PNG, JPG yoki WEBP bo'lishi kerak (foni shaffof PNG eng yaxshisi).");
    if (f.size > 2 * 1024 * 1024) return setMsg("Logo 2 MB dan kichik bo'lsin.");
    setBusy(true);
    setMsg(null);
    const path = `ielts/site-logo-${crypto.randomUUID()}.${f.type.split("/")[1].replace("jpeg", "jpg")}`;
    const { error } = await supabase().storage.from("certificates").upload(path, f, { contentType: f.type, cacheControl: "31536000" });
    setBusy(false);
    if (error) return setMsg("Logoni yuklab bo'lmadi. Qayta urinib ko'ring.");
    set("logoUrl", supabase().storage.from("certificates").getPublicUrl(path).data.publicUrl);
    if (file.current) file.current.value = "";
  }

  async function askAi(e: React.FormEvent) {
    e.preventDefault();
    if (!ask.trim() || thinking) return;
    setThinking(true);
    setAi(null);
    setMsg(null);
    const res = await aiFetch("/api/admin/site-ai", { request: ask.trim(), current: site }).catch(() => null);
    const j = (res ? await res.json().catch(() => null) : null) as { reply?: string; changes?: unknown; error?: string } | null;
    setThinking(false);
    if (!res?.ok || !j?.reply) return setMsg(j?.error ?? "AI bilan bog'lanib bo'lmadi. Qayta urinib ko'ring.");
    const changes = cleanSite(j.changes);
    // Haqiqatan o'zgaradigan maydonlargina qoladi; yaroqsiz rang qabul qilinmaydi
    const real = Object.fromEntries(Object.entries(changes).filter(([k, val]) => val !== site[k as keyof SiteConfig] && !(k === "accent" && val && !accentUsable(String(val))))) as Partial<SiteConfig>;
    setAi({ reply: j.reply, changes: real });
  }

  return (
    <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(0,420px)]">
      <div className="space-y-4">
        {/* ---------- AI yordamchi ---------- */}
        <form onSubmit={askAi} className="card p-5">
          <h2 className="flex items-center gap-2 text-2xl"><Sparkles className="h-5 w-5 text-brand-600" /> AI yordamchi</h2>
          <p className="mt-1 text-sm text-ink-600">Nimani o&apos;zgartirmoqchi ekaningizni oddiy gap bilan yozing. AI taklif tayyorlaydi — siz ko&apos;rib chiqib, &quot;Qo&apos;llash&quot;ni bosganingizdan keyingina saqlanadi.</p>
          <textarea value={ask} onChange={(e) => setAsk(e.target.value)} rows={3} maxLength={1200} placeholder={"Masalan: saytni ko'k rangga o'tkaz, nomini SmartPrep qil va qorni o'chir"} aria-label="AI'ga so'rov" className="input mt-3 resize-y" />
          <button disabled={thinking || !ask.trim()} className="btn-primary mt-2">{thinking && <Loader2 className="h-4 w-4 animate-spin" />} Taklif so&apos;rash</button>
          {ai && (
            <div className="mt-4 rounded-2xl bg-ink-100 p-4">
              <p className="whitespace-pre-line text-sm leading-relaxed">{ai.reply}</p>
              {Object.keys(ai.changes).length > 0 ? (
                <>
                  <ul className="mt-3 space-y-1.5 text-sm">
                    {(Object.keys(ai.changes) as (keyof SiteConfig)[]).map((k) => (
                      <li key={k} className="flex flex-wrap items-center gap-x-2 rounded-xl bg-white px-3 py-2">
                        <b>{LABEL[k]}:</b>
                        <span className="text-ink-500 line-through">{show(k, site[k])}</span>
                        <span>→</span>
                        <span className="font-semibold">{show(k, ai.changes[k])}</span>
                        {k === "accent" && ai.changes.accent && <span className="h-4 w-4 rounded-full border border-black/10" style={{ background: ai.changes.accent }} />}
                      </li>
                    ))}
                  </ul>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button type="button" disabled={busy} onClick={() => void apply(ai.changes)} className="btn-primary btn-sm">Qo&apos;llash</button>
                    <button type="button" onClick={() => setAi(null)} className="btn-ghost btn-sm">Bekor qilish</button>
                  </div>
                </>
              ) : (
                <p className="mt-2 text-[13px] font-semibold text-ink-600">Sozlamalarda o&apos;zgarish taklif qilinmadi.</p>
              )}
            </div>
          )}
        </form>

        {/* ---------- Qo'lda sozlash ---------- */}
        <div className="card space-y-4 p-5">
          <h2 className="text-2xl">Sozlamalar</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-sm font-bold">{LABEL.name}
              <input value={v.name} onChange={(e) => set("name", e.target.value.slice(0, 24))} className="input mt-1" />
            </label>
            <label className="block text-sm font-bold">{LABEL.telegram} (Pro to&apos;lovi va yordam uchun)
              <input value={v.telegram} onChange={(e) => set("telegram", e.target.value.replace(/^@/, "").slice(0, 32))} placeholder="username" className="input mt-1" />
            </label>
          </div>
          <label className="block text-sm font-bold">{LABEL.tagline}
            <input value={v.tagline} onChange={(e) => set("tagline", e.target.value.slice(0, 140))} className="input mt-1" />
          </label>

          <div>
            <div className="text-sm font-bold">{LABEL.logoUrl}</div>
            <div className="mt-1 flex flex-wrap items-center gap-3">
              <button type="button" onClick={() => file.current?.click()} disabled={busy} className="btn-secondary btn-sm"><Upload className="h-4 w-4" /> Logo yuklash</button>
              {v.logoUrl && <button type="button" onClick={() => set("logoUrl", "")} className="btn-ghost btn-sm">Rasmni olib tashlash (nom yoziladi)</button>}
              <input ref={file} type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={(e) => void uploadLogo(e.target.files?.[0] ?? null)} />
              <span className="text-[13px] text-ink-600">Foni shaffof PNG, eni bo&apos;yidan katta (masalan 600×180), 2 MB gacha.</span>
            </div>
          </div>

          <div>
            <div className="text-sm font-bold">{LABEL.accent}</div>
            <div className="mt-1.5 flex flex-wrap items-center gap-2">
              {PRESETS.map((c) => (
                <button key={c} type="button" onClick={() => set("accent", c === PRESETS[0] ? "" : c)} aria-label={`Rang ${c}`} aria-pressed={(v.accent || PRESETS[0]) === c} className={cn("h-9 w-9 rounded-full border-2 transition", (v.accent || PRESETS[0]) === c ? "border-ink-900 ring-2 ring-white" : "border-transparent")} style={{ background: c }} />
              ))}
              <input type="color" value={v.accent || PRESETS[0]} onChange={(e) => set("accent", e.target.value.toLowerCase())} aria-label="Boshqa rang" className="h-9 w-12 cursor-pointer rounded-lg border border-ink-200 bg-white p-0.5" />
              {v.accent && <button type="button" onClick={() => set("accent", "")} className="btn-ghost btn-sm">Standart rang</button>}
            </div>
            {accentBad && <p className="mt-1 text-[13px] font-semibold text-red-700">Bu rang juda och — tugmalardagi oq matn o&apos;qilmaydi. To&apos;qroq rang tanlang.</p>}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-sm font-bold">{LABEL.winter}
              <select value={v.winter} onChange={(e) => set("winter", e.target.value as SiteConfig["winter"])} className="input mt-1">
                {(Object.keys(WINTER) as (keyof typeof WINTER)[]).map((k) => <option key={k} value={k}>{WINTER[k]}</option>)}
              </select>
            </label>
            <label className="block text-sm font-bold">{LABEL.shadowingVideo}
              <input value={v.shadowingVideo} onChange={(e) => set("shadowingVideo", e.target.value.trim())} placeholder="https://www.youtube.com/watch?v=..." className="input mt-1" />
            </label>
          </div>

          <div className="flex flex-wrap items-center gap-2 border-t border-ink-200 pt-4">
            <button disabled={busy || !dirty.length || accentBad} onClick={() => void apply(Object.fromEntries(dirty.map((k) => [k, draft[k]])) as Partial<SiteConfig>)} className="btn-primary">{busy && <Loader2 className="h-4 w-4 animate-spin" />} Saqlash{dirty.length ? ` (${dirty.length})` : ""}</button>
            {dirty.length > 0 && <button onClick={() => setDraft({})} className="btn-ghost">Bekor qilish</button>}
            <button disabled={busy} onClick={() => window.confirm("Hamma sozlamalar boshlang'ich holatga qaytarilsinmi?") && void reset()} className="btn-ghost ml-auto text-red-700">Boshlang&apos;ich holatga qaytarish</button>
          </div>
          {msg && <p role="status" className="text-sm font-semibold text-ink-700">{msg}</p>}
        </div>
      </div>

      {/* ---------- Ko'rib chiqish ---------- */}
      <div className="card h-fit p-5 xl:sticky xl:top-6">
        <div className="eyebrow text-ink-500">Hozirgi ko&apos;rinish (saqlangan)</div>
        <div className="mt-3 rounded-2xl bg-ink-100 p-5"><Logo href="#" /></div>
        <p className="mt-3 text-sm text-ink-600">{site.tagline}</p>
        <div className="mt-4 flex flex-wrap gap-2">
          <span className="btn-primary pointer-events-none">Asosiy tugma</span>
          <span className="btn-secondary pointer-events-none">Ikkinchi tugma</span>
          <span className="chip bg-brand-500 text-white">Belgi</span>
        </div>
        <p className="mt-4 text-[13px] leading-relaxed text-ink-600">Rang va nom saqlangach butun saytga qo&apos;llanadi: tugmalar, menyu, belgilar. Sahifalar tuzilishi, yangi bo&apos;limlar va matnlar kod orqali o&apos;zgaradi — buning uchun dasturchi kerak.</p>
      </div>
    </div>
  );
}
