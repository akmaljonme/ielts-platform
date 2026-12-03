"use client";
// Admin paneli: haftalik olimpiada, umumiy playlist va kurs bo'limlari.
import { useCallback, useEffect, useRef, useState } from "react";
import { Loader2, Trash2, Upload } from "lucide-react";
import { aiFetch, supabase } from "@/lib/account";
import { uploadAudio, type UploadProgress as Progress } from "@/lib/audio-upload";
import { SAT_COURSES } from "@/lib/courses";
import type { TestOption } from "@/lib/builtin-list";
import type { Olympiad } from "@/lib/olympiad";
import { UploadProgress } from "./UploadProgress";

type Exam = "ielts" | "sat";
const fmt = (iso: string) => new Date(iso).toLocaleString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
/** <input type="datetime-local"> qiymati (mahalliy vaqt) */
const local = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}T${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
/** Kelasi shanba, berilgan soat */
function nextSaturday(hour: number) {
  const d = new Date();
  d.setDate(d.getDate() + ((6 - d.getDay() + 7) % 7 || 7));
  d.setHours(hour, 0, 0, 0);
  return local(d);
}

// ---------------- Olimpiada ----------------

export function OlympiadAdmin({ exam }: { exam: Exam }) {
  const [rows, setRows] = useState<Olympiad[] | null>(null);
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [tests, setTests] = useState<TestOption[]>([]);
  const [pick, setPick] = useState("");
  const [title, setTitle] = useState("");
  const [starts, setStarts] = useState(() => nextSaturday(10));
  const [ends, setEnds] = useState(() => nextSaturday(22));
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const load = useCallback(async () => {
    const db = supabase();
    const { data } = await db.from("olympiads").select("*").eq("exam", exam).order("starts_at", { ascending: false });
    const list = (data as Olympiad[]) ?? [];
    setRows(list);
    // Qatnashchilar soni: reyting funksiyasi har bir qatorda umumiy sonni qaytaradi
    const pairs = await Promise.all(list.slice(0, 12).map(async (o) => {
      const { data: b } = await db.rpc("olympiad_board", { p_id: o.id });
      return [o.id, (b as { participants: number }[] | null)?.[0]?.participants ?? 0] as const;
    }));
    setCounts(Object.fromEntries(pairs));
  }, [exam]);

  useEffect(() => {
    let on = true;
    void Promise.resolve().then(() => { if (on) void load(); });
    // Tanlash uchun testlar: tayyor to'liq mocklar + ustoz qo'shgan mocklar
    void Promise.all([
      aiFetch("/api/admin/builtin", { exam }).then((r) => (r.ok ? r.json() : { tests: [] })).catch(() => ({ tests: [] })),
      supabase().from("custom_tests").select("id,title").eq("exam", exam).in("kind", exam === "sat" ? ["sat-mock"] : ["mock"]).eq("published", true).order("created_at", { ascending: false }),
    ]).then(([b, c]) => {
      if (!on) return;
      const builtIn = ((b as { tests?: TestOption[] }).tests ?? []).filter((t) => /mock/i.test(t.group));
      const custom = ((c.data as { id: string; title: string }[]) ?? []).map((r) => ({ group: "Ustoz qo'shgan mock", label: r.title, href: `/custom?id=${r.id}`, ref: `custom:${r.id}` }));
      setTests([...custom, ...builtIn]);
    });
    return () => {
      on = false;
    };
  }, [exam, load]);

  async function create(e: React.FormEvent) {
    e.preventDefault();
    const t = tests.find((x) => x.ref === pick);
    if (!t) return setMsg("Testni tanlang.");
    const s = new Date(starts), en = new Date(ends);
    if (!(en.getTime() > s.getTime())) return setMsg("Tugash vaqti boshlanish vaqtidan keyin bo'lishi kerak.");
    setBusy(true);
    setMsg(null);
    const { error } = await supabase().from("olympiads").insert({ exam, title: (title.trim() || `Saturday Olympiad — ${s.toLocaleDateString("en-GB", { day: "numeric", month: "long" })}`).slice(0, 140), ref_id: t.ref, href: t.href, test_title: t.label.slice(0, 160), starts_at: s.toISOString(), ends_at: en.toISOString() });
    setBusy(false);
    if (error) return setMsg("Saqlab bo'lmadi. Qayta urinib ko'ring.");
    setTitle("");
    setMsg("Olimpiada e'lon qilindi. O'quvchilar uni bosh sahifada va Weekly Olympiad bo'limida ko'radi.");
    await load();
  }
  async function remove(o: Olympiad) {
    if (!window.confirm(`"${o.title}" o'chirilsinmi? Reyting ham ko'rinmay qoladi (o'quvchilarning natijalari saqlanadi).`)) return;
    const { error } = await supabase().from("olympiads").delete().eq("id", o.id);
    if (error) return setMsg("O'chirib bo'lmadi.");
    await load();
  }

  const groups = [...new Set(tests.map((t) => t.group))];
  return (
    <div className="grid gap-4 lg:grid-cols-[380px_minmax(0,1fr)]">
      <form onSubmit={create} className="card space-y-3 p-5">
        <h2 className="text-2xl">Yangi olimpiada</h2>
        <p className="text-sm text-ink-600">Bitta to&apos;liq mockni tanlang va vaqt oralig&apos;ini belgilang. O&apos;quvchi testni shu oraliqda, imtihon rejimida boshlashi kerak; reytingga faqat birinchi urinishi kiradi.</p>
        <label className="block text-sm font-bold">Test
          <select required value={pick} onChange={(e) => setPick(e.target.value)} className="input mt-1">
            <option value="">— tanlang —</option>
            {groups.map((g) => <optgroup key={g} label={g}>{tests.filter((t) => t.group === g).map((t) => <option key={t.ref} value={t.ref}>{t.label}</option>)}</optgroup>)}
          </select>
        </label>
        <label className="block text-sm font-bold">Nomi (ixtiyoriy)
          <input value={title} onChange={(e) => setTitle(e.target.value.slice(0, 140))} placeholder="Bo'sh qolsa: Saturday Olympiad — sana" className="input mt-1" />
        </label>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block text-sm font-bold">Boshlanishi
            <input required type="datetime-local" value={starts} onChange={(e) => setStarts(e.target.value)} className="input mt-1" />
          </label>
          <label className="block text-sm font-bold">Tugashi
            <input required type="datetime-local" value={ends} onChange={(e) => setEnds(e.target.value)} className="input mt-1" />
          </label>
        </div>
        <button disabled={busy} className="btn-primary w-full">{busy && <Loader2 className="h-4 w-4 animate-spin" />} E&apos;lon qilish</button>
        {msg && <p role="status" className="text-sm font-medium text-ink-700">{msg}</p>}
        {!tests.length && <p className="text-[13px] text-ink-600">Tanlash uchun e&apos;lon qilingan to&apos;liq mock kerak.</p>}
      </form>

      <div className="card p-5">
        <h2 className="text-2xl">Olimpiadalar</h2>
        {rows === null ? (
          <div className="grid h-32 place-items-center"><Loader2 className="h-5 w-5 animate-spin text-ink-500" /></div>
        ) : !rows.length ? (
          <p className="mt-2 text-sm text-ink-600">Hali olimpiada yaratilmagan.</p>
        ) : (
          <ul className="mt-3 space-y-2">
            {rows.map((o) => (
              <li key={o.id} className="flex items-center gap-3 rounded-xl bg-ink-100 px-4 py-3">
                <div className="min-w-0 flex-1">
                  <div className="truncate font-bold">{o.title}</div>
                  <div className="truncate text-[13px] text-ink-600">{o.test_title} · {fmt(o.starts_at)} — {fmt(o.ends_at)}</div>
                </div>
                <span className="shrink-0 text-sm font-semibold text-ink-600">{counts[o.id] ?? 0} qatnashchi</span>
                <button onClick={() => void remove(o)} title="O'chirish" aria-label={`${o.title} — o'chirish`} className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-ink-500 hover:bg-white hover:text-red-700"><Trash2 className="h-4 w-4" /></button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

// ---------------- Playlist ----------------

interface TrackRow { id: string; title: string; artist: string; url: string }

export function PlaylistAdmin({ exam }: { exam: Exam }) {
  const [rows, setRows] = useState<TrackRow[] | null>(null);
  const [title, setTitle] = useState("");
  const [artist, setArtist] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [progress, setProgress] = useState<Progress | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const input = useRef<HTMLInputElement>(null);

  const load = useCallback(async () => {
    const { data } = await supabase().from("playlist_tracks").select("id,title,artist,url").eq("exam", exam).order("sort").order("created_at");
    setRows((data as TrackRow[]) ?? []);
  }, [exam]);
  useEffect(() => {
    let on = true;
    void Promise.resolve().then(() => { if (on) void load(); });
    return () => {
      on = false;
    };
  }, [load]);

  function choose(f: File | null) {
    setFile(f);
    if (!f || title.trim()) return;
    const base = f.name.replace(/\.[a-z0-9]{2,5}$/i, "").replace(/_/g, " ").trim();
    const m = base.match(/^(.{1,80}?)\s+[-–—]\s+(.{1,120})$/);
    setTitle((m ? m[2] : base).slice(0, 140));
    if (m && !artist.trim()) setArtist(m[1].slice(0, 140));
  }
  async function add(e: React.FormEvent) {
    e.preventDefault();
    if (!file || !title.trim()) return setMsg("Audio fayl va qo'shiq nomini kiriting.");
    setMsg(null);
    setProgress({ phase: "upload", pct: 0, loaded: 0, total: file.size });
    const res = await uploadAudio(exam, file, setProgress);
    setProgress(null);
    if ("error" in res) return setMsg(res.error);
    const { error } = await supabase().from("playlist_tracks").insert({ exam, title: title.trim().slice(0, 140), artist: artist.trim().slice(0, 140), url: res.url, sort: rows?.length ?? 0 });
    if (error) return setMsg("Fayl yuklandi, lekin ro'yxatga qo'shib bo'lmadi. Qayta urinib ko'ring.");
    setTitle("");
    setArtist("");
    setFile(null);
    if (input.current) input.current.value = "";
    setMsg("Qo'shiq playlistga qo'shildi.");
    await load();
  }
  async function remove(t: TrackRow) {
    if (!window.confirm(`"${t.title}" playlistdan o'chirilsinmi?`)) return;
    const { error } = await supabase().from("playlist_tracks").delete().eq("id", t.id);
    if (error) return setMsg("O'chirib bo'lmadi.");
    // Faylning o'zi ham saqlash joyidan olib tashlanadi
    const path = t.url.split("/object/public/media/")[1];
    if (path) await supabase().storage.from("media").remove([decodeURIComponent(path)]);
    await load();
  }

  return (
    <div className="grid gap-4 lg:grid-cols-[380px_minmax(0,1fr)]">
      <form onSubmit={add} className="card space-y-3 p-5">
        <h2 className="text-2xl">Qo&apos;shiq qo&apos;shish</h2>
        <p className="text-sm text-ink-600">Bu qo&apos;shiqlar hamma o&apos;quvchining My Playlist bo&apos;limida chiqadi. Faqat tarqatish huquqi sizda bo&apos;lgan yoki bepul litsenziyali musiqani yuklang.</p>
        <label className="block text-sm font-bold">Audio fayl (MP3)
          <input ref={input} required type="file" accept="audio/*,.mp3,.m4a,.aac,.ogg,.wav" onChange={(e) => choose(e.target.files?.[0] ?? null)} className="input mt-1" />
        </label>
        <label className="block text-sm font-bold">Nomi
          <input required value={title} onChange={(e) => setTitle(e.target.value.slice(0, 140))} className="input mt-1" />
        </label>
        <label className="block text-sm font-bold">Ijrochi (ixtiyoriy)
          <input value={artist} onChange={(e) => setArtist(e.target.value.slice(0, 140))} className="input mt-1" />
        </label>
        {progress ? <UploadProgress p={progress} name={file?.name} /> : <button className="btn-primary w-full"><Upload className="h-4 w-4" /> Yuklash</button>}
        {msg && <p role="status" className="text-sm font-medium text-ink-700">{msg}</p>}
      </form>
      <div className="card p-5">
        <h2 className="text-2xl">Playlist</h2>
        {rows === null ? (
          <div className="grid h-32 place-items-center"><Loader2 className="h-5 w-5 animate-spin text-ink-500" /></div>
        ) : !rows.length ? (
          <p className="mt-2 text-sm text-ink-600">Hali qo&apos;shiq yuklanmagan.</p>
        ) : (
          <ul className="mt-3 space-y-2">
            {rows.map((t) => (
              <li key={t.id} className="flex flex-wrap items-center gap-3 rounded-xl bg-ink-100 px-4 py-3">
                <div className="min-w-0 flex-1">
                  <div className="truncate font-bold">{t.title}</div>
                  {t.artist && <div className="truncate text-[13px] text-ink-600">{t.artist}</div>}
                </div>
                <audio controls preload="none" src={t.url} className="h-9 w-56 max-w-full" />
                <button onClick={() => void remove(t)} title="O'chirish" aria-label={`${t.title} — o'chirish`} className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-ink-500 hover:bg-white hover:text-red-700"><Trash2 className="h-4 w-4" /></button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

// ---------------- Kurslar ----------------

const KIND: Record<string, string> = { "sat-rw": "Reading & Writing", "sat-math": "Math", "sat-mock": "To'liq mock" };

export function CoursesAdmin() {
  const [rows, setRows] = useState<{ id: string; title: string; kind: string; course: string | null; published: boolean }[] | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);

  const load = useCallback(async () => {
    const { data } = await supabase().from("custom_tests").select("id,title,kind,course,published").eq("exam", "sat").in("kind", ["sat-rw", "sat-math", "sat-mock"]).order("created_at", { ascending: true });
    setRows((data as { id: string; title: string; kind: string; course: string | null; published: boolean }[]) ?? []);
  }, []);
  useEffect(() => {
    let on = true;
    void Promise.resolve().then(() => { if (on) void load(); });
    return () => {
      on = false;
    };
  }, [load]);

  async function assign(id: string, course: string) {
    setBusy(id);
    setMsg(null);
    const { error } = await supabase().from("custom_tests").update({ course: course || null }).eq("id", id);
    setBusy(null);
    if (error) return setMsg("Saqlab bo'lmadi. Qayta urinib ko'ring.");
    setRows((p) => p?.map((r) => (r.id === id ? { ...r, course: course || null } : r)) ?? p);
  }

  return (
    <div className="card p-5 sm:p-6">
      <h2 className="text-3xl">Kurslar</h2>
      <p className="mt-2 max-w-2xl text-sm text-ink-600">
        O&apos;quvchilar menyusidagi kurs bo&apos;limlari: {SAT_COURSES.map((c) => c.title).join(", ")}. Har bir testni kerakli kursga biriktiring — u o&apos;sha bo&apos;limda, qo&apos;shilgan tartibda ko&apos;rinadi. Yangi testni &quot;Mening testlarim&quot; bo&apos;limida yaratasiz.
      </p>
      {msg && <p role="status" className="mt-3 text-sm font-medium text-red-700">{msg}</p>}
      {rows === null ? (
        <div className="grid h-32 place-items-center"><Loader2 className="h-5 w-5 animate-spin text-ink-500" /></div>
      ) : !rows.length ? (
        <p className="mt-4 text-sm text-ink-600">Hali SAT testi qo&apos;shilmagan. Avval &quot;Mening testlarim&quot; bo&apos;limida test yarating.</p>
      ) : (
        <ul className="mt-4 space-y-2">
          {rows.map((r) => (
            <li key={r.id} className="flex flex-wrap items-center gap-3 rounded-xl bg-ink-100 px-4 py-3">
              <div className="min-w-0 flex-1">
                <div className="truncate font-bold">{r.title}</div>
                <div className="text-[13px] text-ink-600">{KIND[r.kind] ?? r.kind}{!r.published && " · yashirilgan (o'quvchilar ko'rmaydi)"}</div>
              </div>
              {busy === r.id && <Loader2 className="h-4 w-4 animate-spin text-ink-500" />}
              <select value={r.course ?? ""} onChange={(e) => void assign(r.id, e.target.value)} aria-label={`${r.title} — kurs`} className="input w-auto py-2 text-sm">
                <option value="">Kursga kirmaydi</option>
                {SAT_COURSES.map((c) => <option key={c.slug} value={c.slug}>{c.title}</option>)}
              </select>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

// ---------------- Shadowing videolari ----------------

import type { ClipRow } from "@/lib/shadowing";
import { toEmbed, isVideoFile } from "@/lib/utils";

export function ShadowingAdmin() {
  const [rows, setRows] = useState<ClipRow[] | null>(null);
  const [f, setF] = useState({ title: "", speaker: "", accent: "american" as ClipRow["accent"], level: "o'rta" as ClipRow["level"], video_url: "", script: "", focus: "" });
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const set = <K extends keyof typeof f>(k: K, v: (typeof f)[K]) => setF((p) => ({ ...p, [k]: v }));

  const load = useCallback(async () => {
    const { data } = await supabase().from("shadowing_clips").select("*").order("created_at", { ascending: false });
    setRows((data as ClipRow[]) ?? []);
  }, []);
  useEffect(() => {
    let on = true;
    void Promise.resolve().then(() => { if (on) void load(); });
    return () => {
      on = false;
    };
  }, [load]);

  const url = f.video_url.trim();
  const validUrl = /^https:\/\/\S+$/.test(url) && (isVideoFile(url) || /youtu\.be\/|youtube\.com\/|vimeo\.com\//.test(url));
  const sentences = f.script.split(/\n+/).filter((x) => x.trim()).length;

  async function add(e: React.FormEvent) {
    e.preventDefault();
    if (!validUrl) return setMsg("Video havolasi YouTube, Vimeo yoki .mp4 fayl bo'lishi kerak (https:// bilan).");
    if (sentences < 2) return setMsg("Matnni kiriting: har bir gap alohida qatorda (kamida 2 ta).");
    setBusy(true);
    setMsg(null);
    const { error } = await supabase().from("shadowing_clips").insert({ title: f.title.trim().slice(0, 140), speaker: f.speaker.trim().slice(0, 100), accent: f.accent, level: f.level, video_url: url, script: f.script.trim().slice(0, 12000), focus: f.focus.trim().slice(0, 3000) });
    setBusy(false);
    if (error) return setMsg("Saqlab bo'lmadi. Qayta urinib ko'ring.");
    setF({ title: "", speaker: "", accent: f.accent, level: f.level, video_url: "", script: "", focus: "" });
    setMsg("Video qo'shildi. O'quvchilar uni Shadowing bo'limida ko'radi.");
    await load();
  }
  async function toggle(r: ClipRow) {
    await supabase().from("shadowing_clips").update({ published: !r.published }).eq("id", r.id);
    await load();
  }
  async function remove(r: ClipRow) {
    if (!window.confirm(`"${r.title}" o'chirilsinmi?`)) return;
    await supabase().from("shadowing_clips").delete().eq("id", r.id);
    await load();
  }

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,460px)_minmax(0,1fr)]">
      <form onSubmit={add} className="card space-y-3 p-5">
        <h2 className="text-2xl">Shadowing videosi qo&apos;shish</h2>
        <p className="text-sm text-ink-600">Native speaker gapirgan qisqa video (1–3 daqiqa) va uning aynan matni. O&apos;quvchi videoni ko&apos;rib, har bir gapni takrorlaydi va o&apos;z ovozini yozib solishtiradi. YouTube videosi saytga joylashtirilmaydi — o&apos;z pleyerida ochiladi.</p>
        <label className="block text-sm font-bold">Video havolasi (YouTube, Vimeo yoki .mp4)
          <input required value={f.video_url} onChange={(e) => set("video_url", e.target.value)} placeholder="https://www.youtube.com/watch?v=..." className="input mt-1" />
        </label>
        {validUrl && (
          <div className="aspect-video overflow-hidden rounded-xl bg-black">
            {isVideoFile(url) ? <video src={url} controls className="h-full w-full" /> : <iframe src={toEmbed(url)} className="h-full w-full" allowFullScreen title="Ko'rib chiqish" />}
          </div>
        )}
        <label className="block text-sm font-bold">Nomi
          <input required value={f.title} onChange={(e) => set("title", e.target.value.slice(0, 140))} placeholder="Masalan: My morning routine" className="input mt-1" />
        </label>
        <div className="grid gap-3 sm:grid-cols-3">
          <label className="block text-sm font-bold">Kim gapiradi
            <input value={f.speaker} onChange={(e) => set("speaker", e.target.value.slice(0, 100))} placeholder="Ixtiyoriy" className="input mt-1" />
          </label>
          <label className="block text-sm font-bold">Aksent
            <select value={f.accent} onChange={(e) => set("accent", e.target.value as ClipRow["accent"])} className="input mt-1"><option value="american">American</option><option value="british">British</option></select>
          </label>
          <label className="block text-sm font-bold">Daraja
            <select value={f.level} onChange={(e) => set("level", e.target.value as ClipRow["level"])} className="input mt-1"><option value="boshlang'ich">Boshlang&apos;ich</option><option value="o'rta">O&apos;rta</option><option value="yuqori">Yuqori</option></select>
          </label>
        </div>
        <label className="block text-sm font-bold">Matn — har bir gap alohida qatorda {sentences > 0 && <span className="font-normal text-ink-500">({sentences} gap)</span>}
          <textarea required value={f.script} onChange={(e) => set("script", e.target.value)} rows={8} placeholder={"I usually wake up at six.\nThe first thing I do is drink a glass of water."} className="input mt-1 resize-y font-mono text-[13px]" />
        </label>
        <label className="block text-sm font-bold">Talaffuzga e&apos;tibor (ixtiyoriy, har biri alohida qatorda)
          <textarea value={f.focus} onChange={(e) => set("focus", e.target.value)} rows={3} placeholder={"“usually” — /ˈjuːʒuəli/, uch bo'g'in\n“wake up at” — so'zlar qo'shilib o'qiladi"} className="input mt-1 resize-y text-sm" />
        </label>
        <button disabled={busy} className="btn-primary w-full">{busy && <Loader2 className="h-4 w-4 animate-spin" />} Qo&apos;shish</button>
        {msg && <p role="status" className="text-sm font-medium text-ink-700">{msg}</p>}
      </form>

      <div className="card p-5">
        <h2 className="text-2xl">Videolar</h2>
        {rows === null ? (
          <div className="grid h-32 place-items-center"><Loader2 className="h-5 w-5 animate-spin text-ink-500" /></div>
        ) : !rows.length ? (
          <p className="mt-2 text-sm text-ink-600">Hali video qo&apos;shilmagan.</p>
        ) : (
          <ul className="mt-3 space-y-2">
            {rows.map((r) => (
              <li key={r.id} className="flex flex-wrap items-center gap-3 rounded-xl bg-ink-100 px-4 py-3">
                <div className="min-w-0 flex-1">
                  <div className="truncate font-bold">{r.title}</div>
                  <div className="truncate text-[13px] text-ink-600">{r.accent === "american" ? "American" : "British"} · {r.level} · {r.script.split(/\n+/).filter((x) => x.trim()).length} gap{!r.published && " · yashirilgan"}</div>
                </div>
                <a href={`/speaking/video?id=${r.id}`} target="_blank" rel="noreferrer" className="btn-ghost btn-sm">Ochish</a>
                <button onClick={() => void toggle(r)} className="btn-ghost btn-sm">{r.published ? "Yashirish" : "Ko'rsatish"}</button>
                <button onClick={() => void remove(r)} title="O'chirish" aria-label={`${r.title} — o'chirish`} className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-ink-500 hover:bg-white hover:text-red-700"><Trash2 className="h-4 w-4" /></button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
