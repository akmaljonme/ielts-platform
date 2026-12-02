"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowUp, History, Loader2, Mic, MicOff, Plus, Square, Trash2, Volume2, VolumeX, X } from "lucide-react";
import { useStore } from "@/lib/storage";
import { cn } from "@/lib/utils";
import { useExam } from "../AppShell";
import { Markdown } from "../Markdown";
import { useAIStream } from "../useAIStream";
import { Panther, type Mood, type Persona } from "./Panther";
import { useVoice } from "./useVoice";

interface Msg { role: "user" | "assistant"; content: string; mood?: Mood }

const PERSONAS: Record<Persona, { name: string; tag: string; hello: string; placeholder: string; thinking: string }> = {
  mafia: { name: "Don Pantera", tag: "Qattiqqo'l, lekin o'rgatadi", hello: "Xo'sh, shogird. Nima muammo? Qisqa gapir — vaqt pul.", placeholder: "Tell me your problem…", thinking: "Hmm… bir daqiqa, shogird." },
  professor: { name: "Professor Pantera", tag: "Akademik va batafsil", hello: "Xush kelibsiz, hurmatli talaba. Qaysi mavzuni birga ko'rib chiqamiz?", placeholder: "You can ask me…", thinking: "Keling, buni tartib bilan ko'rib chiqaylik…" },
};
const STARTERS: Record<"ielts" | "sat", string[]> = {
  ielts: ["Menga 6.5 band uchun 2 oylik reja tuzib ber", "True/False/Not Given'ni qanday yechaman?", "Task 2 opinion essay tuzilishini tushuntir", "Meni Speaking Part 1'dan sinab ko'r"],
  sat: ["Menga 1400 uchun 2 oylik reja tuzib ber", "Words in Context savollarini qanday yechaman?", "Kvadrat tenglamani misol bilan tushuntir", "Meni Math'dan 3 ta savol bilan sinab ko'r"],
};

const TAG = /^\s*\[\[mood:(calm|happy|angry|thinking)\]\]\s*/i;
/** Javob boshidagi kayfiyat belgisini ajratadi. Belgi hali to'liq kelmagan bo'lsa (oqim), yarim belgi ko'rsatilmaydi. */
function split(raw: string): { mood: Mood | null; text: string } {
  const m = raw.match(TAG);
  if (m) return { mood: m[1].toLowerCase() as Mood, text: raw.slice(m[0].length) };
  return { mood: null, text: /^\s*\[{1,2}[a-z:]*$/i.test(raw) ? "" : raw };
}

// Brauzerning nutqni matnga aylantirishi (hamma brauzerda yo'q)
interface Recognition { lang: string; interimResults: boolean; continuous: boolean; start(): void; stop(): void; onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null; onend: (() => void) | null; onerror: (() => void) | null }
const recognitionCtor = (): (new () => Recognition) | null => {
  if (typeof window === "undefined") return null;
  const w = window as unknown as { SpeechRecognition?: new () => Recognition; webkitSpeechRecognition?: new () => Recognition };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
};

/**
 * AI Instructor sahnasi: stol ortida pantera o'tiradi. Chapda uning javobi, o'ngda "You:" — o'quvchining oxirgi savoli,
 * pastda yozish qatori. Ikki qahramon: Don Pantera (qattiqqo'l) va Professor Pantera (akademik).
 * Qahramonning yuzi javob kayfiyatiga qarab o'zgaradi, javob kelayotganda gapiradi.
 */
export function Instructor() {
  const [exam] = useExam();
  const [persona, setPersona] = useStore<Persona>("instructor-persona", "mafia");
  const [chats, setChats] = useStore<Record<Persona, Msg[]>>("instructor-chats", { mafia: [], professor: [] });
  const messages = useMemo(() => chats[persona] ?? [], [chats, persona]);
  const [input, setInput] = useState("");
  const [menu, setMenu] = useState(false);
  const [history, setHistory] = useState(false);
  const [listening, setListening] = useState(false);
  const [canListen, setCanListen] = useState(false);
  const rec = useRef<Recognition | null>(null);
  const ai = useAIStream("/api/ai/tutor");
  const answerRef = useRef<HTMLDivElement>(null);
  const P = PERSONAS[persona];
  // Ovoz: qahramon javobni ovoz chiqarib o'qiydi (o'chirib qo'yish mumkin — har bir ovozli javob AI limitidan sarflaydi)
  const [voiceOn, setVoiceOn] = useStore<boolean>("instructor-voice", true);
  const voice = useVoice();

  useEffect(() => {
    const id = requestAnimationFrame(() => setCanListen(!!recognitionCtor()));
    return () => cancelAnimationFrame(id);
  }, []);
  useEffect(() => () => rec.current?.stop(), []);

  const lastUser = [...messages].reverse().find((m) => m.role === "user");
  const lastAnswer = messages.at(-1)?.role === "assistant" ? messages.at(-1)! : null;
  const live = split(ai.text);
  const answer = ai.loading ? live.text : (lastAnswer?.content ?? "");
  const mood: Mood = ai.loading ? (live.mood ?? "thinking") : ai.error ? "thinking" : (lastAnswer?.mood ?? "calm");
  const talking = (ai.loading && live.text.length > 0) || voice.speaking;

  const { feed } = voice;
  useEffect(() => {
    if (!ai.loading) return;
    answerRef.current?.scrollTo({ top: answerRef.current.scrollHeight });
    // Birinchi gap tugashi bilan ovoz tayyorlana boshlaydi
    if (voiceOn && live.text) feed(live.text);
  }, [ai.text, ai.loading, voiceOn, live.text, feed]);

  const save = (next: Msg[]) => setChats((p) => ({ ...p, [persona]: next.slice(-40) }));

  async function send(text: string) {
    const t = text.trim();
    if (!t || ai.loading) return;
    rec.current?.stop();
    if (voiceOn) voice.begin(persona);
    else voice.stop();
    setMenu(false);
    const next: Msg[] = [...messages, { role: "user", content: t.slice(0, 4000) }];
    save(next);
    setInput("");
    const raw = await ai.run({
      persona,
      context: `The student is preparing for: ${exam === "sat" ? "Digital SAT" : "IELTS Academic"}.`,
      messages: next.slice(-20).map((m) => ({ role: m.role, content: m.content })),
    });
    if (raw) {
      const r = split(raw);
      if (r.text.trim()) {
        save([...next, { role: "assistant", content: r.text.trim(), mood: r.mood ?? "calm" }]);
        if (voiceOn) void voice.finish(r.text);
      }
    }
    // Javob kelmadi yoki to'xtatildi — tayyorlanayotgan ovoz ham bekor qilinadi
    if (!raw || !split(raw).text.trim()) voice.stop();
    ai.setText("");
  }

  function toggleMic() {
    if (listening) return rec.current?.stop();
    const C = recognitionCtor();
    if (!C) return;
    const r = new C();
    // O'zbek tilini hamma brauzer tanimaydi — tanimasa ingliz tilida eshitadi
    r.lang = "uz-UZ";
    r.interimResults = true;
    r.continuous = false;
    const base = input ? `${input.trim()} ` : "";
    r.onresult = (e) => setInput(base + Array.from(e.results).map((x) => x[0].transcript).join(" "));
    r.onend = () => setListening(false);
    r.onerror = () => setListening(false);
    rec.current = r;
    setListening(true);
    try {
      r.start();
    } catch {
      setListening(false);
    }
  }

  return (
    <div className="mx-auto flex h-[calc(100dvh-13.5rem)] max-w-6xl flex-col px-3 pb-2 pt-2 sm:px-6 lg:h-[calc(100dvh-4.5rem)]">
      {/* ---------- Qahramon tanlash ---------- */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2">
        <div className="inline-grid grid-cols-2 rounded-full bg-white/60 p-1 text-sm font-bold" role="tablist" aria-label="Qahramon">
          {(Object.keys(PERSONAS) as Persona[]).map((k) => (
            <button key={k} role="tab" aria-selected={persona === k} disabled={ai.loading} onClick={() => { voice.stop(); setPersona(k); }} title={PERSONAS[k].tag} className={cn("rounded-full px-4 py-1.5 transition-colors", persona === k ? "bg-ink-900 text-white" : "text-ink-600 hover:text-ink-900")}>
              {PERSONAS[k].name}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={() => { if (voiceOn) voice.stop(); setVoiceOn(!voiceOn); }}
            aria-pressed={voiceOn}
            title={voiceOn ? "Ovozni o'chirish" : "Ovozni yoqish: qahramon javobni o'qib beradi"}
            className={cn("btn-sm", voiceOn ? "btn-secondary" : "btn-ghost")}
          >
            {voice.preparing ? <Loader2 className="h-4 w-4 animate-spin" /> : voiceOn ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
            <span className="hidden sm:inline">{voice.preparing ? "Ovoz tayyorlanmoqda" : voiceOn ? "Ovoz yoqilgan" : "Ovoz o'chiq"}</span>
          </button>
          {lastAnswer && !ai.loading && (
            <button onClick={() => (voice.speaking || voice.preparing ? voice.stop() : void voice.speak(lastAnswer.content, persona))} className="btn-ghost btn-sm" title="Oxirgi javobni ovoz chiqarib o'qish">
              {voice.speaking || voice.preparing ? "To'xtatish" : "Qayta o'qi"}
            </button>
          )}
          <button onClick={() => setHistory(true)} disabled={!messages.length} className="btn-ghost btn-sm"><History className="h-4 w-4" /> <span className="hidden sm:inline">Suhbat tarixi</span></button>
        </div>
      </div>

      {/* ---------- Sahna ---------- */}
      <div className="relative grid min-h-0 flex-1 grid-rows-[minmax(0,1fr)_auto] gap-x-4 md:grid-cols-2 md:grid-rows-1">
        {/* Javob: chapda */}
        <section className="order-2 flex min-h-0 flex-col md:order-1" aria-live="polite" aria-label={`${P.name} javobi`}>
          <div className="mb-1.5 flex items-center gap-2">
            <span className="grid h-7 w-7 place-items-center rounded-full border-2 border-ink-900 text-sm font-bold">1</span>
            <span className="text-sm font-bold">{P.name}</span>
            <span className="hidden text-xs text-ink-500 sm:inline">· {P.tag}</span>
          </div>
          <div ref={answerRef} className="min-h-0 flex-1 overflow-y-auto pb-3 pr-1 text-[15px] leading-relaxed [scrollbar-width:thin]">
            {voice.note && <p role="status" className="mb-2 rounded-xl bg-amber-400/30 px-3 py-2 text-[13px] font-semibold">{voice.note}</p>}
            {ai.error ? (
              <p role="alert" className="rounded-2xl bg-red-500/10 p-3 text-sm font-semibold text-red-700">{ai.error}</p>
            ) : answer ? (
              <div className="animate-fade-up"><Markdown>{answer}</Markdown></div>
            ) : ai.loading ? (
              <p className="text-ink-500">{P.thinking}</p>
            ) : (
              <div className="animate-fade-up">
                <p className="text-lg font-bold">{P.hello}</p>
                <div className="mt-3 grid gap-2 sm:max-w-md">
                  {STARTERS[exam].map((s) => (
                    <button key={s} onClick={() => void send(s)} className="rounded-2xl bg-white/60 px-3.5 py-2.5 text-left text-sm font-medium transition hover:bg-white">{s}</button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>

        {/* O'ngda: "You:" va qahramon */}
        <section className="order-1 flex min-h-0 flex-col md:order-2">
          <div className="min-h-[2.75rem] shrink-0">
            {lastUser && (
              <p className="line-clamp-3 text-[15px] leading-snug" title={lastUser.content}>
                <span className="mr-2 font-bold">You:</span>
                <span className="text-ink-700">{lastUser.content}</span>
              </p>
            )}
          </div>
          <div className="relative min-h-[150px] flex-1">
            <Panther persona={persona} mood={mood} talking={talking} className="absolute bottom-0 left-1/2 h-full max-h-[440px] w-auto -translate-x-1/2 md:left-[56%]" />
          </div>
        </section>
      </div>

      {/* ---------- Stol va yozish qatori ---------- */}
      <div className={cn("instructor-desk relative z-10 -mt-px shrink-0 px-[9%] pb-4 pt-5 sm:pb-6 sm:pt-7", persona === "professor" && "is-professor")}>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void send(input);
          }}
          className="relative mx-auto flex max-w-2xl items-end gap-1.5 rounded-[26px] p-1.5 shadow-xl"
          style={{ color: "#12251d", background: "#ffffff" }}
        >
          <button type="button" onClick={() => setMenu((m) => !m)} aria-expanded={menu} aria-label="Tayyor savollar va amallar" className="grid h-10 w-10 shrink-0 place-items-center rounded-full hover:bg-black/5">
            <Plus className={cn("h-5 w-5 transition-transform", menu && "rotate-45")} />
          </button>
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                void send(input);
              }
            }}
            rows={1}
            maxLength={4000}
            placeholder={listening ? "Gapiring…" : P.placeholder}
            aria-label="Savolingiz"
            className="instructor-input max-h-28 min-h-10 min-w-0 flex-1 resize-none px-1 py-2 text-[15px] placeholder:text-black/40"
            style={{ fieldSizing: "content" } as React.CSSProperties}
          />
          {canListen && !ai.loading && !input.trim() && (
            <button type="button" onClick={toggleMic} aria-pressed={listening} aria-label={listening ? "Tinglashni to'xtatish" : "Ovoz bilan yozish"} className={cn("grid h-10 w-10 shrink-0 place-items-center rounded-full", listening ? "bg-red-500 text-white" : "hover:bg-black/5")}>
              {listening ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
            </button>
          )}
          {ai.loading ? (
            <button type="button" onClick={ai.stop} aria-label="To'xtatish" className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-black text-white"><Square className="h-4 w-4" fill="currentColor" /></button>
          ) : (
            (input.trim() || !canListen) && (
              <button disabled={!input.trim()} aria-label="Yuborish" className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-brand-500 text-white disabled:opacity-40"><ArrowUp className="h-5 w-5" strokeWidth={2.6} /></button>
            )
          )}

          {menu && (
            <div className="absolute bottom-full left-0 mb-2 w-[min(22rem,90vw)] rounded-[22px] p-2 shadow-xl animate-fade-up" style={{ background: "#ffffff" }}>
              {STARTERS[exam].map((s) => (
                <button key={s} type="button" onClick={() => void send(s)} className="block w-full rounded-2xl px-3 py-2 text-left text-sm font-medium hover:bg-black/5">{s}</button>
              ))}
              {messages.length > 0 && (
                <button type="button" onClick={() => { save([]); setMenu(false); }} className="mt-1 flex w-full items-center gap-2 rounded-2xl border-t border-black/10 px-3 py-2 text-left text-sm font-bold text-red-700 hover:bg-red-500/10">
                  <Trash2 className="h-4 w-4" /> Yangi suhbat (tarixni tozalash)
                </button>
              )}
            </div>
          )}
        </form>
      </div>

      {/* ---------- Suhbat tarixi ---------- */}
      {history && (
        <div role="dialog" aria-modal="true" aria-label="Suhbat tarixi" onClick={() => setHistory(false)} className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-3 sm:items-center">
          <div onClick={(e) => e.stopPropagation()} className="card flex max-h-[80dvh] w-full max-w-2xl flex-col p-0">
            <div className="flex items-center justify-between border-b border-ink-900/10 px-5 py-3">
              <h2 className="text-xl">{P.name} bilan suhbat</h2>
              <button onClick={() => setHistory(false)} aria-label="Yopish" className="grid h-9 w-9 place-items-center rounded-full hover:bg-white"><X className="h-4 w-4" /></button>
            </div>
            <div className="space-y-3 overflow-y-auto p-5">
              {messages.map((m, i) =>
                m.role === "user" ? (
                  <div key={i} className="flex justify-end"><div className="max-w-[85%] whitespace-pre-wrap rounded-2xl rounded-br-sm bg-ink-900 px-4 py-2.5 text-sm text-white">{m.content}</div></div>
                ) : (
                  <div key={i} className="max-w-[92%] rounded-2xl rounded-tl-sm bg-white px-4 py-3 text-sm"><Markdown>{m.content}</Markdown></div>
                ),
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
