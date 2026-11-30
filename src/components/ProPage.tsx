"use client";
import { useState } from "react";
import Link from "next/link";
import { Check, Copy, Crown, Loader2, Send } from "lucide-react";
import { PRO_TELEGRAM, proLink, proMessage, usePlans, useProStatus, type ProPlan } from "@/lib/pro";
import { cn, fmtDate } from "@/lib/utils";
import { Container, PageHeader } from "./AppShell";

/** Tarif kartalari. `picked` berilsa — tanlash mumkin (Pro sahifasida). */
export function PlanCards({ plans, picked, onPick }: { plans: ProPlan[]; picked?: string; onPick?: (id: string) => void }) {
  return (
    <div className="grid gap-3 md:grid-cols-3">
      {plans.map((p) => {
        const on = picked === p.id;
        const priced = p.price.trim() && p.price.trim() !== "--";
        return (
          <button
            key={p.id}
            type="button"
            onClick={() => onPick?.(p.id)}
            className={cn("relative flex h-full flex-col rounded-[28px] border-2 bg-white p-6 text-left transition-colors", on ? "border-ink-900" : p.popular ? "border-amber-500" : "border-ink-200", !onPick && "cursor-default")}
          >
            {p.popular && <span className="absolute -top-3 left-6 rounded-full px-3 py-1 text-xs font-extrabold" style={{ backgroundColor: "#f5b800", color: "#22292b" }}>Eng ko&apos;p tanlanadi</span>}
            <div className="text-sm font-extrabold uppercase tracking-wider text-ink-500">{p.title}</div>
            <div className="num mt-2 text-4xl sm:text-5xl">{priced ? p.price : "--"}</div>
            <div className="mt-1 min-h-5 text-sm font-semibold text-ink-600">{priced ? p.note : "Narx tez orada e'lon qilinadi"}</div>
            <ul className="mt-5 flex-1 space-y-2.5">
              {p.perks.map((x) => (
                <li key={x} className="flex gap-2.5 text-[15px] font-semibold leading-snug">
                  <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full" style={{ backgroundColor: "#10b981", color: "#ffffff" }}><Check className="h-3 w-3" strokeWidth={3.5} /></span>
                  {x}
                </li>
              ))}
            </ul>
            {onPick && <span className={cn("mt-6 w-full", on ? "btn-primary" : "btn-secondary")}>{on ? "Tanlandi" : "Tanlash"}</span>}
          </button>
        );
      })}
    </div>
  );
}

/** Pro obuna sahifasi: tariflar, o'quvchining ID raqami va Telegram orqali adminga yozish. Admin shu raqam bo'yicha Pro yoqadi. */
export function ProPage() {
  const { user, ready, no, pro, until } = useProStatus();
  const plans = usePlans();
  const [pick, setPick] = useState<string | null>(null);
  const [copied, setCopied] = useState<"id" | "msg" | null>(null);
  const chosen = plans?.find((p) => p.id === (pick ?? plans.find((x) => x.popular)?.id ?? plans[0]?.id)) ?? null;
  const copy = (what: "id" | "msg", text: string) => {
    void navigator.clipboard?.writeText(text).then(() => {
      setCopied(what);
      setTimeout(() => setCopied(null), 1800);
    });
  };

  return (
    <Container>
      <PageHeader eyebrow="Pro obuna" title="Pro obuna" desc="Pro bilan barcha video darslar va ularning AI ustozi ochiladi. Tarifni tanlang va Telegram orqali adminga yozing — u ID raqamingiz bo'yicha Pro'ni yoqib beradi." />

      {ready && pro && (
        <div className="mb-6 rounded-[28px] bg-amber-500 p-6 text-ink-900 sm:p-8">
          <Crown className="h-8 w-8" />
          <div className="display mt-3 text-3xl sm:text-4xl">Sizda Pro yoqilgan</div>
          <p className="mt-2 max-w-xl text-[15px] font-semibold">
            {until ? `Amal qilish muddati: ${fmtDate(until, true)} gacha.` : "Muddatsiz."} ID raqamingiz: <b>{no}</b>. Uzaytirish uchun pastdan tarif tanlab, adminga yozing.
          </p>
          <Link href="/videos" className="btn mt-5 bg-ink-900 text-white">Video darslarga o&apos;tish</Link>
        </div>
      )}

      {!plans ? (
        <div className="card grid h-48 place-items-center"><Loader2 className="h-5 w-5 animate-spin text-ink-500" /></div>
      ) : (
        <PlanCards plans={plans} picked={chosen?.id} onPick={setPick} />
      )}

      <div className="card mt-6 p-6 sm:p-8">
        {!ready ? (
          <Loader2 className="h-5 w-5 animate-spin text-ink-500" />
        ) : !user ? (
          <>
            <div className="text-lg font-extrabold">Avval hisobingizga kiring</div>
            <p className="mt-2 text-sm text-ink-600">Pro sizning hisobingizga biriktiriladi. Kirganingizdan so&apos;ng shu sahifada ID raqamingiz chiqadi.</p>
            <Link href="/login?new=1&next=/pro" className="btn-primary mt-4">Kirish yoki ro&apos;yxatdan o&apos;tish</Link>
          </>
        ) : (
          <>
            <div className="text-xl font-extrabold">Pro&apos;ni qanday yoqaman?</div>
            <ol className="mt-5 grid gap-6 lg:grid-cols-3">
              <li>
                <div className="text-sm font-bold"><span className="num mr-2 text-ink-400">1</span>ID raqamingiz</div>
                <div className="mt-2 flex flex-wrap items-center gap-3">
                  <div className="num rounded-2xl bg-ink-100 px-5 py-3 text-4xl tracking-wider">{no ?? "—"}</div>
                  {no && (
                    <button onClick={() => copy("id", String(no))} className="btn-secondary btn-sm">
                      {copied === "id" ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />} {copied === "id" ? "Nusxalandi" : "Nusxalash"}
                    </button>
                  )}
                </div>
              </li>
              <li className="lg:col-span-2">
                <div className="text-sm font-bold"><span className="num mr-2 text-ink-400">2</span>Adminga shu xabarni yuboring</div>
                <div className="mt-2 whitespace-pre-line rounded-2xl bg-ink-100 p-4 text-sm leading-relaxed">{proMessage(no, chosen)}</div>
                <div className="mt-3 flex flex-wrap gap-2">
                  <a href={proLink(no, chosen)} target="_blank" rel="noreferrer" className="btn-primary">
                    <Send className="h-4 w-4" /> Telegramda yozish (@{PRO_TELEGRAM})
                  </a>
                  <button onClick={() => copy("msg", proMessage(no, chosen))} className="btn-secondary">
                    {copied === "msg" ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />} {copied === "msg" ? "Nusxalandi" : "Matnni nusxalash"}
                  </button>
                </div>
                <p className="mt-4 text-sm text-ink-600"><span className="num mr-2 text-ink-400">3</span>To&apos;lovdan so&apos;ng admin ID raqamingiz bo&apos;yicha Pro&apos;ni yoqadi. Shu sahifani yangilasangiz, muddati bilan ko&apos;rinadi.</p>
              </li>
            </ol>
          </>
        )}
      </div>
    </Container>
  );
}
