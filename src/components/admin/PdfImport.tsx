"use client";
import { useState } from "react";
import { AlertTriangle, CheckCircle2, FileUp, Loader2, Sparkles, X } from "lucide-react";
import { aiFetch, supabase } from "@/lib/account";
import { uploadAudio, type UploadProgress as UploadProgressT } from "@/lib/audio-upload";
import { UploadProgress } from "./UploadProgress";
import { KIND_LABEL, mockRefs, validate, type CustomExam, type CustomKind, type ListeningForm, type MockForm, type SatForm, type SatMockForm, type SatQForm, type WritingForm } from "@/lib/custom";
import { cn } from "@/lib/utils";

type Scope = "mock" | "reading" | "listening" | "writing" | "speaking" | "sat-mock" | "sat-rw" | "sat-math";
const SCOPES: Record<CustomExam, [Scope, string, string][]> = {
  ielts: [
    ["mock", "To'liq mock", "Fayldagi hamma bo'limlar olinadi va bitta imtihonga yig'iladi"],
    ["reading", "Faqat Reading", "1–3 ta passage va savollari"],
    ["listening", "Faqat Listening", "1–4 qism savollari"],
    ["writing", "Faqat Writing", "Task 1 va/yoki Task 2"],
    ["speaking", "Faqat Speaking", "Part 1, 2 va 3 savollari"],
  ],
  sat: [
    ["sat-mock", "To'liq mock", "R&W va Math modullari olinadi va bitta imtihonga yig'iladi"],
    ["sat-rw", "Faqat Reading & Writing", "1–2 modul"],
    ["sat-math", "Faqat Math", "1–2 modul"],
  ],
};
const MAX_MB = 15;
const MAX_HTML = 600_000;
const isHtml = (f: File) => /\.html?$/i.test(f.name) || f.type === "text/html";
/** HTML'dan AI'ga keraksiz og'ir qismlarni olib tashlaydi (uslublar, rasmlar). Skriptlar qoladi — javoblar kaliti ko'pincha o'sha yerda. */
function slimHtml(src: string) {
  return src
    .replace(/<style[\s\S]*?<\/style>/gi, "")
    .replace(/<svg[\s\S]*?<\/svg>/gi, "")
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<script[^>]*\ssrc=[^>]*>\s*<\/script>/gi, "")
    .replace(/data:[a-z]+\/[a-z0-9.+-]+;base64,[A-Za-z0-9+/=]+/gi, "")
    .replace(/\s(?:style|class)="[^"]*"/gi, "")
    .replace(/[ \t]+/g, " ")
    .replace(/\n\s*\n+/g, "\n")
    .trim();
}
/** SAT savollari bo'laklab olinadi — har bir AI javobi qisqa va tez bo'lishi uchun */
const CHUNKS = { rw: [[1, 9], [10, 18], [19, 27], [28, 36]], math: [[1, 11], [12, 22], [23, 33]] } as const;

interface Piece { title: string; form: unknown; fromKey: boolean }
interface Made { id: string; kind: CustomKind; title: string; warn: string[]; form: unknown; audio?: string }
const NO_AUDIO = "Audio yuklanmagan — shu yerdan yuklang (pastda umumiy audio ham qo'shish mumkin).";

/** PDF'dan AI yordamida test yoki to'liq mock qo'shish. Natija avval qoralama bo'lib saqlanadi. */
export function PdfImport({ exam, onClose }: { exam: CustomExam; onClose: (changed: boolean) => void }) {
  const [file, setFile] = useState<File | null>(null);
  const [scope, setScope] = useState<Scope>(SCOPES[exam][0][0]);
  const [name, setName] = useState("");
  const [publish, setPublish] = useState(false);
  const [busy, setBusy] = useState(false);
  const [log, setLog] = useState<string[]>([]);
  const [made, setMade] = useState<Made[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function run() {
    if (!file) return setError("PDF yoki HTML faylni tanlang.");
    if (file.size > MAX_MB * 1024 * 1024) return setError(`Fayl ${MAX_MB} MB dan katta. Uni bo'limlarga ajratib, alohida yuklang.`);
    const html = isHtml(file) ? slimHtml(await file.text()) : null;
    if (html !== null && html.length < 50) return setError("HTML fayl bo'sh ko'rinadi.");
    if (html !== null && html.length > MAX_HTML) return setError("HTML fayl juda katta. Uni bo'limlarga ajratib, alohida yuklang.");
    setError(null);
    setMade(null);
    setLog([]);
    setBusy(true);
    const say = (s: string) => setLog((l) => [...l, s]);
    const base = name.trim() || file.name.replace(/\.(pdf|html?)$/i, "");
    setBaseName(base);
    const out: Made[] = [];
    const path = `${exam}/${crypto.randomUUID()}.pdf`;

    async function ask(body: Record<string, unknown>): Promise<{ found: boolean; pieces?: Piece[]; questions?: SatQForm[]; fromKey?: boolean }> {
      for (let attempt = 0; ; attempt++) {
        const res = await aiFetch("/api/ai/import", { ...(html !== null ? { html } : { path }), ...body });
        if (res.ok) return res.json();
        const msg = ((await res.json().catch(() => ({}))) as { error?: string }).error ?? "AI javob bermadi.";
        // AI band bo'lsa, bir marta qayta urinamiz
        if (attempt === 0 && [429, 502, 504].includes(res.status) && !/limit/i.test(msg)) {
          await new Promise((r) => setTimeout(r, 4000));
          continue;
        }
        throw new Error(msg);
      }
    }
    async function save(kind: CustomKind, title: string, form: unknown, fromKey: boolean) {
      const warn = validate(kind, title, form);
      if (!fromKey) warn.unshift("Faylda javoblar kaliti topilmadi — javoblarni AI o'zi yechdi. Tekshirib chiqing.");
      if (kind === "listening" && !(form as ListeningForm).script.trim()) warn.unshift(NO_AUDIO);
      const { data, error } = await supabase().from("custom_tests").insert({ exam, kind, title: title.slice(0, 140), form, published: publish && warn.length === 0 }).select("id").single();
      if (error || !data) throw new Error("Testni saqlab bo'lmadi.");
      // Mock o'quvchilarga ochilsa, qismlari ham ochilishi shart (Listening qismlar audiosiz ogohlantirish bilan yashirin qolgan bo'lishi mumkin)
      if ((kind === "mock" || kind === "sat-mock") && publish && warn.length === 0) {
        const ids = mockRefs(form);
        if (ids.length) await supabase().from("custom_tests").update({ published: true }).in("id", ids);
      }
      out.push({ id: data.id as string, kind, title, warn, form });
      setMade([...out]);
      return data.id as string;
    }

    try {
      if (html === null) {
        const up = await supabase().storage.from("imports").upload(path, file, { contentType: "application/pdf" });
        if (up.error) throw new Error("Fayl yuklanmadi. U PDF yoki HTML ekanini va hajmini tekshiring.");
      }
      const want = (s: Scope) => scope === s || scope === "mock" || (scope === "sat-mock" && s.startsWith("sat-"));

      if (exam === "ielts") {
        const mock: MockForm = { listening: [], reading: [], writing1: "", writing2: "", speaking: "" };
        if (want("listening"))
          for (let n = 1; n <= 4; n++) {
            say(`Listening: ${n}-qism o'qilmoqda…`);
            const r = await ask({ what: "listening", index: n });
            if (!r.found || !r.pieces?.length) break;
            mock.listening.push(await save("listening", `${base} — Listening Part ${n}`, r.pieces[0].form, r.pieces[0].fromKey));
          }
        if (want("reading"))
          for (let n = 1; n <= 3; n++) {
            say(`Reading: ${n}-passage o'qilmoqda…`);
            const r = await ask({ what: "reading", index: n });
            if (!r.found || !r.pieces?.length) break;
            mock.reading.push(await save("reading", `${base} — ${r.pieces[0].title}`, r.pieces[0].form, r.pieces[0].fromKey));
          }
        if (want("writing")) {
          say("Writing topshiriqlari o'qilmoqda…");
          const r = await ask({ what: "writing" });
          for (const p of r.pieces ?? []) {
            const task = (p.form as WritingForm).task;
            const id = await save("writing", `${base} — Writing Task ${task}`, p.form, true);
            if (task === 1 && !mock.writing1) mock.writing1 = id;
            if (task === 2 && !mock.writing2) mock.writing2 = id;
          }
        }
        if (want("speaking")) {
          say("Speaking savollari o'qilmoqda…");
          const r = await ask({ what: "speaking" });
          if (r.found && r.pieces?.length) mock.speaking = await save("speaking", `${base} — Speaking`, r.pieces[0].form, true);
        }
        if (scope === "mock" && out.length) {
          say("To'liq mock yig'ilmoqda…");
          await save("mock", base, mock, true);
        }
      } else {
        const mock: SatMockForm = { rw: [], math: [] };
        for (const section of ["rw", "math"] as const) {
          const kind = section === "rw" ? "sat-rw" : "sat-math";
          if (!want(kind)) continue;
          for (let m = 1; m <= 2; m++) {
            const questions: SatQForm[] = [];
            let fromKey = true;
            for (const [from, to] of CHUNKS[section]) {
              say(`${KIND_LABEL[kind]}: ${m}-modul, ${from}–${to}-savollar o'qilmoqda…`);
              const r = await ask({ what: kind, index: m, from, to });
              if (!r.found || !r.questions?.length) break;
              questions.push(...r.questions);
              fromKey &&= r.fromKey !== false;
              if (r.questions.length < to - from + 1) break;
            }
            if (!questions.length) break;
            const form: SatForm = { domain: questions[0].domain ?? (section === "rw" ? "information-ideas" : "algebra"), questions };
            mock[section].push(await save(kind, `${base} — ${KIND_LABEL[kind]} Module ${m}`, form, fromKey));
          }
        }
        if (scope === "sat-mock" && mock.rw.length && mock.math.length) {
          say("To'liq mock yig'ilmoqda…");
          await save("sat-mock", base, mock, true);
        }
      }
      if (!out.length) setError("Fayldan mos test topilmadi. Boshqa tur tanlab ko'ring yoki fayl matni o'qiladigan ekanini tekshiring.");
      say("Tayyor.");
    } catch (e) {
      setError(`${e instanceof Error ? e.message : "Xatolik yuz berdi."}${out.length ? " Shu paytgacha olingan qismlar saqlandi." : ""}`);
    } finally {
      if (html === null) await supabase().storage.from("imports").remove([path]);
      setBusy(false);
    }
  }

  // ---------- Import tugagach: Listening audiosini shu yerning o'zida yuklash ----------
  const [upBusy, setUpBusy] = useState<string | null>(null);
  const [upMsg, setUpMsg] = useState<string | null>(null);
  const [prog, setProg] = useState<{ p: UploadProgressT; name: string } | null>(null);
  const [baseName, setBaseName] = useState("");
  const listeningParts = (made ?? []).filter((m) => m.kind === "listening");
  const mockRow = (made ?? []).find((m) => m.kind === "mock");
  const commonAudio = mockRow ? (mockRow.form as MockForm).listeningAudio : undefined;

  async function putAudio(f: File): Promise<string | null> {
    setProg({ p: { pct: 0, loaded: 0, total: f.size }, name: f.name });
    const res = await uploadAudio(exam, f, (p) => setProg({ p, name: f.name }));
    setProg(null);
    if ("error" in res) {
      setUpMsg(res.error);
      return null;
    }
    return res.url;
  }
  /** Bitta qismning o'z audiosi */
  async function partAudio(m: Made, f: File) {
    setUpBusy(m.id);
    setUpMsg(null);
    const url = await putAudio(f);
    if (url) {
      const form = { ...(m.form as ListeningForm), audioUrl: url };
      const { error } = await supabase().from("custom_tests").update({ form }).eq("id", m.id);
      if (error) setUpMsg("Audio yuklandi, lekin testga biriktirib bo'lmadi.");
      else setMade((list) => (list ?? []).map((x) => (x.id === m.id ? { ...x, form, audio: url, warn: x.warn.filter((w) => w !== NO_AUDIO) } : x)));
    }
    setUpBusy(null);
  }
  /** Hamma qismlar uchun bitta umumiy audio: mockka biriktiriladi (mock bo'lmasa, Listening mock yaratiladi) */
  async function allAudio(f: File) {
    setUpBusy("common");
    setUpMsg(null);
    const url = await putAudio(f);
    if (url) {
      const db = supabase();
      if (mockRow) {
        const form = { ...(mockRow.form as MockForm), listeningAudio: url };
        const { error } = await db.from("custom_tests").update({ form }).eq("id", mockRow.id);
        if (error) setUpMsg("Audio yuklandi, lekin mockka biriktirib bo'lmadi.");
        else setMade((list) => (list ?? []).map((x) => (x.id === mockRow.id ? { ...x, form } : x.kind === "listening" ? { ...x, warn: x.warn.filter((w) => w !== NO_AUDIO) } : x)));
      } else {
        const title = `${baseName || "Listening"} — Listening mock`;
        const form: MockForm = { listening: listeningParts.map((x) => x.id), listeningAudio: url, reading: [], writing1: "", writing2: "", speaking: "" };
        const { data, error } = await db.from("custom_tests").insert({ exam, kind: "mock", title: title.slice(0, 140), form, published: false }).select("id").single();
        if (error || !data) setUpMsg("Audio yuklandi, lekin mock yaratib bo'lmadi.");
        else setMade((list) => [...(list ?? []).map((x) => (x.kind === "listening" ? { ...x, warn: x.warn.filter((w) => w !== NO_AUDIO) } : x)), { id: data.id as string, kind: "mock" as CustomKind, title, warn: [], form }]);
      }
    }
    setUpBusy(null);
  }
  const pickAudio = (onFile: (f: File) => void, label: string, busyKey: string) => (
    <label className={cn("btn-secondary btn-sm cursor-pointer", upBusy && "pointer-events-none opacity-60")}>
      {upBusy === busyKey ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <FileUp className="h-3.5 w-3.5" />} {label}
      <input
        type="file"
        accept="audio/*,.mp3,.m4a,.wav,.ogg,.aac,.opus"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) onFile(f);
          e.target.value = "";
        }}
      />
    </label>
  );

  return (
    <div className="space-y-4">
      <div className="card flex flex-wrap items-center gap-3 p-4">
        <button onClick={() => onClose(Boolean(made?.length))} disabled={busy} className="btn-ghost btn-sm">
          <X className="h-4 w-4" /> Yopish
        </button>
        <span className="text-sm font-semibold text-ink-600">PDF yoki HTML&apos;dan AI bilan qo&apos;shish</span>
      </div>

      <div className="card space-y-4 p-5 sm:p-6">
        <div>
          <h2 className="text-3xl">Fayldan test qo&apos;shish</h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-600">
            Test faylini (PDF yoki .html) yuklang — AI undagi matn, savol va javoblarni ajratib, tahrirlanadigan testga aylantiradi. Natija avval tekshirish uchun saqlanadi; ko&apos;rib chiqib, keyin o&apos;quvchilarga oching.
          </p>
        </div>
        <label className={cn("flex cursor-pointer items-center gap-3 rounded-2xl border-2 border-dashed border-ink-200 p-4 text-sm", busy && "pointer-events-none opacity-60")}>
          <FileUp className="h-5 w-5 shrink-0 text-ink-500" />
          <span className="min-w-0 flex-1 truncate font-semibold">{file ? `${file.name} · ${(file.size / 1048576).toFixed(1)} MB` : `PDF yoki HTML fayl tanlash (${MAX_MB} MB gacha)`}</span>
          <input
            type="file"
            accept="application/pdf,text/html,.html,.htm"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0] ?? null;
              setFile(f);
              if (f && !name) setName(f.name.replace(/\.(pdf|html?)$/i, "").slice(0, 100));
              e.target.value = "";
            }}
          />
        </label>
        <div>
          <div className="text-xs font-bold text-ink-700">Faylda nima bor?</div>
          <div className="mt-1.5 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {SCOPES[exam].map(([k, label, hint]) => (
              <button key={k} type="button" disabled={busy} onClick={() => setScope(k)} className={cn("rounded-2xl border-2 p-3 text-left", scope === k ? "border-ink-900 bg-ink-100" : "border-ink-100")}>
                <div className="text-sm font-bold">{label}</div>
                <div className="mt-0.5 text-xs text-ink-500">{hint}</div>
              </button>
            ))}
          </div>
        </div>
        <label className="block">
          <span className="text-xs font-bold text-ink-700">Nomi</span>
          <input value={name} onChange={(e) => setName(e.target.value.slice(0, 100))} disabled={busy} placeholder="Masalan: Cambridge 18 Test 2" className="input mt-1.5" />
        </label>
        <label className="flex items-start gap-2 text-sm font-semibold">
          <input type="checkbox" checked={publish} onChange={(e) => setPublish(e.target.checked)} disabled={busy} className="mt-0.5 h-4 w-4" />
          <span>
            Xatosiz chiqqan qismlar darhol o&apos;quvchilarga ko&apos;rsatilsin
            <span className="block text-xs font-normal text-ink-500">Belgilanmasa, hammasi yashirin saqlanadi — avval o&apos;zingiz tekshirasiz (tavsiya etiladi).</span>
          </span>
        </label>
        <button onClick={() => void run()} disabled={busy || !file} className="btn-primary">
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />} {busy ? "AI o'qimoqda…" : "AI bilan ajratish"}
        </button>
        {busy && <p className="text-xs text-ink-500">Bu bir necha daqiqa olishi mumkin. Sahifani yopmang. {log[log.length - 1]}</p>}
        {error && <p className="rounded-2xl bg-red-500/15 px-4 py-3 text-sm font-medium text-red-700">{error}</p>}
        <ul className="list-disc space-y-1 pl-5 text-xs leading-relaxed text-ink-500">
          <li>Fayldagi rasm, grafik va xaritalar ko&apos;chirilmaydi: Writing Task 1 grafigi matnli tavsifga aylanadi, xarita/diagramma savollari tashlab ketiladi.</li>
          <li>Listening audiosi faylda bo&apos;lmaydi — import tugagach, shu sahifaning o&apos;zida yuklaysiz (har qismga alohida yoki bitta umumiy).</li>
          <li>Har bir qism bitta AI so&apos;rovi hisoblanadi (to&apos;liq mock — taxminan 10–12 ta) va kunlik AI limitingizdan ayriladi.</li>
        </ul>
      </div>

      {made && made.length > 0 && (
        <div className="card p-5 sm:p-6">
          <h2 className="text-3xl">Qo&apos;shilgan qismlar</h2>
          <ul className="mt-3 divide-y divide-ink-100">
            {made.map((m) => (
              <li key={m.id} className="flex flex-wrap items-start gap-3 py-2.5">
                {m.warn.length ? <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" /> : <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />}
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-bold">{m.title}</div>
                  <div className="text-xs text-ink-500">{KIND_LABEL[m.kind]}</div>
                  {m.warn.map((w) => (
                    <div key={w} className="text-xs text-amber-700">{w}</div>
                  ))}
                  {m.audio && <audio controls src={m.audio} className="mt-2 h-9 max-w-full" />}
                </div>
                {m.kind === "listening" && !busy && pickAudio((f) => void partAudio(m, f), m.audio ? "Audioni almashtirish" : "Audio yuklash", m.id)}
              </li>
            ))}
          </ul>
          {listeningParts.length > 0 && !busy && (
            <div className="mt-4 rounded-2xl bg-ink-100 p-4">
              <div className="text-sm font-bold">Hamma qismlar uchun bitta umumiy audio</div>
              <p className="mt-1 text-xs leading-relaxed text-ink-600">
                Audiongiz bitta faylda bo&apos;lsa (masalan, 30 daqiqalik to&apos;liq Listening), shu yerga yuklang. {mockRow ? "U to'liq mockka biriktiriladi." : "Shu qismlardan Listening mock yaratiladi va audio unga biriktiriladi."} Qismlarga alohida audio yuklash shart bo&apos;lmaydi.
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-3">
                {pickAudio((f) => void allAudio(f), commonAudio ? "Umumiy audioni almashtirish" : "Umumiy audio yuklash", "common")}
                {commonAudio && <audio controls src={commonAudio} className="h-9 max-w-full" />}
              </div>
            </div>
          )}
          {prog && <UploadProgress p={prog.p} name={prog.name} />}
          {upMsg && <p role="alert" className="mt-3 rounded-xl bg-red-500/10 px-3 py-2 text-sm font-semibold text-red-700">{upMsg}</p>}
          {!busy && <p className="mt-3 text-sm text-ink-600">&quot;Yopish&quot;ni bosing — testlar ro&apos;yxatda paydo bo&apos;ladi. Har birini qalam belgisi bilan ochib tekshiring.</p>}
        </div>
      )}
    </div>
  );
}
