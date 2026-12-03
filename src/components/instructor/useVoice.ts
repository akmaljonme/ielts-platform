"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { aiFetch } from "@/lib/account";

type Persona = "mafia" | "professor";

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
    .replace(/([.!?:;,])\s*\./g, "$1")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Ovoz modeli uchun tayyorlash. O'zbek lotinidagi o' va g' to'g'ri apostrof (ʻ) bilan yoziladi — oddiy ' belgisini
 * model to'xtash deb o'qiydi. Matematik belgilar so'z bilan aytiladi.
 */
function forSpeech(t: string) {
  return t
    .replace(/([oOgG])['’‘`ʼ]/g, "$1ʻ")
    .replace(/(\p{L})['’‘`](\p{L})/gu, "$1ʼ$2")
    .replace(/\s*=\s*/g, " teng ")
    .replace(/(\d|\))\s*\+\s*(\d|\(|\p{L})/gu, "$1 qoʻshuv $2")
    .replace(/(\d|\))\s*[×*]\s*(\d|\(|\p{L})/gu, "$1 koʻpaytiruv $2")
    .replace(/(\d)\s*\/\s*(\d)/g, "$1 boʻlinadi $2")
    .replace(/(\d)\s*[-−–]\s*(\d)/g, "$1 ayiruv $2")
    .replace(/(\d)\s*%/g, "$1 foiz")
    .replace(/[→⇒]/g, ", ")
    .replace(/["“”«»()[\]{}]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Tugallangan gap chegaralari (tinish belgisidan keyin bo'shliq kelgan joylar) */
const ENDS = /[.!?…]["”»)]?\s|[:;]\s/g;

/**
 * Qahramon ovozi. Javob qisqa bo'laklarga (gaplarga) bo'linadi: birinchi gap matn hali kelayotganda tayyorlanadi,
 * qolganlari parallel yuklanadi va uzilishsiz ketma-ket chalinadi (Web Audio vaqt chizig'ida).
 * `speaking` — hozir gapiryapti (og'iz animatsiyasi), `preparing` — birinchi bo'lak tayyorlanmoqda, `note` — ovoz chiqmasa sababi.
 */
export function useVoice() {
  const [speaking, setSpeaking] = useState(false);
  const [preparing, setPreparing] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const run = useRef(0);
  const ctx = useRef<AudioContext | null>(null);
  const job = useRef<Job | null>(null);

  interface Job {
    my: number;
    persona: Persona;
    /** Matnning shu yergacha bo'lgan qismi bo'laklarga berilgan (tozalangan matn bo'yicha) */
    sent: number;
    chars: number;
    /** Tartib bilan: har bo'lakning audio ma'lumoti (yuklanmoqda — pending) */
    parts: Promise<Float32Array | null>[];
    played: number;
    cursor: number;
    nodes: AudioBufferSourceNode[];
    done: boolean;
    pumping: boolean;
    /** Ovoz xizmati tezmi (birinchi javobdan ma'lum bo'ladi): tez bo'lsa — gapma-gap, sekin bo'lsa — ikki bo'lakda */
    fast: boolean | null;
  }
  // Ovoz xizmati daqiqasiga sanoqli so'rov qabul qilgani uchun har javob ko'pi bilan IKKI bo'lakda o'qiladi:
  // boshi (matn kelayotgandayoq tayyorlanadi) va qolgani.
  // Sekin xizmat (bepul Gemini ovozi) daqiqasiga sanoqli so'rov qabul qiladi — butun javob BITTA so'rovda o'qiladi.
  // Tez xizmatda (Azure) javob gapma-gap, matn kelayotgandayoq o'qiladi.
  const limits = (fast: boolean | null) => (fast ? { chars: 1600, parts: 10 } : { chars: 650, parts: 1 });

  const stop = useCallback(() => {
    run.current++;
    job.current?.nodes.forEach((n) => {
      try {
        n.stop();
      } catch {}
    });
    job.current = null;
    setSpeaking(false);
    setPreparing(false);
  }, []);
  useEffect(() => () => { stop(); void ctx.current?.close(); }, [stop]);

  /** Bitta bo'lakni yuklaydi: SSE ichidagi xom PCM (16 bit, 24 kHz) -> Float32 */
  const fetchPart = useCallback(async (my: number, persona: Persona, text: string, head: boolean, onMode?: (fast: boolean) => void): Promise<Float32Array | null> => {
    let res: Response | null = null;
    // Ovoz xizmati daqiqasiga sanoqli so'rov qabul qiladi: rad etsa, biroz kutib yana urinamiz
    for (let attempt = 0; attempt < 3; attempt++) {
      // Qayta urinish limitdan ikkinchi marta sanalmaydi
      res = await aiFetch("/api/ai/speak", { persona, text, head: head && attempt === 0 }).catch(() => null);
      if (my !== run.current) return null;
      if (res?.status !== 429) break;
      const why = ((await res.json().catch(() => ({}))) as { error?: string }).error;
      if (why !== "rate") {
        setNote("Bugungi AI limiti tugadi — ovoz o'chdi, javoblar matn ko'rinishida davom etadi.");
        return null;
      }
      if (attempt === 2) break;
      await new Promise((r) => setTimeout(r, 7000 * (attempt + 1)));
      if (my !== run.current) return null;
    }
    if (!res?.ok || !res.body) {
      if (my === run.current) setNote(res?.status === 429 ? "Ovoz xizmatining bepul limiti tugagan — bu javob matn ko'rinishida. Keyinroq “Qayta o'qi”ni bosib ko'ring." : "Ovozni tayyorlab bo'lmadi — javob matn ko'rinishida.");
      return null;
    }
    onMode?.(res.headers.get("x-voice-mode") === "fast");
    let bytes: number[] | Uint8Array = [];
    if (!(res.headers.get("content-type") ?? "").includes("event-stream")) {
      // Xom PCM (Azure)
      bytes = new Uint8Array(await res.arrayBuffer());
    } else {
    const list: number[] = [];
    bytes = list;
    const reader = res.body.getReader();
    const dec = new TextDecoder();
    let buf = "";
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      buf += dec.decode(value, { stream: true });
      let i: number;
      while ((i = buf.indexOf("\n")) >= 0) {
        const line = buf.slice(0, i).trim();
        buf = buf.slice(i + 1);
        if (!line.startsWith("data:")) continue;
        try {
          const j = JSON.parse(line.slice(5)) as { candidates?: { content?: { parts?: { inlineData?: { data?: string } }[] } }[] };
          for (const p of j.candidates?.[0]?.content?.parts ?? []) {
            if (!p.inlineData?.data) continue;
            const bin = atob(p.inlineData.data);
            for (let k = 0; k < bin.length; k++) list.push(bin.charCodeAt(k));
          }
        } catch {}
      }
    }
    }
    if (my !== run.current || bytes.length < 2) return null;
    const out = new Float32Array(bytes.length >> 1);
    for (let k = 0; k < out.length; k++) {
      const v = bytes[2 * k] | (bytes[2 * k + 1] << 8);
      out[k] = (v >= 0x8000 ? v - 0x10000 : v) / 32768;
    }
    // Boshi va oxiridagi sukunat qirqiladi — bo'laklar orasida to'xtalish bo'lmasin
    let a = 0, b = out.length;
    while (a < b && Math.abs(out[a]) < 0.004) a++;
    while (b > a && Math.abs(out[b - 1]) < 0.004) b--;
    return out.subarray(Math.max(a - 480, 0), Math.min(b + 1900, out.length));
  }, []);

  /** Tayyor bo'laklarni tartib bilan vaqt chizig'iga qo'yadi */
  const pump = useCallback(async (jb: Job) => {
    if (jb.pumping) return;
    jb.pumping = true;
    const ac = ctx.current!;
    while (jb.my === run.current && jb.played < jb.parts.length) {
      const pcm = await jb.parts[jb.played];
      if (jb.my !== run.current) return;
      jb.played++;
      if (!pcm) continue;
      const buffer = ac.createBuffer(1, pcm.length, 24000);
      buffer.getChannelData(0).set(pcm);
      const node = ac.createBufferSource();
      node.buffer = buffer;
      node.connect(ac.destination);
      const at = Math.max(jb.cursor, ac.currentTime + 0.03);
      node.start(at);
      jb.cursor = at + buffer.duration;
      jb.nodes.push(node);
      setPreparing(false);
      setSpeaking(true);
      // Keyingi bo'lak tayyor bo'lmasa ham, hozirgisi tugashidan sal oldin tekshiramiz
      const wait = (jb.cursor - ac.currentTime - 0.25) * 1000;
      if (jb.played >= jb.parts.length && wait > 0) await new Promise((r) => setTimeout(r, wait));
    }
    jb.pumping = false;
    if (jb.my !== run.current) return;
    if (jb.played < jb.parts.length) return void pump(jb);
    if (jb.done) {
      const left = (jb.cursor - ac.currentTime) * 1000;
      setTimeout(() => jb.my === run.current && jb.played >= jb.parts.length && (setSpeaking(false), setPreparing(false)), Math.max(left, 0) + 60);
    }
  }, []);

  const push = useCallback(
    (jb: Job, text: string) => {
      const t = forSpeech(text);
      const lim = limits(jb.fast);
      if (t.length < 2 || jb.parts.length >= lim.parts || jb.chars >= lim.chars) return;
      jb.chars += t.length;
      jb.parts.push(fetchPart(jb.my, jb.persona, t.slice(0, 700), jb.parts.length === 0, (fast) => {
        jb.fast = fast;
        try {
          localStorage.setItem("bandup-voice-fast", fast ? "1" : "0");
        } catch {}
      }));
      void pump(jb);
    },
    [fetchPart, pump],
  );

  /** Yangi javob boshlandi (tugma bosilganda chaqiriladi — brauzer ovozga ruxsat berishi uchun) */
  const begin = useCallback(
    (persona: Persona) => {
      stop();
      setNote(null);
      try {
        ctx.current ??= new AudioContext();
        void ctx.current.resume();
      } catch {
        return setNote("Bu brauzer ovozni qo'llamaydi.");
      }
      job.current = { my: run.current, persona, sent: 0, chars: 0, parts: [], played: 0, cursor: 0, nodes: [], done: false, pumping: false, fast: (() => { try { return localStorage.getItem("bandup-voice-fast") === "1"; } catch { return false; } })() };
      setPreparing(true);
    },
    [stop],
  );

  /** Tugallangan gaplarni bo'laklarga ajratib yuboradi. `all` — matn to'liq keldi: qolgani ham yuboriladi. */
  const dispatch = useCallback(
    (jb: Job, t: string, all: boolean) => {
      for (;;) {
        const rest = t.slice(jb.sent);
        if (!rest.trim()) break;
        const first = jb.parts.length === 0;
        // Sekin xizmat: matn to'liq kelgach hammasi bitta so'rovda
        if (!jb.fast) {
          if (all) {
            push(jb, rest.slice(0, 650));
            jb.sent = t.length;
          }
          break;
        }
        // Tez xizmat: birinchi bo'lak bitta gap (darhol boshlanadi), keyingilari 2–3 gapdan
        const want = first ? 30 : 110;
        const cap = first ? 140 : 240;
        let cut = -1;
        for (const m of rest.matchAll(ENDS)) {
          const end = m.index! + m[0].length;
          if (end > cap && cut > 0) break;
          cut = end;
          if (end >= want) break;
        }
        if (cut < 0 || (cut < want && !all)) {
          if (!all) break;
          cut = rest.length;
        } else if (all && rest.length - cut < 40) cut = rest.length;
        if (!all && cut >= rest.length) break; // oxirgi gap hali tugamagan bo'lishi mumkin
        push(jb, rest.slice(0, cut));
        jb.sent += cut;
      }
    },
    [push],
  );

  /** Javob matni kelmoqda */
  const feed = useCallback(
    (textSoFar: string) => {
      const jb = job.current;
      if (jb && jb.my === run.current && !jb.done) dispatch(jb, plain(textSoFar), false);
    },
    [dispatch],
  );

  /** Javob to'liq keldi */
  const finish = useCallback(
    (full: string) => {
      const jb = job.current;
      if (!jb || jb.my !== run.current) return;
      const t = plain(full);
      // Oqim paytidagi matn bilan yakuniy matn biroz farq qilsa, yuborilgan joydan davom etamiz
      if (jb.sent > t.length) jb.sent = t.length;
      dispatch(jb, t, true);
      jb.done = true;
      if (!jb.parts.length) return stop();
      void pump(jb);
    },
    [dispatch, pump, stop],
  );

  /** Tayyor matnni boshidan o'qish ("Qayta o'qi") */
  const speak = useCallback(
    (text: string, persona: Persona) => {
      begin(persona);
      void finish(text);
    },
    [begin, finish],
  );

  return { speak, begin, feed, finish, stop, speaking, preparing, note };
}
