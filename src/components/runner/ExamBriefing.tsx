"use client";
import { useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Check, Headphones, Volume2 } from "lucide-react";
import { ThemeToggle } from "../ThemeToggle";
import { useUser } from "@/lib/account";
import { useProStatus } from "@/lib/pro";
import { useProfile } from "@/lib/storage";

/** Imtihon topshiruvchining ismi va ID raqami (imtihon ekranining tepasida ko'rsatiladi). */
export function useCandidate() {
  const user = useUser();
  const [profile] = useProfile();
  const { no } = useProStatus();
  const name = ((user?.user_metadata?.full_name as string | undefined) || profile.name || "O'quvchi").trim();
  return { name, no };
}

/**
 * Haqiqiy kompyuter imtihonidagi kabi boshlanish bosqichlari:
 * 1) ma'lumotlarni tasdiqlash, 2) (Listening) ovozni tekshirish, 3) yo'riqnoma -> "Testni boshlash".
 */
export function ExamBriefing({
  skill,
  title,
  total,
  parts,
  minutes,
  onStart,
  onBack,
  custom,
}: {
  /** Reading/Listening'dan boshqa imtihonlar (Writing, SAT) uchun o'z sarlavhasi, jadvali va qoidalari */
  custom?: { label: string; rows: [string, string][]; rules: string[]; note?: string };
  skill: "reading" | "listening";
  title: string;
  total: number;
  parts: number;
  minutes: number;
  onStart: () => void;
  onBack: () => void;
}) {
  const listening = skill === "listening" && !custom;
  const steps = listening ? (["details", "sound", "rules"] as const) : (["details", "rules"] as const);
  const [i, setI] = useState(0);
  const [heard, setHeard] = useState(false);
  const [playing, setPlaying] = useState(false);
  const ctxRef = useRef<AudioContext | null>(null);
  const { name, no } = useCandidate();
  const step = steps[i];

  /** Qisqa sinov ohangi — fayl kerak emas, brauzerning o'zi chaladi */
  function playSample() {
    try {
      const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = (ctxRef.current ??= new Ctx());
      const now = ctx.currentTime;
      [523.25, 659.25, 783.99, 1046.5].forEach((f, k) => {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = "sine";
        o.frequency.value = f;
        g.gain.setValueAtTime(0, now + k * 0.35);
        g.gain.linearRampToValueAtTime(0.25, now + k * 0.35 + 0.04);
        g.gain.linearRampToValueAtTime(0, now + k * 0.35 + 0.32);
        o.connect(g).connect(ctx.destination);
        o.start(now + k * 0.35);
        o.stop(now + k * 0.35 + 0.34);
      });
      setPlaying(true);
      setTimeout(() => {
        setPlaying(false);
        setHeard(true);
      }, 1500);
    } catch {
      setHeard(true);
    }
  }

  const rules = custom
    ? custom.rules
    : listening
    ? [
        `Test ${parts} qismdan iborat, jami ${total} ta savol.`,
        "Audio faqat BIR MARTA eshittiriladi. To'xtatib yoki qayta eshitib bo'lmaydi.",
        "Har bir qism oldidan savollarni o'qib chiqish uchun vaqt beriladi.",
        "Javoblarni eshitish davomida yozib boring. Imlo xatosi bo'lsa, javob noto'g'ri hisoblanadi.",
        "Audio tugagach, javoblarni tekshirish uchun 2 daqiqa beriladi, so'ng test o'zi yopiladi.",
      ]
    : [
        `Test ${parts} ta matndan iborat, jami ${total} ta savol.`,
        `Vaqt: ${minutes} daqiqa. Vaqt tugaganda test o'zi yopiladi va javoblar saqlanadi.`,
        "Matnlar orasida erkin o'tishingiz va javoblarni istalgan payt o'zgartirishingiz mumkin.",
        "Matndagi so'zlarni belgilab (highlight) qo'yishingiz mumkin. Qaytmoqchi bo'lgan savolni “Belgilash” bilan belgilang.",
        "Javoblarni ko'chirish uchun qo'shimcha vaqt berilmaydi.",
      ];

  return (
    <div className="exam-ui exam-brief grid min-h-dvh place-items-center p-4">
      <div className="exam-panel w-full max-w-2xl">
        <div className="exam-bar flex items-center justify-between px-5 py-3">
          <div className="text-sm font-bold uppercase tracking-[0.18em]">{custom?.label ?? (listening ? "Listening" : "Reading")} · Imtihon</div>
          <div className="flex items-center gap-3">
            <ThemeToggle />
            <div className="text-xs font-semibold opacity-80">
              {i + 1} / {steps.length}
            </div>
          </div>
        </div>

        <div className="p-6 sm:p-8">
          {step === "details" && (
            <>
              <h1 className="exam-h text-2xl">Ma&apos;lumotlaringizni tasdiqlang</h1>
              <p className="mt-2 text-sm">Quyidagi ma&apos;lumotlar to&apos;g&apos;riligini tekshiring. Noto&apos;g&apos;ri bo&apos;lsa, Profil sahifasida o&apos;zgartiring.</p>
              <dl className="mt-5 divide-y exam-divide text-[15px]">
                {[
                  ["Ism", name],
                  ["ID raqam", no ? String(no) : "—"],
                  ["Test", title],
                  ...(custom
                    ? custom.rows
                    : [
                        ["Savollar", `${total} ta · ${parts} ${listening ? "qism" : "matn"}`],
                        ["Vaqt", listening ? `≈ ${minutes} daqiqa + 2 daqiqa tekshirish` : `${minutes} daqiqa`],
                      ]),
                ].map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-4 py-2.5">
                    <dt className="opacity-70">{k}</dt>
                    <dd className="text-right font-bold">{v}</dd>
                  </div>
                ))}
              </dl>
            </>
          )}

          {step === "sound" && (
            <>
              <h1 className="exam-h text-2xl">Ovozni tekshiring</h1>
              <p className="mt-2 text-sm">Quloqchinni taqing va pastdagi tugmani bosing. Ohang aniq eshitilishi kerak — balandlikni qurilmangizdan sozlang.</p>
              <div className="mt-6 flex flex-col items-center gap-4 py-4">
                <Headphones className="h-14 w-14 opacity-70" />
                <button type="button" onClick={playSample} disabled={playing} className="exam-btn px-6 py-3">
                  <Volume2 className="h-5 w-5" /> {playing ? "Chalinmoqda…" : heard ? "Qayta eshitish" : "Ovozni sinash"}
                </button>
                {heard && (
                  <div className="flex items-center gap-2 text-sm font-bold">
                    <Check className="h-4 w-4" /> Eshitildimi? Eshitilgan bo&apos;lsa, davom eting.
                  </div>
                )}
              </div>
            </>
          )}

          {step === "rules" && (
            <>
              <h1 className="exam-h text-2xl">Yo&apos;riqnoma</h1>
              <ul className="mt-4 space-y-2.5 text-[15px] leading-relaxed">
                {rules.map((r) => (
                  <li key={r} className="flex gap-3">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-current opacity-60" />
                    {r}
                  </li>
                ))}
              </ul>
              <div className="exam-note mt-5 p-3.5 text-sm">
                {custom?.note ?? `Test to'liq ekranda o'tadi. Boshqa oynaga o'tish qayd etiladi. “Testni boshlash”ni bosganingizdan so'ng vaqt ${listening ? "va audio " : ""}darhol boshlanadi.`}
              </div>
            </>
          )}

          <div className="mt-7 flex items-center justify-between gap-3">
            <button type="button" onClick={() => (i === 0 ? onBack() : setI(i - 1))} className="exam-btn-ghost px-4 py-2.5">
              <ArrowLeft className="h-4 w-4" /> Orqaga
            </button>
            {step === "rules" ? (
              <button type="button" onClick={onStart} className="exam-btn px-6 py-3 text-base">
                Testni boshlash <ArrowRight className="h-5 w-5" />
              </button>
            ) : (
              <button type="button" onClick={() => setI(i + 1)} disabled={step === "sound" && !heard} className="exam-btn px-6 py-3">
                {step === "details" ? "Ma'lumotlar to'g'ri" : "Davom etish"} <ArrowRight className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
