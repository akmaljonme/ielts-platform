"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Check, Loader2, X } from "lucide-react";
import type { IeltsDaily as Daily } from "@/lib/ielts-daily";
import {Reflection,type RequestReview} from "../runner/Reflection";
import { gradeFull, type GradeResult } from "@/lib/grade";
import { useStore } from "@/lib/storage";
import { cn } from "@/lib/utils";
import { Container } from "../AppShell";
import { Mascot } from "../shared/Mascot";
import { dayKey } from "@/lib/plan";
import { useNow } from "../useNow";

type Sec = "reading" | "listening";
const LABEL: Record<Sec, string> = { reading: "Reading", listening: "Listening" };
/** Kunlik sinov natijalari: kun -> bo'lim -> to'g'ri yechildimi */
export type IeltsDailyLog = Record<string, { reading?: boolean; listening?: boolean }>;
export const useIeltsDailyLog = () => useStore<IeltsDailyLog>("ielts-daily", {});

/** IELTS kunlik sinovi: bitta Reading savoli (matni bilan) va bitta Listening savoli (qisqa audio bilan). Javobni server tekshiradi. */
export function IeltsDaily() {
  const now = useNow();
  const day = now ? dayKey(now) : "";
  const [log, setLog] = useIeltsDailyLog();
  const [qs, setQs] = useState<Daily | null>(null);
  const [failed, setFailed] = useState(false);
  const [tab, setTab] = useState<Sec>("reading");
  const [given, setGiven] = useState<Record<Sec, string>>({ reading: "", listening: "" });
  const [res, setRes] = useState<Partial<Record<Sec, GradeResult>>>({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!day) return;
    let on = true;
    void fetch("/api/ielts/daily", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ day }) })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((j: Daily) => on && setQs(j))
      .catch(() => on && setFailed(true));
    return () => {
      on = false;
    };
  }, [day]);

  const q = qs?.[tab] ?? null;
  const r = res[tab];
  const done = log[day]?.[tab];
  const other: Sec = tab === "reading" ? "listening" : "reading";

  const [confidence,mark]=useState<Partial<Record<Sec,boolean>>>({});
  const [request,review]=useState<RequestReview|null>(null);
  if(request)return <Reflection daily={q??undefined} request={request} test={"daily-"+tab}/>;
  async function check() {
    if(confidence[tab]===undefined)return;
    if (!q || busy || !given[tab].trim()) return;
    setBusy(true);
    setError(null);
    try {
      const {results:[one]} = await gradeFull([{ ref: q.gk.ref, k: q.gk.k, v: given[tab],p:q.prompt,s:confidence[tab],o:q.options }],undefined,tab,rows=>new Promise(resolve=>review({rows,finish:v=>{review(null);resolve(v)}})));
      setRes((p) => ({ ...p, [tab]: one }));
      // Faqat birinchi urinish hisobga olinadi
      if (log[day]?.[tab] === undefined) setLog((p) => ({ ...Object.fromEntries(Object.entries(p).slice(-60)), [day]: { ...p[day], [tab]: one.ok } }));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Javobni tekshirib bo'lmadi.");
    }
    setBusy(false);
  }
  const answerLabel = (a: string) => {
    const o = q?.options.find((x) => x.value === a);
    return o && o.label !== o.value ? `${o.value} — ${o.label}` : a;
  };

  return (
    <Container className="max-w-3xl">
      <Link href="/dashboard" className="btn-ghost btn-sm mb-4"><ArrowLeft className="h-4 w-4" /> Bosh sahifa</Link>
      <div className="flex items-end justify-between gap-4">
        <div>
          <div className="eyebrow track-eyebrow">Daily Challenge</div>
          <h1 className="mt-2 text-4xl sm:text-5xl">Bugungi savollar</h1>
          <p className="mt-2 text-[15px] text-ink-600">Har kuni ikkita savol: bitta Reading, bitta Listening. Birinchi javobingiz hisobga olinadi.</p>
        </div>
        <Mascot pose={!r ? "wave" : r.ok ? "cheer" : "think"} className="hidden h-28 w-28 shrink-0 sm:block" />
      </div>

      <div className="mt-6 flex gap-2">
        {(["reading", "listening"] as const).map((s) => {
          const d = log[day]?.[s];
          return (
            <button key={s} onClick={() => { setTab(s); setError(null); }} aria-pressed={tab === s} className={cn("flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold transition-colors", tab === s ? "bg-ink-900 text-white" : "bg-white text-ink-900 hover:bg-brand-100")}>
              {LABEL[s]}
              {d !== undefined && (d ? <Check className="h-4 w-4" strokeWidth={3} /> : <X className="h-4 w-4" strokeWidth={3} />)}
            </button>
          );
        })}
      </div>

      <div className="glass-3 mt-4 p-5 sm:p-7">
        {failed ? (
          <p className="text-sm font-semibold text-red-700">Savollarni yuklab bo&apos;lmadi. Internetni tekshirib, sahifani yangilang.</p>
        ) : !qs ? (
          <div className="grid h-40 place-items-center"><Loader2 className="h-6 w-6 animate-spin text-ink-500" /></div>
        ) : !q ? (
          <p className="text-sm text-ink-600">Bu bo&apos;lim uchun savol topilmadi.</p>
        ) : (
          <>
            <div className="eyebrow text-ink-500">{q.title}</div>
            {tab === "reading" && qs.reading && (
              <div className="mt-3 max-h-[46vh] overflow-y-auto rounded-[20px] bg-white p-5 font-serif text-[16px] leading-[1.7] text-ink-800">
                {qs.reading.paragraphs.map((p, i) => (
                  <p key={i} className="mb-3 last:mb-0">{p.label && <span className="mr-2 font-sans font-bold text-ink-900">{p.label}</span>}{p.text}</p>
                ))}
              </div>
            )}
            {tab === "listening" && qs.listening && (
              <div className="mt-3 rounded-[20px] bg-white p-4">
                <p className="mb-2 text-sm text-ink-700">{qs.listening.context}</p>
                <audio controls preload="metadata" src={qs.listening.audioUrl} className="w-full" />
              </div>
            )}

            <p className="mt-5 whitespace-pre-line text-sm italic text-ink-600">{q.instructions}</p>
            <div className="mt-2 text-[17px] font-semibold leading-relaxed">{q.prompt}</div>

            {q.kind === "choice" ? (
              <div className="mt-4 grid gap-2">
                {q.options.map((o) => {
                  const chosen = given[tab] === o.value;
                  const isAns = !!r && r.a.includes(o.value);
                  return (
                    <button
                      key={o.value}
                      disabled={!!r}
                      onClick={() => setGiven((p) => ({ ...p, [tab]: o.value }))}
                      className={cn(
                        "flex items-center gap-3 rounded-2xl border px-4 py-3 text-left transition",
                        !r && (chosen ? "border-ink-900 bg-white shadow-md" : "border-ink-900/10 bg-white/50 hover:bg-white"),
                        r && isAns && "border-emerald-500 bg-emerald-500/15",
                        r && chosen && !isAns && "border-red-400 bg-red-500/10",
                        r && !chosen && !isAns && "border-transparent bg-white/40 opacity-70",
                      )}
                    >
                      {o.label !== o.value && <span className={cn("grid h-8 min-w-8 shrink-0 place-items-center rounded-full px-2 text-sm font-bold", chosen || isAns ? "bg-ink-900 text-white" : "bg-ink-100")}>{o.value}</span>}
                      <span className={cn(o.label === o.value && "font-bold")}>{o.label}</span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <input
                value={given[tab]}
                disabled={!!r}
                onChange={(e) => setGiven((p) => ({ ...p, [tab]: e.target.value }))}
                onKeyDown={(e) => e.key === "Enter" && void check()}
                placeholder="Javobingiz"
                aria-label="Javobingiz"
                className="input mt-4 max-w-sm"
              />
            )}

            {error && <p role="alert" className="mt-4 text-sm font-semibold text-red-700">{error}</p>}

            {!r ? (
              <div className="mt-5 flex flex-wrap items-center gap-3">
                {[true,false].map(v=><button key={String(v)} className={confidence[tab]===v?"btn-primary":"btn-secondary"} onClick={()=>mark({...confidence,[tab]:v})}>{v?"Ishonchim komil":"Aniq emas"}</button>)}
                <button onClick={() => void check()} disabled={confidence[tab]===undefined||busy || !given[tab].trim()} className="btn-primary">
                  {busy && <Loader2 className="h-4 w-4 animate-spin" />} Tekshirish
                </button>
                {done !== undefined && <span className="text-sm text-ink-600">Bugun bu savolga javob bergansiz ({done ? "to'g'ri" : "xato"}). Qayta yechishingiz mumkin, lekin hisob o&apos;zgarmaydi.</span>}
              </div>
            ) : (
              <div className={cn("mt-5 rounded-[20px] p-5", r.ok ? "bg-emerald-500/15" : "bg-red-500/10")}>
                <div className="flex items-center gap-2 text-lg font-bold">
                  {r.ok ? <Check className="h-5 w-5 shrink-0" strokeWidth={3} /> : <X className="h-5 w-5 shrink-0" strokeWidth={3} />}
                  {r.ok ? "To'g'ri! Barakalla." : `Xato. To'g'ri javob: ${answerLabel(r.a[0] ?? "")}`}
                </div>
                {r.ex && <p className="mt-2 text-[15px] leading-relaxed text-ink-800">{r.ex}</p>}
                {r.ev && <p className="mt-2 border-l-4 border-ink-900/20 pl-3 font-serif text-[15px] italic text-ink-700">“{r.ev}”</p>}
                <div className="mt-4 flex flex-wrap gap-2">
                  {!res[other] && <button onClick={() => setTab(other)} className="btn-primary">{LABEL[other]} savoliga o&apos;tish</button>}
                  <Link href={q.href} className="btn-secondary">Shu mashqni to&apos;liq yechish</Link>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </Container>
  );
}
