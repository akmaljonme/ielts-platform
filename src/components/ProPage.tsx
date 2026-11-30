"use client";
import { useState } from "react";
import Link from "next/link";
import { Check, Copy, Crown, Loader2, Send } from "lucide-react";
import { PRO_TELEGRAM, proLink, proMessage, useProStatus } from "@/lib/pro";
import { Container, PageHeader } from "./AppShell";

const PERKS = [
  "Barcha video darslar — boshidan oxirigacha",
  "Har bir video yonida AI ustoz: konspekt, savol-javob, mini-test",
  "Yangi qo'shilgan Pro darslar avtomatik ochiladi",
];

/** Pro obuna sahifasi: o'quvchi ID raqamini ko'radi va Telegram orqali adminga yozadi; admin shu raqam bo'yicha Pro yoqadi. */
export function ProPage() {
  const { user, ready, no, pro } = useProStatus();
  const [copied, setCopied] = useState<"id" | "msg" | null>(null);
  const copy = (what: "id" | "msg", text: string) => {
    void navigator.clipboard?.writeText(text).then(() => {
      setCopied(what);
      setTimeout(() => setCopied(null), 1800);
    });
  };

  return (
    <Container className="max-w-4xl">
      <PageHeader eyebrow="Pro obuna" title="Pro obuna" desc="Pro bilan barcha video darslar ochiladi. Yoqish uchun Telegram orqali adminga yozasiz — u ID raqamingiz bo'yicha Pro'ni yoqib beradi." />

      {!ready ? (
        <div className="card grid h-40 place-items-center"><Loader2 className="h-5 w-5 animate-spin text-ink-500" /></div>
      ) : pro ? (
        <div className="rounded-[28px] bg-amber-500 p-6 text-ink-900 sm:p-8">
          <Crown className="h-8 w-8" />
          <div className="display mt-3 text-3xl sm:text-4xl">Sizda Pro yoqilgan</div>
          <p className="mt-2 max-w-xl text-[15px] font-semibold">Barcha video darslar siz uchun ochiq. ID raqamingiz: <b>{no}</b></p>
          <Link href="/videos" className="btn mt-5 bg-ink-900 text-white">Video darslarga o&apos;tish</Link>
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-5">
          <div className="card p-6 lg:col-span-2">
            <div className="flex items-center gap-2 text-sm font-extrabold"><Crown className="h-4 w-4 text-amber-500" /> Pro nima beradi</div>
            <ul className="mt-4 space-y-3">
              {PERKS.map((p) => (
                <li key={p} className="flex gap-3 text-[15px] font-semibold leading-snug">
                  <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-emerald-500" style={{ color: "#ffffff" }}><Check className="h-3 w-3" strokeWidth={3.5} /></span>
                  {p}
                </li>
              ))}
            </ul>
            <p className="mt-5 text-xs leading-relaxed text-ink-500">Narx va to&apos;lov usulini admin Telegramda aytadi.</p>
          </div>

          <div className="card p-6 lg:col-span-3">
            {!user ? (
              <>
                <div className="text-lg font-extrabold">Avval hisobingizga kiring</div>
                <p className="mt-2 text-sm text-ink-600">Pro sizning hisobingizga biriktiriladi. Kirganingizdan so&apos;ng shu sahifada ID raqamingiz chiqadi.</p>
                <Link href="/login" className="btn-primary mt-4">Kirish yoki ro&apos;yxatdan o&apos;tish</Link>
              </>
            ) : (
              <>
                <div className="text-lg font-extrabold">Pro&apos;ni qanday yoqaman?</div>
                <ol className="mt-4 space-y-5">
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
                  <li>
                    <div className="text-sm font-bold"><span className="num mr-2 text-ink-400">2</span>Adminga shu xabarni yuboring</div>
                    <div className="mt-2 whitespace-pre-line rounded-2xl bg-ink-100 p-4 text-sm leading-relaxed">{proMessage(no)}</div>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <a href={proLink(no)} target="_blank" rel="noreferrer" className="btn-primary">
                        <Send className="h-4 w-4" /> Telegramda yozish (@{PRO_TELEGRAM})
                      </a>
                      <button onClick={() => copy("msg", proMessage(no))} className="btn-secondary">
                        {copied === "msg" ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />} {copied === "msg" ? "Nusxalandi" : "Matnni nusxalash"}
                      </button>
                    </div>
                  </li>
                  <li>
                    <div className="text-sm font-bold"><span className="num mr-2 text-ink-400">3</span>Admin Pro&apos;ni yoqadi</div>
                    <p className="mt-1 text-sm text-ink-600">To&apos;lovdan so&apos;ng admin ID raqamingiz bo&apos;yicha Pro&apos;ni yoqadi. Shu sahifani yangilasangiz, &quot;Sizda Pro yoqilgan&quot; deb chiqadi.</p>
                  </li>
                </ol>
              </>
            )}
          </div>
        </div>
      )}
    </Container>
  );
}
