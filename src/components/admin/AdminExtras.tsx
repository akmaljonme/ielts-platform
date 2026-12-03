"use client";
import type { Copy } from "@/lib/decompile";
import type { TestOption } from "@/lib/builtin-list";
import type { MockForm, SatMockForm } from "@/lib/custom";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Download, ExternalLink, Pencil, Eye, EyeOff, FileText, Link2, Loader2, Plus, Trash2, Upload, UserMinus, Users, Video } from "lucide-react";
import { aiFetch, supabase } from "@/lib/account";
import { cn, fmtDate } from "@/lib/utils";

type Exam = "ielts" | "sat";
const LABEL = { ielts: "IELTS", sat: "SAT" } as const;

/** Jadvalni Excel'da ochiladigan CSV fayl qilib yuklab olish. */
export function downloadCsv(name: string, header: string[], rows: (string | number | null | undefined)[][]) {
  const esc = (v: string | number | null | undefined) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const csv = "﻿" + [header, ...rows].map((r) => r.map(esc).join(";")).join("\r\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  a.download = `${name}.csv`;
  a.click();
  URL.revokeObjectURL(a.href);
}
export function CsvButton({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="btn-secondary btn-sm">
      <Download className="h-3.5 w-3.5" /> Excel uchun yuklab olish
    </button>
  );
}

function RowActions({ published, onToggle, onDelete }: { published: boolean; onToggle: () => void; onDelete: () => void }) {
  return (
    <div className="flex shrink-0 gap-1">
      <button title={published ? "Yashirish" : "Ko'rsatish"} onClick={onToggle} className="grid h-9 w-9 place-items-center rounded-full text-ink-600 transition-colors hover:bg-white hover:text-ink-900">
        {published ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
      </button>
      <button title="O'chirish" onClick={onDelete} className="grid h-9 w-9 place-items-center rounded-full text-red-600 transition-colors hover:bg-white">
        <Trash2 className="h-4 w-4" />
      </button>
    </div>
  );
}

// ---------------- Topshiriqlar ----------------

interface Assignment { id: string; title: string; note: string | null; href: string; ref_id: string; due_date: string | null; published: boolean; created_at: string }
/**
 * Saytdagi tayyor testlar ro'yxati. Testlarning o'zi (savol va javoblari bilan) brauzer kodiga kiritilmaydi —
 * ro'yxat ham, tahrirlash uchun nusxa ham serverdan (/api/admin/builtin) olinadi.
 */
function useBuiltInTests(exam: Exam): TestOption[] | null {
  const [state, setState] = useState<{ exam: Exam; list: TestOption[] } | null>(null);
  useEffect(() => {
    let on = true;
    void aiFetch("/api/admin/builtin", { exam })
      .then((r) => (r.ok ? r.json() : { tests: [] }))
      .then((j: { tests?: TestOption[] }) => on && setState({ exam, list: j.tests ?? [] }))
      .catch(() => on && setState({ exam, list: [] }));
    return () => {
      on = false;
    };
  }, [exam]);
  return state && state.exam === exam ? state.list : null;
}

/** Qismlar bazaga saqlangach, ularning id lari bilan mock formasini yasaydi */
function mockFormOf(mock: NonNullable<Copy["mock"]>, ids: string[]): MockForm | SatMockForm {
  if (mock.kind === "sat-mock") return { rw: ids.slice(0, mock.rwCount ?? 0), math: ids.slice(mock.rwCount ?? 0) };
  return { listening: mock.skill === "listening" ? ids : [], reading: mock.skill === "reading" ? ids : [], writing1: "", writing2: "", speaking: "" };
}

export function AssignmentsAdmin({ exam, students }: { exam: Exam; students: number | null }) {
  const [rows, setRows] = useState<Assignment[] | null>(null);
  const [done, setDone] = useState<Record<string, number>>({});
  const [custom, setCustom] = useState<TestOption[]>([]);
  const [pick, setPick] = useState("");
  const [title, setTitle] = useState("");
  const [note, setNote] = useState("");
  const [due, setDue] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const builtIn = useBuiltInTests(exam);
  const options = useMemo(() => [...custom, ...(builtIn ?? [])], [custom, builtIn]);
  const groups = useMemo(() => [...new Set(options.map((o) => o.group))], [options]);

  const load = useCallback(async () => {
    const db = supabase();
    const [a, p] = await Promise.all([
      db.from("assignments").select("*").eq("exam", exam).order("created_at", { ascending: false }),
      db.rpc("admin_assignment_progress", { p_exam: exam }),
    ]);
    setRows((a.data as Assignment[]) ?? []);
    setDone(Object.fromEntries(((p.data as { assignment_id: string; done: number }[]) ?? []).map((x) => [x.assignment_id, x.done])));
  }, [exam]);

  useEffect(() => {
    let on = true;
    const db = supabase();
    void Promise.all([
      db.from("assignments").select("*").eq("exam", exam).order("created_at", { ascending: false }),
      db.rpc("admin_assignment_progress", { p_exam: exam }),
      db.from("custom_tests").select("id,title").eq("exam", exam).eq("published", true).order("created_at", { ascending: false }),
    ]).then(([a, p, c]) => {
      if (!on) return;
      setRows((a.data as Assignment[]) ?? []);
      setDone(Object.fromEntries(((p.data as { assignment_id: string; done: number }[]) ?? []).map((x) => [x.assignment_id, x.done])));
      setCustom(((c.data as { id: string; title: string }[]) ?? []).map((t) => ({ group: "Admin qo'shgan testlar", label: t.title, href: `/custom?id=${t.id}`, ref: `custom:${t.id}` })));
    });
    return () => {
      on = false;
    };
  }, [exam]);

  async function add(e: React.FormEvent) {
    e.preventDefault();
    const test = options.find((o) => o.ref === pick);
    if (!test) return setMsg("Avval testni tanlang.");
    setBusy(true);
    const { error } = await supabase().from("assignments").insert({ exam, title: title.trim() || test.label, note: note.trim() || null, href: test.href, ref_id: test.ref, due_date: due || null });
    setBusy(false);
    if (error) return setMsg("Saqlab bo'lmadi.");
    setPick("");
    setTitle("");
    setNote("");
    setDue("");
    setMsg("Topshiriq berildi. O'quvchilar bosh sahifasida ko'radi.");
    await load();
  }

  return (
    <div className="grid gap-4 lg:grid-cols-5">
      <form onSubmit={add} className="card space-y-3 p-5 sm:p-6 lg:col-span-2">
        <h2 className="text-3xl">Topshiriq berish</h2>
        <p className="text-xs leading-relaxed text-ink-600">Testni tanlang va muddat qo&apos;ying. Topshiriq barcha {LABEL[exam]} o&apos;quvchilarining bosh sahifasida chiqadi; o&apos;quvchi testni yechganda bajarilgan deb belgilanadi.</p>
        <label className="block">
          <span className="text-xs font-bold text-ink-600">Test *</span>
          <select required value={pick} onChange={(e) => setPick(e.target.value)} className="input mt-1">
            <option value="">Tanlang...</option>
            {groups.map((g) => (
              <optgroup key={g} label={g}>
                {options.filter((o) => o.group === g).map((o) => (
                  <option key={o.ref} value={o.ref}>{o.label}</option>
                ))}
              </optgroup>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="text-xs font-bold text-ink-600">Sarlavha</span>
          <input value={title} onChange={(e) => setTitle(e.target.value.slice(0, 160))} placeholder="Bo'sh qoldirsangiz, test nomi olinadi" className="input mt-1" />
        </label>
        <label className="block">
          <span className="text-xs font-bold text-ink-600">Izoh</span>
          <textarea value={note} onChange={(e) => setNote(e.target.value.slice(0, 500))} rows={2} placeholder="Masalan: imtihon rejimida yeching" className="input mt-1 resize-y" />
        </label>
        <label className="block">
          <span className="text-xs font-bold text-ink-600">Muddat</span>
          <input type="date" value={due} onChange={(e) => setDue(e.target.value)} className="input mt-1" />
        </label>
        {msg && <p className="rounded-2xl bg-ink-100 px-4 py-3 text-sm font-medium">{msg}</p>}
        <button disabled={busy} className="btn-primary w-full py-3">
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />} Topshiriq berish
        </button>
      </form>

      <div className="card p-5 sm:p-6 lg:col-span-3">
        <h2 className="text-3xl">Berilgan topshiriqlar</h2>
        {!rows ? (
          <Loader2 className="mt-6 h-5 w-5 animate-spin text-ink-500" />
        ) : rows.length === 0 ? (
          <p className="mt-4 text-sm text-ink-600">Hali topshiriq berilmagan.</p>
        ) : (
          <ul className="mt-4 space-y-2">
            {rows.map((r) => (
              <li key={r.id} className={cn("flex flex-wrap items-center gap-3 rounded-2xl bg-ink-100 p-3 pl-4", !r.published && "opacity-60")}>
                <div className="min-w-0 flex-1">
                  <div className="truncate font-bold">{r.title}</div>
                  <div className="text-xs text-ink-600">
                    {r.due_date ? `Muddat: ${fmtDate(r.due_date, true)}` : "Muddatsiz"} · berilgan {fmtDate(r.created_at, true)}
                    {r.note ? ` · ${r.note}` : ""}
                  </div>
                </div>
                <div className="text-right">
                  <div className="num text-2xl">
                    {done[r.id] ?? 0}
                    {students !== null && <span className="text-ink-400">/{students}</span>}
                  </div>
                  <div className="text-[11px] font-semibold text-ink-500">bajardi</div>
                </div>
                <RowActions
                  published={r.published}
                  onToggle={async () => {
                    await supabase().from("assignments").update({ published: !r.published }).eq("id", r.id);
                    await load();
                  }}
                  onDelete={async () => {
                    if (!window.confirm(`"${r.title}" topshirig'i o'chirilsinmi?`)) return;
                    await supabase().from("assignments").delete().eq("id", r.id);
                    await load();
                  }}
                />
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

// ---------------- Materiallar ----------------

interface Material { id: string; title: string; description: string | null; kind: "link" | "video" | "file"; url: string; published: boolean; created_at: string }
const KIND_ICON = { link: Link2, video: Video, file: FileText } as const;
const KIND_NAME = { link: "Havola", video: "Video", file: "Fayl" } as const;

export function MaterialsAdmin({ exam }: { exam: Exam }) {
  const [rows, setRows] = useState<Material[] | null>(null);
  const [kind, setKind] = useState<Material["kind"]>("link");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [url, setUrl] = useState("");
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const load = useCallback(async () => {
    const { data } = await supabase().from("materials").select("*").eq("exam", exam).order("created_at", { ascending: false });
    setRows((data as Material[]) ?? []);
  }, [exam]);
  useEffect(() => {
    let on = true;
    void supabase()
      .from("materials")
      .select("*")
      .eq("exam", exam)
      .order("created_at", { ascending: false })
      .then(({ data }) => on && setRows((data as Material[]) ?? []));
    return () => {
      on = false;
    };
  }, [exam]);

  async function upload(file: File) {
    setUploading(true);
    setMsg(null);
    const ext = (file.name.split(".").pop() || "pdf").toLowerCase().replace(/[^a-z0-9]/g, "");
    const path = `${exam}/${crypto.randomUUID()}.${ext}`;
    const { error } = await supabase().storage.from("materials").upload(path, file, { contentType: file.type });
    setUploading(false);
    if (error) return setMsg("Fayl yuklanmadi. PDF, Word, PowerPoint, Excel yoki rasm, 25 MB gacha bo'lsin.");
    setUrl(supabase().storage.from("materials").getPublicUrl(path).data.publicUrl);
    if (!title) setTitle(file.name.replace(/\.[^.]+$/, ""));
  }

  async function add(e: React.FormEvent) {
    e.preventDefault();
    if (!/^https?:\/\//i.test(url)) return setMsg(kind === "file" ? "Avval faylni yuklang." : "Havola https:// bilan boshlansin.");
    setBusy(true);
    const { error } = await supabase().from("materials").insert({ exam, title: title.trim(), description: description.trim() || null, kind, url });
    setBusy(false);
    if (error) return setMsg("Saqlab bo'lmadi.");
    setTitle("");
    setDescription("");
    setUrl("");
    setMsg("Material qo'shildi. O'quvchilar bosh sahifasida ko'radi.");
    await load();
  }

  return (
    <div className="grid gap-4 lg:grid-cols-5">
      <form onSubmit={add} className="card space-y-3 p-5 sm:p-6 lg:col-span-2">
        <h2 className="text-3xl">Material qo&apos;shish</h2>
        <p className="text-xs leading-relaxed text-ink-600">Qo&apos;llanma, video dars yoki foydali havola. {LABEL[exam]} o&apos;quvchilarining bosh sahifasida ko&apos;rinadi.</p>
        <div className="flex rounded-full bg-ink-100 p-1 text-xs font-bold">
          {(["link", "video", "file"] as const).map((k) => (
            <button key={k} type="button" onClick={() => { setKind(k); setUrl(""); setMsg(null); }} className={cn("flex-1 rounded-full px-3 py-2", kind === k ? "bg-ink-900 text-white" : "text-ink-600")}>
              {KIND_NAME[k]}
            </button>
          ))}
        </div>
        {kind === "file" ? (
          <div>
            {url ? (
              <div className="flex items-center gap-3 text-sm">
                <a href={url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 font-semibold underline-offset-4 hover:underline">
                  <FileText className="h-4 w-4" /> Fayl yuklandi
                </a>
                <button type="button" onClick={() => setUrl("")} className="btn-ghost btn-sm">Olib tashlash</button>
              </div>
            ) : (
              <label className="btn-secondary btn-sm cursor-pointer">
                {uploading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />} Fayl tanlash
                <input
                  type="file"
                  accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,image/png,image/jpeg,image/webp"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) void upload(f);
                    e.target.value = "";
                  }}
                />
              </label>
            )}
          </div>
        ) : (
          <label className="block">
            <span className="text-xs font-bold text-ink-600">{kind === "video" ? "Video havolasi *" : "Havola *"}</span>
            <input required value={url} onChange={(e) => setUrl(e.target.value.trim())} placeholder={kind === "video" ? "https://youtube.com/watch?v=..." : "https://..."} className="input mt-1" />
          </label>
        )}
        <label className="block">
          <span className="text-xs font-bold text-ink-600">Nomi *</span>
          <input required value={title} onChange={(e) => setTitle(e.target.value.slice(0, 160))} placeholder="Masalan: Writing Task 2 tuzilmasi" className="input mt-1" />
        </label>
        <label className="block">
          <span className="text-xs font-bold text-ink-600">Qisqa tavsif</span>
          <textarea value={description} onChange={(e) => setDescription(e.target.value.slice(0, 500))} rows={2} className="input mt-1 resize-y" />
        </label>
        {msg && <p className="rounded-2xl bg-ink-100 px-4 py-3 text-sm font-medium">{msg}</p>}
        <button disabled={busy || uploading} className="btn-primary w-full py-3">
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />} Qo&apos;shish
        </button>
      </form>

      <div className="card p-5 sm:p-6 lg:col-span-3">
        <h2 className="text-3xl">Materiallar</h2>
        {!rows ? (
          <Loader2 className="mt-6 h-5 w-5 animate-spin text-ink-500" />
        ) : rows.length === 0 ? (
          <p className="mt-4 text-sm text-ink-600">Hali material qo&apos;shilmagan.</p>
        ) : (
          <ul className="mt-4 space-y-2">
            {rows.map((r) => {
              const Icon = KIND_ICON[r.kind];
              return (
                <li key={r.id} className={cn("flex items-center gap-3 rounded-2xl bg-ink-100 p-3 pl-4", !r.published && "opacity-60")}>
                  <Icon className="h-5 w-5 shrink-0 text-ink-600" />
                  <div className="min-w-0 flex-1">
                    <div className="truncate font-bold">{r.title}</div>
                    <div className="truncate text-xs text-ink-600">{KIND_NAME[r.kind]} · {fmtDate(r.created_at, true)}{r.description ? ` · ${r.description}` : ""}</div>
                  </div>
                  <a href={r.url} target="_blank" rel="noreferrer" title="Ochish" className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-ink-600 transition-colors hover:bg-white hover:text-ink-900">
                    <ExternalLink className="h-4 w-4" />
                  </a>
                  <RowActions
                    published={r.published}
                    onToggle={async () => {
                      await supabase().from("materials").update({ published: !r.published }).eq("id", r.id);
                      await load();
                    }}
                    onDelete={async () => {
                      if (!window.confirm(`"${r.title}" o'chirilsinmi?`)) return;
                      await supabase().from("materials").delete().eq("id", r.id);
                      await load();
                    }}
                  />
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}

// ---------------- E'lonlar ----------------

interface Announcement { id: string; exam: Exam | null; title: string; body: string; published: boolean; created_at: string }

/** `exam` berilsa — shu imtihon o'quvchilariga; berilmasa (super admin) — auditoriya tanlanadi. */
export function AnnouncementsAdmin({ exam }: { exam?: Exam }) {
  const [rows, setRows] = useState<Announcement[] | null>(null);
  const [target, setTarget] = useState<Exam | "all">(exam ?? "all");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const query = useCallback(() => {
    let q = supabase().from("announcements").select("*").order("created_at", { ascending: false });
    if (exam) q = q.eq("exam", exam);
    return q;
  }, [exam]);
  const load = useCallback(async () => {
    const { data } = await query();
    setRows((data as Announcement[]) ?? []);
  }, [query]);
  useEffect(() => {
    let on = true;
    void query().then(({ data }) => on && setRows((data as Announcement[]) ?? []));
    return () => {
      on = false;
    };
  }, [query]);

  async function add(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    const { error } = await supabase().from("announcements").insert({ exam: target === "all" ? null : target, title: title.trim(), body: body.trim() });
    setBusy(false);
    if (error) return setMsg("Saqlab bo'lmadi.");
    setTitle("");
    setBody("");
    setMsg("E'lon chiqarildi.");
    await load();
  }

  return (
    <div className="grid gap-4 lg:grid-cols-5">
      <form onSubmit={add} className="card space-y-3 p-5 sm:p-6 lg:col-span-2">
        <h2 className="text-3xl">E&apos;lon yozish</h2>
        <p className="text-xs leading-relaxed text-ink-600">E&apos;lon o&apos;quvchilarning bosh sahifasi tepasida ko&apos;rinadi. O&apos;chirmaguningizcha yoki yashirmaguningizcha turadi.</p>
        {!exam && (
          <label className="block">
            <span className="text-xs font-bold text-ink-600">Kimga</span>
            <select value={target} onChange={(e) => setTarget(e.target.value as Exam | "all")} className="input mt-1">
              <option value="all">Barcha o&apos;quvchilarga</option>
              <option value="ielts">Faqat IELTS bo&apos;limida</option>
              <option value="sat">Faqat SAT bo&apos;limida</option>
            </select>
          </label>
        )}
        <label className="block">
          <span className="text-xs font-bold text-ink-600">Sarlavha *</span>
          <input required value={title} onChange={(e) => setTitle(e.target.value.slice(0, 160))} placeholder="Masalan: Shanba kuni bepul mock" className="input mt-1" />
        </label>
        <label className="block">
          <span className="text-xs font-bold text-ink-600">Matn *</span>
          <textarea required value={body} onChange={(e) => setBody(e.target.value.slice(0, 1500))} rows={4} className="input mt-1 resize-y" />
        </label>
        {msg && <p className="rounded-2xl bg-ink-100 px-4 py-3 text-sm font-medium">{msg}</p>}
        <button disabled={busy} className="btn-primary w-full py-3">
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />} E&apos;lon chiqarish
        </button>
      </form>

      <div className="card p-5 sm:p-6 lg:col-span-3">
        <h2 className="text-3xl">E&apos;lonlar</h2>
        {!rows ? (
          <Loader2 className="mt-6 h-5 w-5 animate-spin text-ink-500" />
        ) : rows.length === 0 ? (
          <p className="mt-4 text-sm text-ink-600">Hali e&apos;lon yo&apos;q.</p>
        ) : (
          <ul className="mt-4 space-y-2">
            {rows.map((r) => (
              <li key={r.id} className={cn("flex items-start gap-3 rounded-2xl bg-ink-100 p-4", !r.published && "opacity-60")}>
                <div className="min-w-0 flex-1">
                  <div className="font-bold">{r.title}</div>
                  <p className="mt-1 whitespace-pre-line text-sm text-ink-700">{r.body}</p>
                  <div className="mt-2 text-xs text-ink-500">
                    {r.exam ? LABEL[r.exam] : "Barcha o'quvchilar"} · {fmtDate(r.created_at, true)} · {r.published ? "ko'rinmoqda" : "yashirilgan"}
                  </div>
                </div>
                <RowActions
                  published={r.published}
                  onToggle={async () => {
                    await supabase().from("announcements").update({ published: !r.published }).eq("id", r.id);
                    await load();
                  }}
                  onDelete={async () => {
                    if (!window.confirm(`"${r.title}" e'loni o'chirilsinmi?`)) return;
                    await supabase().from("announcements").delete().eq("id", r.id);
                    await load();
                  }}
                />
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

// ---------------- Tayyor testlar: yashirish / ko'rsatish ----------------

/** `onEdit` — tayyor testdan tahrirlanadigan nusxa olingach chaqiriladi (yangi testning id si bilan) */
export function BuiltInTests({ exam, onEdit }: { exam: Exam; onEdit?: (id: string) => void }) {
  const [note, setNote] = useState<string | null>(null);
  const builtIn = useBuiltInTests(exam);
  const all = useMemo(() => builtIn ?? [], [builtIn]);
  const [hidden, setHidden] = useState<Set<string> | null>(null);
  const [q, setQ] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  // Bir nechta testni belgilab, birdaniga o'chirish
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const [bulkBusy, setBulkBusy] = useState(false);

  useEffect(() => {
    let on = true;
    void supabase()
      .from("hidden_tests")
      .select("ref_id")
      .eq("exam", exam)
      .then(({ data }) => on && setHidden(new Set(((data as { ref_id: string }[]) ?? []).map((r) => r.ref_id))));
    return () => {
      on = false;
    };
  }, [exam]);

  async function toggle(t: TestOption) {
    if (!hidden) return;
    setBusy(t.ref);
    const isHidden = hidden.has(t.ref);
    const { error } = isHidden
      ? await supabase().from("hidden_tests").delete().eq("exam", exam).eq("ref_id", t.ref)
      : await supabase().from("hidden_tests").insert({ exam, ref_id: t.ref, title: `${t.group}: ${t.label}`.slice(0, 200) });
    setBusy(null);
    if (error) return;
    const next = new Set(hidden);
    if (isHidden) next.delete(t.ref);
    else next.add(t.ref);
    setHidden(next);
  }

  /** Tayyor test kod ichida turadi: tahrirlash uchun nusxasi bazaga yoziladi, asl nusxa yashiriladi */
  async function edit(t: TestOption) {
    if (!hidden) return;
    if (!window.confirm(`"${t.label}" testidan tahrirlanadigan nusxa olinadi. Asl nusxa o'quvchilardan yashiriladi, o'rniga siz tahrirlagan nusxa ko'rinadi. Davom etilsinmi?`)) return;
    setBusy(t.ref);
    setNote(null);
    const copy = await aiFetch("/api/admin/builtin", { ref: t.ref })
      .then((r) => (r.ok ? (r.json() as Promise<{ copy?: Copy }>) : null))
      .then((j) => j?.copy ?? null)
      .catch(() => null);
    if (!copy) {
      setBusy(null);
      return setNote("Bu testni tahrirlab bo'lmadi. Qayta urinib ko'ring.");
    }
    const db = supabase();
    const ids: string[] = [];
    for (const p of copy.parts) {
      const { data, error } = await db.from("custom_tests").insert({ exam, kind: p.kind, title: p.title.slice(0, 140), form: p.form, published: true }).select("id").single();
      if (error || !data) {
        if (ids.length) await db.from("custom_tests").delete().in("id", ids);
        setBusy(null);
        return setNote("Nusxa olib bo'lmadi. Qayta urinib ko'ring.");
      }
      ids.push(data.id as string);
    }
    let open = ids[0];
    if (copy.mock) {
      const { data } = await db.from("custom_tests").insert({ exam, kind: copy.mock.kind, title: copy.mock.title, form: mockFormOf(copy.mock, ids), published: true }).select("id").single();
      if (data) open = data.id as string;
    }
    if (!hidden.has(t.ref)) {
      await db.from("hidden_tests").insert({ exam, ref_id: t.ref, title: `${t.group}: ${t.label}`.slice(0, 200) });
      setHidden(new Set([...hidden, t.ref]));
    }
    setBusy(null);
    if (copy.mock) setNote(`"${t.label}" ${ids.length} ta qismga ajratildi. Har bir qismni "Testlar" bo'limida alohida tahrirlaysiz.`);
    onEdit?.(open);
  }

  if (!hidden || !builtIn) return <div className="card grid h-40 place-items-center"><Loader2 className="h-5 w-5 animate-spin text-ink-500" /></div>;
  const s = q.trim().toLowerCase();
  const shown = all.filter((t) => !s || `${t.group} ${t.label}`.toLowerCase().includes(s));
  const live = shown.filter((t) => !hidden.has(t.ref));
  const gone = shown.filter((t) => hidden.has(t.ref));
  const groups = [...new Set(live.map((t) => t.group))];
  const chosen = live.filter((t) => picked.has(t.ref));
  const allOn = live.length > 0 && chosen.length === live.length;
  const pick = (ref: string) =>
    setPicked((p) => {
      const n = new Set(p);
      if (n.has(ref)) n.delete(ref);
      else n.add(ref);
      return n;
    });
  async function removeChosen() {
    if (!hidden || !chosen.length) return;
    if (!window.confirm(`${chosen.length} ta test o'chirilsinmi? O'quvchilar ularni ko'rmaydi. Keyin pastdagi "O'chirilgan testlar" ro'yxatidan tiklash mumkin.`)) return;
    setBulkBusy(true);
    setNote(null);
    const { error } = await supabase().from("hidden_tests").insert(chosen.map((t) => ({ exam, ref_id: t.ref, title: `${t.group}: ${t.label}`.slice(0, 200) })));
    setBulkBusy(false);
    if (error) return setNote("O'chirib bo'lmadi. Qayta urinib ko'ring.");
    setHidden(new Set([...hidden, ...chosen.map((t) => t.ref)]));
    setNote(`${chosen.length} ta test o'chirildi.`);
    setPicked(new Set());
  }
  /** Tayyor testlarning javob kalitlarini serverdagi bazaga qayta yozadi */
  async function reseed() {
    setBulkBusy(true);
    setNote(null);
    const j = await aiFetch("/api/admin/seed-keys", {})
      .then((r) => r.json() as Promise<{ count?: number; error?: string }>)
      .catch(() => null);
    setBulkBusy(false);
    setNote(j?.count ? `${j.count} ta test qismining javob kalitlari yangilandi.` : (j?.error ?? "Kalitlarni yozib bo'lmadi. Qayta urinib ko'ring."));
  }
  async function restoreAll() {
    if (!hidden || !gone.length) return;
    if (!window.confirm(`${gone.length} ta o'chirilgan test tiklansinmi? Ular yana o'quvchilarga ko'rinadi.`)) return;
    setBulkBusy(true);
    const refs = gone.map((t) => t.ref);
    const { error } = await supabase().from("hidden_tests").delete().eq("exam", exam).in("ref_id", refs);
    setBulkBusy(false);
    if (error) return setNote("Tiklab bo'lmadi. Qayta urinib ko'ring.");
    const next = new Set(hidden);
    refs.forEach((x) => next.delete(x));
    setHidden(next);
    setNote(`${refs.length} ta test tiklandi.`);
  }

  return (
    <div className="card p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-3xl">Tayyor testlar</h2>
          <p className="mt-2 max-w-xl text-sm text-ink-600">
            Saytda avvaldan bor {LABEL[exam]} testlari. Qalam belgisi testdan tahrirlanadigan nusxa oladi; savat belgisi testni o&apos;chiradi (o&apos;quvchilar ko&apos;rmaydi). O&apos;chirilgan testni pastdagi ro&apos;yxatdan tiklash mumkin.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3 text-sm font-semibold text-ink-500">
          <span>{all.length - hidden.size} ko&apos;rinmoqda · {hidden.size} o&apos;chirilgan</span>
          <button onClick={() => void reseed()} disabled={bulkBusy} title="Tayyor testlarning to'g'ri javoblari serverda saqlanadi. Tekshiruv ishlamay qolsa yoki testlar yangilangan bo'lsa, shu tugma kalitlarni qayta yozadi." className="btn-secondary btn-sm">
            Javob kalitlarini yangilash
          </button>
        </div>
      </div>
      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Test nomi bo'yicha qidirish" className="input mt-4 max-w-sm" />
      <div className="mt-4 flex min-h-11 flex-wrap items-center gap-2 rounded-2xl border border-ink-200 px-4 py-2">
        <label className="flex cursor-pointer items-center gap-2.5 text-sm font-bold">
          <input
            type="checkbox"
            checked={allOn}
            ref={(el) => {
              if (el) el.indeterminate = chosen.length > 0 && !allOn;
            }}
            onChange={() => setPicked(allOn ? new Set() : new Set(live.map((t) => t.ref)))}
            className="h-[18px] w-[18px] accent-[var(--accent)]"
          />
          {chosen.length ? `${chosen.length} ta belgilandi` : `Hammasini belgilash (${live.length})`}
        </label>
        {chosen.length > 0 && (
          <div className="ml-auto flex flex-wrap items-center gap-2">
            <button disabled={bulkBusy} onClick={() => void removeChosen()} className="btn btn-sm text-white" style={{ backgroundColor: "#dc2626" }}>
              {bulkBusy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Trash2 className="h-3.5 w-3.5" />} O&apos;chirish ({chosen.length})
            </button>
            <button disabled={bulkBusy} onClick={() => setPicked(new Set())} className="btn-ghost btn-sm">Bekor qilish</button>
          </div>
        )}
      </div>
      {note && <p role="status" className="mt-3 text-sm font-medium text-ink-700">{note}</p>}
      <div className="mt-5 space-y-6">
        {groups.map((g) => (
          <div key={g}>
            <div className="flex items-center justify-between gap-3">
              <div className="eyebrow text-ink-500">{g}</div>
              <button
                type="button"
                onClick={() => {
                  const refs = live.filter((t) => t.group === g).map((t) => t.ref);
                  const every = refs.every((x) => picked.has(x));
                  setPicked((p) => {
                    const n = new Set(p);
                    refs.forEach((x) => (every ? n.delete(x) : n.add(x)));
                    return n;
                  });
                }}
                className="text-xs font-bold text-ink-500 hover:text-ink-900"
              >
                Guruhni belgilash
              </button>
            </div>
            <ul className="mt-2 grid gap-2 sm:grid-cols-2">
              {live.filter((t) => t.group === g).map((t) => (
                <li key={t.ref} className={cn("flex items-center gap-3 rounded-2xl bg-ink-100 p-2 pl-4", picked.has(t.ref) && "ring-2 ring-[var(--accent)]")}>
                  <input type="checkbox" checked={picked.has(t.ref)} onChange={() => pick(t.ref)} aria-label={`"${t.label}" testini belgilash`} className="h-[18px] w-[18px] shrink-0 accent-[var(--accent)]" />
                  <span className="min-w-0 flex-1 cursor-pointer truncate text-sm font-semibold" onClick={() => pick(t.ref)}>{t.label}</span>
                  <a href={t.href} target="_blank" rel="noreferrer" title="Ochib ko'rish" className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-ink-600 transition-colors hover:bg-white hover:text-ink-900">
                    <ExternalLink className="h-4 w-4" />
                  </a>
                  <button onClick={() => void edit(t)} disabled={busy === t.ref} title="Tahrirlash (nusxa olib)" className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-ink-600 transition-colors hover:bg-white hover:text-ink-900">
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => window.confirm(`"${t.label}" testi o'chirilsinmi? O'quvchilar uni ko'rmaydi. Keyin pastdagi "O'chirilgan testlar" ro'yxatidan tiklash mumkin.`) && void toggle(t)}
                    disabled={busy === t.ref}
                    title="O'chirish"
                    className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-red-600 transition-colors hover:bg-white"
                  >
                    {busy === t.ref ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ))}
        {live.length === 0 && <p className="text-sm text-ink-600">Hech narsa topilmadi.</p>}
        {gone.length > 0 && (
          <div>
            <div className="flex items-center justify-between gap-3">
              <div className="eyebrow text-ink-500">O&apos;chirilgan testlar · {gone.length}</div>
              <button type="button" disabled={bulkBusy} onClick={() => void restoreAll()} className="btn-secondary btn-sm">Hammasini tiklash</button>
            </div>
            <ul className="mt-2 grid gap-2 sm:grid-cols-2">
              {gone.map((t) => (
                <li key={t.ref} className="flex items-center gap-3 rounded-2xl bg-ink-100 p-2 pl-4 opacity-70">
                  <span className="min-w-0 flex-1 truncate text-sm font-semibold line-through">{t.group}: {t.label}</span>
                  <button onClick={() => void toggle(t)} disabled={busy === t.ref} className="btn-secondary btn-sm shrink-0">
                    {busy === t.ref && <Loader2 className="h-3.5 w-3.5 animate-spin" />} Tiklash
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}

// ---------------- AI kunlik limiti ----------------

/** Joriy kunlik AI limiti (app_settings.ai_daily_limit). Yuklanmaguncha null. */
export function useAiLimit(): [number | null, (n: number) => void] {
  const [limit, setLimit] = useState<number | null>(null);
  useEffect(() => {
    let on = true;
    void supabase()
      .from("app_settings")
      .select("value")
      .eq("key", "ai_daily_limit")
      .maybeSingle()
      .then(({ data }) => on && setLimit(Number(data?.value) > 0 ? Number(data?.value) : 60));
    return () => {
      on = false;
    };
  }, []);
  return [limit, setLimit];
}

/** Super Admin: kunlik AI limitini o'zgartirish */
export function AiLimitEditor({ limit, onSaved }: { limit: number; onSaved: (n: number) => void }) {
  const [value, setValue] = useState(String(limit));
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    const n = Math.round(Number(value));
    if (!(n >= 1 && n <= 1000)) return setMsg("1 dan 1000 gacha son kiriting.");
    setBusy(true);
    const { error } = await supabase().from("app_settings").update({ value: n, updated_at: new Date().toISOString() }).eq("key", "ai_daily_limit");
    setBusy(false);
    if (error) return setMsg("Saqlab bo'lmadi.");
    onSaved(n);
    setMsg("Saqlandi. Yangi limit darhol kuchga kiradi.");
  }

  return (
    <form onSubmit={save} className="card p-5 sm:p-6">
      <h2 className="text-2xl">Kunlik limit</h2>
      <p className="mt-1 max-w-xl text-sm text-ink-600">Bitta o&apos;quvchi bir kunda nechta AI so&apos;rov yubora oladi. Izoh, esse tekshiruvi, Speaking bahosi va AI Ustoz savoli — har biri bitta so&apos;rov.</p>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <input type="number" min={1} max={1000} value={value} onChange={(e) => setValue(e.target.value)} className="input w-32 text-base" />
        <button disabled={busy} className="btn-primary">
          {busy && <Loader2 className="h-4 w-4 animate-spin" />} Saqlash
        </button>
        {msg && <span className="text-sm font-semibold text-ink-600">{msg}</span>}
      </div>
    </form>
  );
}

// ---------------- O'qituvchilar ----------------

interface Teacher { id: string; email: string | null; name: string | null; students: string[] }
interface Person { id: string; email: string | null; name: string | null }
const who = (p: Person) => p.name?.trim() || p.email || "Ismsiz";

export function TeachersAdmin({ exam }: { exam: Exam }) {
  const [teachers, setTeachers] = useState<Teacher[] | null>(null);
  const [students, setStudents] = useState<Person[]>([]);
  const [pick, setPick] = useState("");
  const [edit, setEdit] = useState<Teacher | null>(null);
  const [sel, setSel] = useState<Set<string>>(new Set());
  const [q, setQ] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const load = useCallback(async () => {
    const db = supabase();
    const [t, s] = await Promise.all([db.rpc("admin_teachers", { p_exam: exam }), db.rpc("admin_students", { p_exam: exam })]);
    setTeachers((t.data as Teacher[]) ?? []);
    setStudents((s.data as Person[]) ?? []);
  }, [exam]);
  useEffect(() => {
    let on = true;
    const db = supabase();
    void Promise.all([db.rpc("admin_teachers", { p_exam: exam }), db.rpc("admin_students", { p_exam: exam })]).then(([t, s]) => {
      if (!on) return;
      setTeachers((t.data as Teacher[]) ?? []);
      setStudents((s.data as Person[]) ?? []);
    });
    return () => {
      on = false;
    };
  }, [exam]);

  async function setTeacher(target: string, make: boolean) {
    setBusy(true);
    setMsg(null);
    const { error } = await supabase().rpc("admin_set_teacher", { target, p_exam: exam, make });
    setBusy(false);
    if (error) return setMsg("Bajarib bo'lmadi. Bu hisobda boshqa rol bo'lishi mumkin.");
    setPick("");
    await load();
  }
  async function saveStudents() {
    if (!edit) return;
    setBusy(true);
    const { error } = await supabase().rpc("admin_set_teacher_students", { teacher: edit.id, p_exam: exam, students: [...sel] });
    setBusy(false);
    if (error) return setMsg("Saqlab bo'lmadi.");
    setEdit(null);
    setMsg("O'quvchilar biriktirildi.");
    await load();
  }

  if (!teachers) return <div className="card grid h-40 place-items-center"><Loader2 className="h-5 w-5 animate-spin text-ink-500" /></div>;
  const s = q.trim().toLowerCase();
  const list = students.filter((p) => !s || `${p.name ?? ""} ${p.email ?? ""}`.toLowerCase().includes(s));

  return (
    <div className="space-y-4">
      <div className="card p-5 sm:p-6">
        <h2 className="text-3xl">O&apos;qituvchi tayinlash</h2>
        <p className="mt-2 max-w-2xl text-sm text-ink-600">
          Ro&apos;yxatdan o&apos;tgan hisobni {LABEL[exam]} o&apos;qituvchisi qiling. O&apos;qituvchi <b>/admin</b> orqali kiradi va faqat o&apos;ziga biriktirilgan o&apos;quvchilarning natijalari va ishlarini ko&apos;radi.
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <select value={pick} onChange={(e) => setPick(e.target.value)} className="input max-w-sm">
            <option value="">Hisobni tanlang...</option>
            {students.map((p) => (
              <option key={p.id} value={p.id}>{who(p)}{p.name && p.email ? ` — ${p.email}` : ""}</option>
            ))}
          </select>
          <button disabled={!pick || busy} onClick={() => void setTeacher(pick, true)} className="btn-primary">
            <Plus className="h-4 w-4" /> O&apos;qituvchi qilish
          </button>
        </div>
        {msg && <p className="mt-3 text-sm font-semibold text-ink-600">{msg}</p>}
      </div>

      <div className="card p-5 sm:p-6">
        <h2 className="text-3xl">{LABEL[exam]} o&apos;qituvchilari</h2>
        {teachers.length === 0 ? (
          <p className="mt-4 text-sm text-ink-600">Hali o&apos;qituvchi yo&apos;q.</p>
        ) : (
          <ul className="mt-4 space-y-2">
            {teachers.map((t) => (
              <li key={t.id} className="flex flex-wrap items-center gap-3 rounded-2xl bg-ink-100 p-3 pl-4">
                <div className="min-w-0 flex-1">
                  <div className="truncate font-bold">{who(t)}</div>
                  <div className="truncate text-xs text-ink-600">{t.email} · {t.students.length} ta o&apos;quvchi biriktirilgan</div>
                </div>
                <button onClick={() => { setEdit(t); setSel(new Set(t.students)); setQ(""); }} className="btn-secondary btn-sm">
                  <Users className="h-3.5 w-3.5" /> O&apos;quvchilarni biriktirish
                </button>
                <button
                  title="O'qituvchilikdan olish"
                  onClick={() => {
                    if (window.confirm(`${who(t)} o'qituvchilikdan olinsinmi? U oddiy o'quvchi hisobiga qaytadi.`)) void setTeacher(t.id, false);
                  }}
                  className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-red-600 transition-colors hover:bg-white"
                >
                  <UserMinus className="h-4 w-4" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {edit && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-3 sm:p-6" onClick={() => setEdit(null)}>
          <div className="card flex max-h-full w-full max-w-lg flex-col overflow-hidden" onClick={(e) => e.stopPropagation()}>
            <div className="border-b-2 border-ink-200 p-5">
              <h3 className="plain-heading text-xl">{who(edit)} — o&apos;quvchilari</h3>
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Qidirish" className="input mt-3" />
            </div>
            <div className="space-y-1.5 overflow-y-auto p-5">
              {list.length === 0 && <p className="text-sm text-ink-600">O&apos;quvchi topilmadi.</p>}
              {list.map((p) => {
                const on = sel.has(p.id);
                return (
                  <label key={p.id} className={cn("flex cursor-pointer items-center gap-3 rounded-2xl border-2 px-4 py-2.5 text-sm", on ? "border-brand-500 bg-brand-500/10" : "border-ink-200")}>
                    <input
                      type="checkbox"
                      checked={on}
                      onChange={() => {
                        const next = new Set(sel);
                        if (on) next.delete(p.id);
                        else next.add(p.id);
                        setSel(next);
                      }}
                      className="h-4 w-4 accent-[#0f7b6c]"
                    />
                    <span className="min-w-0">
                      <span className="block truncate font-bold">{who(p)}</span>
                      <span className="block truncate text-xs text-ink-500">{p.email}</span>
                    </span>
                  </label>
                );
              })}
            </div>
            <div className="flex items-center justify-between gap-3 border-t-2 border-ink-200 p-4">
              <span className="text-sm font-semibold text-ink-600">{sel.size} ta tanlandi</span>
              <div className="flex gap-2">
                <button onClick={() => setEdit(null)} className="btn-secondary">Bekor qilish</button>
                <button disabled={busy} onClick={() => void saveStudents()} className="btn-primary">
                  {busy && <Loader2 className="h-4 w-4 animate-spin" />} Saqlash
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
