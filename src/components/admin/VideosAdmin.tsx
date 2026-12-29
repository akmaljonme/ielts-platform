"use client";
import { useCallback, useEffect, useState } from "react";
import { Eye, EyeOff, Pencil, Loader2, Lock, PlayCircle, Trash2, Unlock, Upload } from "lucide-react";
import { supabase } from "@/lib/account";
import { cn } from "@/lib/utils";
import { SECTION_LABEL, SECTIONS, TOPICS, topicLabel, youtubeThumb, type VideoExam, type VideoRow, type VideoSection } from "@/lib/videos";
import { VideoPlayer } from "../VideoPlayer";

const MAX_MB = 50;

/** Video fayldan muqova uchun bitta kadr oladi (1-soniyadan). Olib bo'lmasa null. */
function grabFrame(file: File): Promise<Blob | null> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const v = document.createElement("video");
    const done = (b: Blob | null) => {
      URL.revokeObjectURL(url);
      resolve(b);
    };
    const timer = setTimeout(() => done(null), 8000);
    v.muted = true;
    v.preload = "auto";
    v.src = url;
    v.onloadeddata = () => {
      v.currentTime = Math.min(1, (v.duration || 2) / 2);
    };
    v.onseeked = () => {
      clearTimeout(timer);
      const c = document.createElement("canvas");
      c.width = 640;
      c.height = Math.round((640 * v.videoHeight) / Math.max(v.videoWidth, 1)) || 360;
      c.getContext("2d")?.drawImage(v, 0, 0, c.width, c.height);
      c.toBlob((b) => done(b), "image/jpeg", 0.8);
    };
    v.onerror = () => {
      clearTimeout(timer);
      done(null);
    };
  });
}

/** Video darslarni boshqarish: admin va o'qituvchi yuklaydi, bo'lim va nomini yozadi. */
export function VideosAdmin({ exam }: { exam: VideoExam }) {
  const sections = SECTIONS[exam];
  const [rows, setRows] = useState<VideoRow[] | null>(null);
  const [kind, setKind] = useState<"file" | "link">("file");
  const [section, setSection] = useState<VideoSection>(sections[0]);
  const [topic, setTopic] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [url, setUrl] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [free, setFree] = useState(false);
  const [notes, setNotes] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [editing, setEditing] = useState<string | null>(null);
  const [play, setPlay] = useState<VideoRow | null>(null);

  const fetchRows = useCallback(
    () => supabase().from("videos").select("*").eq("exam", exam).order("section").order("position").order("created_at"),
    [exam],
  );
  useEffect(() => {
    let on = true;
    void fetchRows().then(({ data }) => on && setRows((data as VideoRow[]) ?? []));
    return () => {
      on = false;
    };
  }, [fetchRows]);
  const reload = async () => setRows(((await fetchRows()).data as VideoRow[]) ?? []);

  async function add(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    if (!title.trim()) return setMsg("Video nomini yozing.");
    if (kind === "file") {
      if (!file) return setMsg("Video faylni tanlang.");
      if (file.size > MAX_MB * 1024 * 1024) return setMsg(`Fayl ${MAX_MB} MB dan katta. Kattaroq videoni YouTube'ga yuklab, havolasini qo'ying.`);
    } else if (!/^https?:\/\//i.test(url.trim())) return setMsg("Havola https:// bilan boshlansin.");

    setBusy(true);
    let path: string | null = null;
    if (kind === "file" && file) {
      const ext = (file.name.split(".").pop() || "mp4").toLowerCase().replace(/[^a-z0-9]/g, "");
      path = `${exam}/${crypto.randomUUID()}.${ext}`;
      const { error } = await supabase().storage.from("videos").upload(path, file, { contentType: file.type });
      if (error) {
        setBusy(false);
        return setMsg(`Video yuklanmadi. MP4, WebM yoki MOV, ${MAX_MB} MB gacha bo'lsin.`);
      }
    }
    // Pro darsda YouTube muqovasi saqlanmaydi: uning manzilida video ID turadi va Pro'siz ochib ko'rish mumkin bo'lardi
    let thumb: string | null = kind === "link" && free ? youtubeThumb(url) : null;
    if (kind === "file" && file) {
      const frame = await grabFrame(file);
      if (frame) {
        const tp = `${exam}/thumb-${crypto.randomUUID()}.jpg`;
        const up = await supabase().storage.from("materials").upload(tp, frame, { contentType: "image/jpeg" });
        if (!up.error) thumb = supabase().storage.from("materials").getPublicUrl(tp).data.publicUrl;
      }
    }
    const position = (rows ?? []).filter((r) => r.section === section).reduce((m, r) => Math.max(m, r.position), 0) + 1;
    const { data, error } = await supabase()
      .from("videos")
      .insert({ exam, section, topic: topic || null, title: title.trim(), description: description.trim() || null, position, is_free: free, kind, thumb })
      .select("id")
      .single();
    const failed = error || !data || (await supabase().from("video_sources").insert({ video_id: data.id, url: path ? null : url.trim(), path, notes: notes.trim() || null })).error;
    if (failed) {
      if (data) await supabase().from("videos").delete().eq("id", data.id);
      if (path) await supabase().storage.from("videos").remove([path]);
      setBusy(false);
      return setMsg("Saqlab bo'lmadi. Qayta urinib ko'ring.");
    }
    setBusy(false);
    setTitle("");
    setDescription("");
    setUrl("");
    setNotes("");
    setFile(null);
    setMsg("Video dars qo'shildi. O'quvchilar \"Video darslar\" bo'limida ko'radi.");
    await reload();
  }

  async function patch(v: VideoRow, change: Partial<VideoRow>) {
    // Dars Pro'ga o'tkazilsa, YouTube muqovasi olib tashlanadi (video ID oshkor bo'lmasin)
    const safe = change.is_free === false && v.thumb?.includes("ytimg.com") ? { ...change, thumb: null } : change;
    const { error } = await supabase().from("videos").update(safe).eq("id", v.id);
    if (error) setMsg("O'zgarish saqlanmadi. Qayta urinib ko'ring.");
    await reload();
  }
  async function remove(v: VideoRow) {
    if (!confirm(`"${v.title}" o'chirilsinmi? Buni qaytarib bo'lmaydi.`)) return;
    const { data } = await supabase().from("video_sources").select("path").eq("video_id", v.id).maybeSingle();
    // Avval yozuv o'chiriladi; u o'chmasa fayl ham qoladi (aks holda dars ro'yxatda turib, videosi yo'qolardi)
    const { error } = await supabase().from("videos").delete().eq("id", v.id);
    if (error) return setMsg("Darsni o'chirib bo'lmadi. Qayta urinib ko'ring.");
    if (data?.path) await supabase().storage.from("videos").remove([data.path as string]);
    await reload();
  }
  /** Bo'lim ichida tartibni almashtirish */
  async function move(v: VideoRow, dir: -1 | 1) {
    const list = (rows ?? []).filter((r) => r.section === v.section);
    const other = list[list.indexOf(v) + dir];
    if (!other) return;
    await supabase().from("videos").update({ position: other.position }).eq("id", v.id);
    await supabase().from("videos").update({ position: v.position === other.position ? v.position + dir : v.position }).eq("id", other.id);
    await reload();
  }

  return (
    <div className="grid gap-4 lg:grid-cols-5">
      <form onSubmit={add} className="card space-y-3 p-5 sm:p-6 lg:col-span-2">
        <h2 className="text-3xl">Video dars qo&apos;shish</h2>
        <p className="text-xs leading-relaxed text-ink-600">Videoni yuklang, qaysi bo&apos;lim uchun ekanini tanlang va nomini yozing.</p>
        <div className="flex rounded-full bg-ink-100 p-1 text-xs font-bold">
          {(["file", "link"] as const).map((k) => (
            <button key={k} type="button" onClick={() => { setKind(k); setMsg(null); }} className={cn("flex-1 rounded-full px-3 py-2", kind === k ? "bg-ink-900 text-white" : "text-ink-600")}>
              {k === "file" ? "Fayl yuklash" : "Havola (YouTube)"}
            </button>
          ))}
        </div>
        {kind === "file" ? (
          <div>
            <label className="btn-secondary btn-sm cursor-pointer">
              <Upload className="h-3.5 w-3.5" /> {file ? "Boshqa fayl" : "Video tanlash"}
              <input
                type="file"
                accept="video/mp4,video/webm,video/quicktime"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0] ?? null;
                  setFile(f);
                  if (f && !title) setTitle(f.name.replace(/\.[^.]+$/, ""));
                  e.target.value = "";
                }}
              />
            </label>
            <div className="mt-1.5 text-xs text-ink-500">{file ? `${file.name} · ${(file.size / 1048576).toFixed(1)} MB` : `MP4, WebM yoki MOV, ${MAX_MB} MB gacha. Kattaroq bo'lsa — havola orqali.`}</div>
          </div>
        ) : (
          <input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://youtube.com/watch?v=..." className="input" />
        )}
        <div className="grid grid-cols-2 gap-2">
          <label className="text-xs font-bold text-ink-600">
            Bo&apos;lim
            <select value={section} onChange={(e) => { setSection(e.target.value as VideoSection); setTopic(""); }} className="input mt-1">
              {sections.map((s) => <option key={s} value={s}>{SECTION_LABEL[s]}</option>)}
            </select>
          </label>
          <label className="text-xs font-bold text-ink-600">
            Savol turi
            <select value={topic} onChange={(e) => setTopic(e.target.value)} className="input mt-1">
              <option value="">Umumiy</option>
              {Object.entries(TOPICS[section]).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
            </select>
          </label>
        </div>
        <p className="text-xs leading-relaxed text-ink-500">Savol turi tanlansa, shu turda ko&apos;p xato qilgan o&apos;quvchiga aynan shu video tavsiya qilinadi.</p>
        <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Video nomi" className="input" maxLength={140} />
        <textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Qisqa izoh (ixtiyoriy)" rows={2} className="input" maxLength={400} />
        <textarea value={notes} onChange={(e) => setNotes(e.target.value.slice(0, 6000))} placeholder="Dars konspekti (ixtiyoriy): asosiy qoidalar va misollar" rows={4} className="input text-sm leading-relaxed" />
        <p className="text-xs leading-relaxed text-ink-500">
          {kind === "link" ? "YouTube havolasida AI ustoz videoning o'zini ko'rib tushuntiradi. Konspekt yozsangiz, o'quvchi aynan shuni ko'radi." : "AI yuklangan faylni ko'ra olmaydi. Konspekt yozsangiz, AI ustoz o'quvchiga shu asosda tushuntiradi; yozmasangiz, faqat dars nomi va savol turiga tayanadi."}
        </p>
        <label className="flex items-center gap-2 text-sm font-semibold">
          <input type="checkbox" checked={free} onChange={(e) => setFree(e.target.checked)} className="h-4 w-4" /> Tekin (hamma ko&apos;ra oladi)
        </label>
        <button disabled={busy} className="btn-primary w-full">
          {busy ? <><Loader2 className="h-4 w-4 animate-spin" /> Yuklanmoqda…</> : "Qo'shish"}
        </button>
        {msg && <p className="text-sm font-medium text-ink-700">{msg}</p>}
      </form>

      <div className="card p-5 sm:p-6 lg:col-span-3">
        <h2 className="text-3xl">Video darslar</h2>
        {!rows ? (
          <div className="mt-6 grid h-24 place-items-center"><Loader2 className="h-5 w-5 animate-spin text-ink-500" /></div>
        ) : rows.length === 0 ? (
          <p className="mt-4 text-sm text-ink-600">Hali video dars yo&apos;q. Chapdagi forma orqali birinchisini qo&apos;shing.</p>
        ) : (
          sections.map((s) => {
            const list = rows.filter((r) => r.section === s);
            if (!list.length) return null;
            return (
              <div key={s} className="mt-5">
                <div className="eyebrow text-ink-500">{SECTION_LABEL[s]} · {list.length}</div>
                <ul className="mt-2 divide-y divide-ink-100">
                  {list.map((v, i) => (
                    editing === v.id ? (
                      <li key={v.id} className="py-3">
                        <EditVideo video={v} close={() => setEditing(null)} reload={reload} />
                      </li>
                    ) : <li key={v.id} className={cn("flex flex-wrap items-center gap-2 py-2.5", !v.published && "opacity-50")}>
                      <span className="num w-6 shrink-0 text-sm text-ink-500">{i + 1}</span>
                      <button onClick={() => setPlay(v)} title="Ko'rish" className="shrink-0 text-ink-600 hover:text-ink-900"><PlayCircle className="h-5 w-5" /></button>
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-sm font-bold">{v.title}</div>
                        <div className="text-xs text-ink-500">
                          {v.is_free ? "Tekin" : "Pro"} · {v.kind === "file" ? "Fayl" : "Havola"}{v.topic ? ` · ${topicLabel(v.section, v.topic)}` : ""}{!v.published ? " · yashirilgan" : ""}
                        </div>
                      </div>
                      <div className="flex w-full items-center justify-end xl:w-auto">
                        <button title="Darsni tahrirlash" onClick={() => setEditing(v.id)} className="btn-ghost btn-sm px-2"><Pencil className="h-4 w-4" /></button>
                        <button onClick={() => void move(v, -1)} disabled={i === 0} title="Yuqoriga" className="btn-ghost btn-sm px-2 disabled:opacity-30">↑</button>
                        <button onClick={() => void move(v, 1)} disabled={i === list.length - 1} title="Pastga" className="btn-ghost btn-sm px-2 disabled:opacity-30">↓</button>
                        <button onClick={() => void patch(v, { is_free: !v.is_free })} title={v.is_free ? "Pro qilish" : "Tekin qilish"} className="btn-ghost btn-sm px-2">
                          {v.is_free ? <Unlock className="h-4 w-4" /> : <Lock className="h-4 w-4" />}
                        </button>
                        <button onClick={() => void patch(v, { published: !v.published })} title={v.published ? "Yashirish" : "Ko'rsatish"} className="btn-ghost btn-sm px-2">
                          {v.published ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                        </button>
                        <button onClick={() => void remove(v)} title="O'chirish" className="btn-ghost btn-sm px-2 text-red-600"><Trash2 className="h-4 w-4" /></button>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })
        )}
      </div>
      {play && <VideoPlayer video={play} onClose={() => setPlay(null)} />}
    </div>
  );
}

function EditVideo({ video, close, reload }: { video: VideoRow; close: () => void; reload: () => Promise<void> }) {
  const [title, setTitle] = useState(video.title);
  const [description, setDescription] = useState(video.description ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (busy || !title.trim()) return;
    setBusy(true);
    setError(false);
    const { error } = await supabase().from("videos")
      .update({ title: title.trim(), description: description.trim() || null })
      .eq("id", video.id).eq("exam", "ielts").select("id").single();
    if (error) {
      setError(true);
      setBusy(false);
      return;
    }
    await reload();
    close();
  }

  return (
    <form className="space-y-3" onSubmit={save}>
      <label className="block text-sm font-bold">Video nomi
        <input autoFocus className="input" required maxLength={140} value={title} onChange={(e) => setTitle(e.target.value)} />
      </label>
      <label className="block text-sm font-bold">Qisqa izoh
        <textarea className="input" rows={2} maxLength={400} value={description} onChange={(e) => setDescription(e.target.value)} />
      </label>
      {error && <p role="alert">Dars saqlanmadi. Ruxsatni tekshirib, qayta urining.</p>}
      <div className="flex flex-wrap gap-2">
        <button type="submit" disabled={busy || !title.trim()} className="btn-primary btn-sm">Saqlash</button>
        <button type="button" disabled={busy} onClick={close} className="btn-secondary btn-sm">Bekor qilish</button>
      </div>
    </form>
  );
}
