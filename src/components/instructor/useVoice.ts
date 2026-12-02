"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { aiFetch } from "@/lib/account";

/** Markdown belgilarisiz, o'qib berishga yaroqli matn */
function plain(md: string) {
  return md
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/`([^`]*)`/g, "$1")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/^\s{0,3}(#{1,6}|>|[-*+]|\d+[.)])\s+/gm, "")
    .replace(/[*_~|]/g, "")
    .replace(/\s*\n+\s*/g, ". ")
    .replace(/\.\s*\./g, ".")
    .replace(/\s+/g, " ")
    .trim();
}

/** Birinchi (qisqa) bo'lak qayerda tugaydi: birinchi to'liq gap chegarasi. Topilmasa -1. */
function firstCut(t: string): number {
  // Birinchi bo'lak qisqa bo'lgani ma'qul: ovoz xizmati qisqa matnni tezroq qaytaradi
  const m = [...t.slice(0, 170).matchAll(/[.!?…]\s/g)].find((x) => x.index! > 28);
  return m ? m.index! + 1 : -1;
}

/** Server qaytargan xom PCM (16 bit, mono) -> brauzer o'ynata oladigan WAV */
function toWav(b64: string, mime?: string): Blob {
  const rate = Number(/rate=(\d+)/.exec(mime ?? "")?.[1]) || 24000;
  const bin = atob(b64);
  const pcm = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) pcm[i] = bin.charCodeAt(i);
  const h = new DataView(new ArrayBuffer(44));
  const w = (o: number, s: string) => [...s].forEach((c, i) => h.setUint8(o + i, c.charCodeAt(0)));
  w(0, "RIFF"); h.setUint32(4, 36 + pcm.length, true); w(8, "WAVEfmt "); h.setUint32(16, 16, true); h.setUint16(20, 1, true); h.setUint16(22, 1, true);
  h.setUint32(24, rate, true); h.setUint32(28, rate * 2, true); h.setUint16(32, 2, true); h.setUint16(34, 16, true); w(36, "data"); h.setUint32(40, pcm.length, true);
  return new Blob([h.buffer, pcm], { type: "audio/wav" });
}

/**
 * Qahramon ovozi. `speak(text, persona)` javobni ovoz chiqarib o'qiydi; `speaking` — hozir gapiryaptimi
 * (og'iz animatsiyasi uchun); `preparing` — ovoz tayyorlanmoqda; `note` — ovoz chiqmagan bo'lsa sababi.
 */
export function useVoice() {
  const [speaking, setSpeaking] = useState(false);
  const [preparing, setPreparing] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const run = useRef(0);
  const audio = useRef<HTMLAudioElement | null>(null);
  const urls = useRef<string[]>([]);

  const stop = useCallback(() => {
    run.current++;
    audio.current?.pause();
    urls.current.forEach((u) => URL.revokeObjectURL(u));
    urls.current = [];
    setSpeaking(false);
    setPreparing(false);
  }, []);
  useEffect(() => stop, [stop]);

  // Joriy javob: birinchi bo'lak matn hali kelayotganda tayyorlana boshlaydi — qahramon kutdirmasdan gapiradi
  const job = useRef<{ my: number; persona: "mafia" | "professor"; head: string; first: Promise<string | null> | null } | null>(null);

  const fetchPart = useCallback(async (my: number, persona: "mafia" | "professor", t: string): Promise<string | null> => {
    const res = await aiFetch("/api/ai/speak", { persona, text: t }).catch(() => null);
    if (!res?.ok) {
      if (my === run.current) setNote(res?.status === 429 ? "Bugungi AI limiti tugadi — ovoz o'chdi, javoblar matn ko'rinishida davom etadi." : "Ovozni tayyorlab bo'lmadi — javob matn ko'rinishida.");
      return null;
    }
    const j = (await res.json()) as { audio: string; mime?: string };
    if (my !== run.current) return null;
    const url = URL.createObjectURL(toWav(j.audio, j.mime));
    urls.current.push(url);
    return url;
  }, []);

  const play = useCallback(
    (my: number, url: string) =>
      new Promise<void>((resolve) => {
        const a = audio.current ?? new Audio();
        audio.current = a;
        a.src = url;
        a.onended = () => resolve();
        a.onerror = () => resolve();
        a.onpause = () => my !== run.current && resolve();
        void a.play().catch(() => {
          // Brauzer avtomatik ijroni to'sgan (sahifa bilan hali muloqot bo'lmagan)
          if (my === run.current) setNote("Brauzer ovozni to'sdi. “Qayta o'qi” tugmasini bosing.");
          resolve();
        });
      }),
    [],
  );

  /** Yangi javob boshlandi */
  const begin = useCallback(
    (persona: "mafia" | "professor") => {
      stop();
      setNote(null);
      job.current = { my: run.current, persona, head: "", first: null };
    },
    [stop],
  );

  /** Javob matni kelmoqda: birinchi gap(lar) tugashi bilan ularning ovozi tayyorlana boshlaydi */
  const feed = useCallback(
    (textSoFar: string) => {
      const jb = job.current;
      if (!jb || jb.first || jb.my !== run.current) return;
      const t = plain(textSoFar);
      const cut = firstCut(t);
      if (cut < 0) return;
      jb.head = t.slice(0, cut).trim();
      jb.first = fetchPart(jb.my, jb.persona, jb.head);
      setPreparing(true);
    },
    [fetchPart],
  );

  /** Javob to'liq keldi: qolgan qismi tayyorlanadi va hammasi ketma-ket o'qiladi */
  const finish = useCallback(
    async (full: string) => {
      const jb = job.current;
      if (!jb || jb.my !== run.current) return;
      const { my, persona } = jb;
      const t = plain(full);
      if (!t) return;
      if (!jb.first) {
        const cut = t.length <= 170 ? t.length : Math.max(firstCut(t), 0) || 150;
        jb.head = t.slice(0, cut).trim();
        jb.first = fetchPart(my, persona, jb.head);
        setPreparing(true);
      }
      // Qolgan qism: birinchi bo'lak tugagan joydan (oqim paytidagi matn bilan yakuniy matn biroz farq qilishi mumkin)
      const tail = jb.head.slice(-24);
      const at = tail ? t.indexOf(tail) : -1;
      const rest = t.slice(at >= 0 ? at + tail.length : jb.head.length).trim().slice(0, 1100);
      const second = rest.length > 12 ? fetchPart(my, persona, rest) : Promise.resolve(null);
      const u1 = await jb.first;
      if (my !== run.current) return;
      setPreparing(false);
      if (!u1) return;
      setSpeaking(true);
      await play(my, u1);
      const u2 = my === run.current ? await second : null;
      if (u2 && my === run.current) await play(my, u2);
      if (my === run.current) setSpeaking(false);
    },
    [fetchPart, play],
  );

  /** Tayyor matnni boshidan o'qish ("Qayta o'qi") */
  const speak = useCallback(
    (text: string, persona: "mafia" | "professor") => {
      begin(persona);
      return finish(text);
    },
    [begin, finish],
  );

  return { speak, begin, feed, finish, stop, speaking, preparing, note };
}
