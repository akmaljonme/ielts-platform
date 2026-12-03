"use client";
import { useSite } from "@/lib/site.client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Check, Copy, Crown, Loader2, Send, X } from "lucide-react";
import { hasPrice, proLink, proMessage, usePlans, useProStatus, type ProPlan } from "@/lib/pro";
import { useProfile } from "@/lib/storage";
import { cn, fmtDate } from "@/lib/utils";
import { Container, PageHeader, useExam } from "./AppShell";
import { SkeletonCards } from "./Loading";

/** Tarif kartalari. Bosilganda `onPick` chaqiriladi (Pro sahifasida — so'rov oynasi ochiladi). */
export function PlanCards({ plans, onPick }: { plans: ProPlan[]; onPick?: (p: ProPlan) => void }) {
  return (
    <div className={cn("grid gap-3", plans.length >= 3 ? "md:grid-cols-3" : plans.length === 2 ? "md:grid-cols-2" : "")}>
      {plans.map((p) => {
        const priced = hasPrice(p);
        return (
          <button
            key={p.id}
            type="button"
            onClick={() => onPick?.(p)}
            className={cn("relative flex h-full flex-col rounded-[28px] border-2 bg-white p-6 text-left transition-colors hover:border-ink-900", p.popular ? "border-amber-500" : "border-ink-200", !onPick && "cursor-default")}
          >
            {p.popular && <span className="absolute -top-3 left-6 rounded-full px-3 py-1 text-xs font-extrabold" style={{ backgroundImage: "var(--btn-grad)", color: "#ffffff" }}>Eng ko&apos;p tanlanadi</span>}
            <div className="text-sm font-extrabold uppercase tracking-wider text-ink-500">{p.title}</div>
            <div className="num mt-2 text-4xl sm:text-5xl">{priced ? p.price : "--"}</div>
            <div className="mt-1 min-h-5 text-sm font-semibold text-ink-600">{priced ? p.note : "Narx tez orada e'lon qilinadi"}</div>
            <ul className="mt-5 flex-1 space-y-2.5">
              {p.perks.map((x) => (
                <li key={x} className="flex gap-2.5 text-[15px] font-semibold leading-snug">
                  <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full" style={{ backgroundColor: "#17907f", color: "#ffffff" }}><Check className="h-3 w-3" strokeWidth={3.5} /></span>
                  {x}
                </li>
              ))}
            </ul>
            {onPick && <span className={cn("mt-6 w-full", p.popular ? "btn-primary" : "btn-secondary")}>Tanlash</span>}
          </button>
        );
      })}
    </div>
  );
}

/** Pro obuna sahifasi: tariflar. Tarif bosilganda so'rov oynasi ochiladi — ID raqam, tayyor xabar va Telegram tugmasi. */
export function ProPage() {
  const { user, ready, no, pro, until } = useProStatus();
  const site = useSite();
  const plans = usePlans();
  const [exam] = useExam();
  const [profile] = useProfile();
  const [coursePick, setCoursePick] = useState<"IELTS" | "SAT" | null>(null);
  const course = coursePick ?? (exam === "sat" ? "SAT" : "IELTS");
  const [open, setOpen] = useState<ProPlan | null>(null);
  const [copied, setCopied] = useState<"id" | "msg" | null>(null);
  const copy = (what: "id" | "msg", text: string) => {
    void navigator.clipboard?.writeText(text).then(() => {
      setCopied(what);
      setTimeout(() => setCopied(null), 1800);
    });
  };
  // Pro reklama oynasidan tarif tanlab kelinganda (/pro?plan=...) — so'rov oynasi darhol ochiladi
  useEffect(() => {
    if (!plans) return;
    const id = new URLSearchParams(window.location.search).get("plan");
    const p = id ? plans.find((x) => x.id === id) : null;
    if (!p) return;
    let on = true;
    void Promise.resolve().then(() => on && setOpen(p));
    window.history.replaceState(null, "", "/pro");
    return () => {
      on = false;
    };
  }, [plans]);
  const message = proMessage({ no, plan: open, course, name: (user?.user_metadata?.full_name as string | undefined) || profile.name, email: user?.email });

  return (
    <Container>
      <PageHeader image="/brand/icons/pro.webp" eyebrow="Pro obuna" title="Pro obuna" desc="Pro bilan barcha video darslar va ularning AI ustozi ochiladi. Kurs va tarifni tanlang — adminga yozish uchun tayyor xabar chiqadi." />

      {ready && pro && (
        <div className="mb-6 rounded-[28px] bg-amber-500 p-6 text-ink-900 sm:p-8">
          <Crown className="h-8 w-8" />
          <div className="display mt-3 text-3xl sm:text-4xl">Sizda Pro yoqilgan</div>
          <p className="mt-2 max-w-xl text-[15px] font-semibold">
            {until ? `Amal qilish muddati: ${fmtDate(until, true)} gacha.` : "Muddatsiz."} ID raqamingiz: <b>{no}</b>. Uzaytirish uchun pastdan tarif tanlang.
          </p>
          <Link href="/videos" className="btn mt-5 bg-ink-900 text-white">Video darslarga o&apos;tish</Link>
        </div>
      )}

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <span className="text-sm font-extrabold">Qaysi kurs uchun?</span>
        <div className="flex rounded-full bg-white p-1">
          {(["IELTS", "SAT"] as const).map((c) => (
            <button key={c} onClick={() => setCoursePick(c)} className={cn("rounded-full px-6 py-2 text-sm font-extrabold transition-colors", course === c ? "bg-ink-900 text-white" : "text-ink-600 hover:text-ink-900")}>{c}</button>
          ))}
        </div>
      </div>

      {!plans ? (
        <SkeletonCards n={3} card="h-40" />
      ) : plans.length === 0 ? (
        <div className="card p-8 text-center text-sm text-ink-600">Tariflar hali e&apos;lon qilinmagan.</div>
      ) : (
        <PlanCards plans={plans} onPick={setOpen} />
      )}
      <p className="mt-4 text-sm text-ink-600">Tarifni bosing — adminga yuboriladigan xabar va ID raqamingiz chiqadi.</p>

      {open && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 flex items-end justify-center overflow-y-auto bg-black/60 p-0 sm:items-center sm:p-5" onClick={() => setOpen(null)}>
          <div className="card w-full max-w-lg rounded-b-none p-6 sm:rounded-b-[20px] sm:p-7" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="eyebrow track-eyebrow">{course} · Pro</div>
                <h2 className="mt-1 text-3xl">{open.title}</h2>
                <div className="mt-1 text-sm font-bold text-ink-600">{open.months} oy · {hasPrice(open) ? open.price : "narx hali e'lon qilinmagan"}</div>
              </div>
              <button onClick={() => setOpen(null)} aria-label="Yopish" className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-ink-100 hover:bg-ink-200"><X className="h-5 w-5" /></button>
            </div>

            {!ready ? (
              <Loader2 className="mt-6 h-5 w-5 animate-spin text-ink-500" />
            ) : !user ? (
              <div className="mt-5">
                <p className="text-sm text-ink-600">Pro sizning hisobingizga biriktiriladi. Avval hisobingizga kiring.</p>
                <Link href="/login?new=1&next=/pro" className="btn-primary mt-4">Kirish yoki ro&apos;yxatdan o&apos;tish</Link>
              </div>
            ) : (
              <ol className="mt-5 space-y-5">
                <li>
                  <div className="text-sm font-bold"><span className="num mr-2 text-ink-400">1</span>ID raqamingiz</div>
                  <div className="mt-2 flex flex-wrap items-center gap-3">
                    <div className="num rounded-2xl bg-ink-100 px-5 py-2.5 text-3xl tracking-wider">{no ?? "—"}</div>
                    {no && (
                      <button onClick={() => copy("id", String(no))} className="btn-secondary btn-sm">
                        {copied === "id" ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />} {copied === "id" ? "Nusxalandi" : "Nusxalash"}
                      </button>
                    )}
                  </div>
                </li>
                <li>
                  <div className="text-sm font-bold"><span className="num mr-2 text-ink-400">2</span>Adminga shu xabarni yuboring</div>
                  <div className="mt-2 whitespace-pre-line rounded-2xl bg-ink-100 p-4 text-sm leading-relaxed">{message}</div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <a href={proLink(message, site.telegram)} target="_blank" rel="noreferrer" className="btn-primary">
                      <Send className="h-4 w-4" /> Telegramda yozish (@{site.telegram})
                    </a>
                    <button onClick={() => copy("msg", message)} className="btn-secondary">
                      {copied === "msg" ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />} {copied === "msg" ? "Nusxalandi" : "Matnni nusxalash"}
                    </button>
                  </div>
                </li>
                <li className="text-sm text-ink-600"><span className="num mr-2 text-ink-400">3</span>To&apos;lovdan so&apos;ng admin ID raqamingiz bo&apos;yicha Pro&apos;ni yoqadi. Sahifani yangilasangiz, muddati bilan ko&apos;rinadi.</li>
              </ol>
            )}
          </div>
        </div>
      )}
    </Container>
  );
}
