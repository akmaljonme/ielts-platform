"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronDown, Eye, EyeOff, Loader2, LogOut, Pencil, Plus, Trash2, Upload, X } from "lucide-react";
import { signOut, supabase, useUser } from "@/lib/account";
import type { ResultRow } from "@/lib/results-live";
import { cn, fmtDate } from "@/lib/utils";
import { Logo } from "../Logo";
import { ThemeToggle } from "../ThemeToggle";
import { useNow } from "../useNow";

type Exam = "ielts" | "sat";
type Tab = "students" | "results" | "content";

interface Student {
  id: string;
  email: string | null;
  name: string | null;
  created_at: string;
  last_active: string | null;
  attempts: number;
  best: number | null;
  last_score: number | null;
  ai_requests: number;
}
interface AttemptRow {
  id: string;
  kind: string;
  title: string;
  mode?: string;
  score?: number;
  total?: number;
  band?: number;
  satScore?: number;
  at: number;
}

const LABEL = { ielts: "IELTS", sat: "SAT" } as const;
const KIND: Record<string, string> = {
  "reading-drill": "Reading · savol turi", "reading-passage": "Reading · passage", "reading-mock": "Reading · mock",
  "listening-drill": "Listening · savol turi", "listening-section": "Listening · bo'lim", "listening-mock": "Listening · mock",
  writing: "Writing", "sat-drill": "Ko'nikma mashqi", "sat-module": "Modul", "sat-mock": "To'liq mock",
};
const fmtScore = (exam: Exam, v: number | null) => (v === null ? "—" : exam === "sat" ? String(Math.round(v)) : Number(v).toFixed(1));

export function AdminPanel({ exam }: { exam: Exam }) {
  const router = useRouter();
  const user = useUser();
  /** undefined = tekshirilmoqda, null = admin emas */
  const [role, setRole] = useState<Exam | null | undefined>(undefined);
  const [tab, setTab] = useState<Tab>("students");

  useEffect(() => {
    if (user === null) router.replace("/admin");
    if (!user) return;
    let on = true;
    void supabase()
      .from("admins")
      .select("exam")
      .maybeSingle()
      .then(({ data }) => on && setRole((data?.exam as Exam | undefined) ?? null));
    return () => {
      on = false;
    };
  }, [user, router]);

  if (!user || role === undefined)
    return (
      <div className="grid min-h-screen place-items-center">
        <Loader2 className="h-6 w-6 animate-spin text-ink-500" />
      </div>
    );

  if (role !== exam)
    return (
      <div className="mx-auto flex min-h-screen max-w-md flex-col justify-center p-4">
        <div className="card p-8">
          <h1 className="text-4xl">Ruxsat yo&apos;q</h1>
          <p className="mt-3 text-sm text-ink-600">
            {user.email} hisobi {LABEL[exam]} paneliga kira olmaydi.
            {role ? ` Bu hisob ${LABEL[role]} paneliga tegishli.` : " Bu hisobda admin huquqi yo'q."}
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            {role && <Link href={`/admin/${role}`} className="btn-primary">{LABEL[role]} paneliga o&apos;tish</Link>}
            <button onClick={() => void signOut()} className="btn-secondary">Chiqish</button>
          </div>
        </div>
      </div>
    );

  const tabs: [Tab, string][] = [["students", "O'quvchilar"], ["results", "Natijalarimiz"], ["content", "Testlar"]];
  return (
    <div className="mx-auto w-full max-w-6xl p-3 sm:p-6">
      <header className="flex flex-wrap items-center justify-between gap-3 rounded-[28px] bg-ink-900 p-4 pl-6 text-white">
        <div className="flex items-center gap-4">
          <Logo href="/" invert />
          <span className={cn("chip py-1", exam === "ielts" ? "bg-brand-500 text-white" : "bg-red-500 text-ink-900")}>Admin · {LABEL[exam]}</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="hidden text-sm text-white/60 sm:block">{user.email}</span>
          <ThemeToggle onDark />
          <button onClick={() => void signOut()} className="btn btn-sm bg-white/10 text-white hover:bg-white/20">
            <LogOut className="h-3.5 w-3.5" /> Chiqish
          </button>
        </div>
      </header>

      <nav className="mt-4 flex flex-wrap gap-2">
        {tabs.map(([k, label]) => (
          <button key={k} onClick={() => setTab(k)} className={cn("rounded-full px-5 py-2.5 text-sm font-bold transition-colors", tab === k ? "bg-amber-500 text-ink-900" : "bg-white text-ink-700 hover:text-ink-900")}>
            {label}
          </button>
        ))}
      </nav>

      <main className="mt-4">
        {tab === "students" && <Students exam={exam} />}
        {tab === "results" && <ResultsAdmin exam={exam} />}
        {tab === "content" && <ContentInfo exam={exam} />}
      </main>
    </div>
  );
}

// ---------------- O'quvchilar va statistika ----------------

function Students({ exam }: { exam: Exam }) {
  const now = useNow();
  const [rows, setRows] = useState<Student[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [open, setOpen] = useState<string | null>(null);
  const [q, setQ] = useState("");

  useEffect(() => {
    let on = true;
    void supabase()
      .rpc("admin_students")
      .then(({ data, error }) => {
        if (!on) return;
        if (error) setError("Ro'yxatni yuklab bo'lmadi.");
        else setRows((data as Student[]) ?? []);
      });
    return () => {
      on = false;
    };
  }, []);

  if (error) return <p className="card p-6 text-sm font-medium text-red-700">{error}</p>;
  if (!rows) return <div className="card grid h-40 place-items-center"><Loader2 className="h-5 w-5 animate-spin text-ink-500" /></div>;

  const week = now - 7 * 86400000;
  const active = rows.filter((r) => r.last_active && new Date(r.last_active).getTime() >= week).length;
  const withScore = rows.filter((r) => r.last_score !== null);
  const avg = withScore.length ? withScore.reduce((a, r) => a + Number(r.last_score), 0) / withScore.length : null;
  const stats: [string, string, string][] = [
    [String(rows.length), "Jami o'quvchi", "Ro'yxatdan o'tganlar"],
    [String(active), "Shu hafta faol", `Oxirgi 7 kunda ${LABEL[exam]} mashqi yechganlar`],
    [String(rows.reduce((a, r) => a + r.attempts, 0)), "Yechilgan mashqlar", `${LABEL[exam]} bo'yicha jami`],
    [fmtScore(exam, avg), "O'rtacha ball", "O'quvchilarning oxirgi natijasi bo'yicha"],
  ];
  const shown = rows.filter((r) => !q.trim() || `${r.name ?? ""} ${r.email ?? ""}`.toLowerCase().includes(q.trim().toLowerCase()));

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map(([v, label, hint]) => (
          <div key={label} className="card p-5">
            <div className="num text-5xl">{v}</div>
            <div className="mt-3 text-sm font-bold">{label}</div>
            <div className="mt-0.5 text-xs text-ink-500">{hint}</div>
          </div>
        ))}
      </div>

      <div className="card p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-3xl">O&apos;quvchilar</h2>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ism yoki email bo'yicha qidirish" className="input max-w-xs" />
        </div>

        {rows.length === 0 ? (
          <p className="mt-6 text-sm text-ink-600">Hali hech kim ro&apos;yxatdan o&apos;tmagan.</p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="text-xs font-bold uppercase tracking-wider text-ink-500">
                <tr>
                  <th className="px-3 py-2">O&apos;quvchi</th>
                  <th className="px-3 py-2">Ro&apos;yxatdan o&apos;tgan</th>
                  <th className="px-3 py-2">Oxirgi faollik</th>
                  <th className="px-3 py-2 text-right">Mashqlar</th>
                  <th className="px-3 py-2 text-right">Oxirgi ball</th>
                  <th className="px-3 py-2 text-right">Eng yuqori</th>
                  <th className="px-3 py-2 text-right">AI so&apos;rov</th>
                  <th className="w-8" />
                </tr>
              </thead>
              <tbody>
                {shown.map((r) => (
                  <StudentRow key={r.id} r={r} exam={exam} open={open === r.id} onToggle={() => setOpen(open === r.id ? null : r.id)} />
                ))}
              </tbody>
            </table>
            {shown.length === 0 && <p className="px-3 py-6 text-sm text-ink-600">Hech narsa topilmadi.</p>}
          </div>
        )}
      </div>
    </div>
  );
}

function StudentRow({ r, exam, open, onToggle }: { r: Student; exam: Exam; open: boolean; onToggle: () => void }) {
  const [attempts, setAttempts] = useState<AttemptRow[] | null>(null);

  useEffect(() => {
    if (!open || attempts) return;
    let on = true;
    void supabase()
      .rpc("admin_student_attempts", { student: r.id })
      .then(({ data }) => on && setAttempts((data as AttemptRow[]) ?? []));
    return () => {
      on = false;
    };
  }, [open, attempts, r.id]);

  return (
    <>
      <tr onClick={onToggle} className="cursor-pointer border-t-2 border-ink-100 transition-colors hover:bg-ink-100">
        <td className="px-3 py-3">
          <div className="font-bold">{r.name?.trim() || "Ismsiz"}</div>
          <div className="text-xs text-ink-500">{r.email}</div>
        </td>
        <td className="whitespace-nowrap px-3 py-3 text-ink-600">{fmtDate(r.created_at, true)}</td>
        <td className="whitespace-nowrap px-3 py-3 text-ink-600">{r.last_active ? fmtDate(r.last_active, true) : "—"}</td>
        <td className="px-3 py-3 text-right font-semibold">{r.attempts}</td>
        <td className="px-3 py-3 text-right font-semibold">{fmtScore(exam, r.last_score)}</td>
        <td className="px-3 py-3 text-right font-semibold">{fmtScore(exam, r.best)}</td>
        <td className="px-3 py-3 text-right text-ink-600">{r.ai_requests}</td>
        <td className="px-1 py-3 text-ink-500">
          <ChevronDown className={cn("h-4 w-4 transition-transform", open && "rotate-180")} />
        </td>
      </tr>
      {open && (
        <tr>
          <td colSpan={8} className="px-3 pb-4">
            <div className="rounded-2xl bg-ink-100 p-4">
              {!attempts ? (
                <Loader2 className="h-4 w-4 animate-spin text-ink-500" />
              ) : attempts.length === 0 ? (
                <p className="text-sm text-ink-600">Bu o&apos;quvchi hali {LABEL[exam]} mashqi yechmagan.</p>
              ) : (
                <ul className="space-y-1.5 text-sm">
                  {attempts.slice(0, 30).map((a) => (
                    <li key={a.id} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-0.5">
                      <span className="min-w-0">
                        <span className="font-semibold">{a.title}</span>
                        <span className="ml-2 text-xs text-ink-500">
                          {KIND[a.kind] ?? a.kind}
                          {a.mode === "exam" ? " · imtihon rejimi" : ""}
                        </span>
                      </span>
                      <span className="whitespace-nowrap text-ink-600">
                        <span className="font-bold text-ink-900">
                          {a.satScore ?? (a.band !== undefined ? `Band ${Number(a.band).toFixed(1)}` : a.total ? `${a.score}/${a.total}` : "—")}
                        </span>
                        <span className="ml-3 text-xs">{fmtDate(a.at, true)}</span>
                      </span>
                    </li>
                  ))}
                  {attempts.length > 30 && <li className="pt-1 text-xs text-ink-500">Yana {attempts.length - 30} ta mashq bor.</li>}
                </ul>
              )}
            </div>
          </td>
        </tr>
      )}
    </>
  );
}

// ---------------- "Natijalarimiz" bo'limi ----------------

const EMPTY = { name: "", score: "", detail: "", progress: "", quote: "", certificate_url: "", published: true };

function ResultsAdmin({ exam }: { exam: Exam }) {
  const [rows, setRows] = useState<ResultRow[] | null>(null);
  const [form, setForm] = useState(EMPTY);
  const [editing, setEditing] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const load = useCallback(async () => {
    const { data } = await supabase().from("results").select("*").eq("exam", exam).order("sort").order("created_at", { ascending: false });
    setRows((data as ResultRow[]) ?? []);
  }, [exam]);

  useEffect(() => {
    let on = true;
    void supabase()
      .from("results")
      .select("*")
      .eq("exam", exam)
      .order("sort")
      .order("created_at", { ascending: false })
      .then(({ data }) => on && setRows((data as ResultRow[]) ?? []));
    return () => {
      on = false;
    };
  }, [exam]);

  const reset = () => {
    setForm(EMPTY);
    setEditing(null);
  };

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    const payload = {
      exam,
      name: form.name.trim(),
      score: form.score.trim(),
      detail: form.detail.trim() || null,
      progress: form.progress.trim() || null,
      quote: form.quote.trim() || null,
      certificate_url: form.certificate_url || null,
      published: form.published,
    };
    const { error } = editing
      ? await supabase().from("results").update(payload).eq("id", editing)
      : await supabase().from("results").insert(payload);
    setBusy(false);
    if (error) return setMsg("Saqlab bo'lmadi. Maydonlarni tekshiring.");
    reset();
    setMsg(editing ? "O'zgarish saqlandi." : "Natija qo'shildi. Bosh sahifada ko'rinadi.");
    await load();
  }

  async function upload(file: File) {
    setUploading(true);
    setMsg(null);
    const ext = (file.name.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g, "");
    const path = `${exam}/${crypto.randomUUID()}.${ext}`;
    const { error } = await supabase().storage.from("certificates").upload(path, file, { contentType: file.type });
    setUploading(false);
    if (error) return setMsg("Rasm yuklanmadi. PNG, JPG yoki WEBP, 5 MB gacha bo'lsin.");
    setForm((f) => ({ ...f, certificate_url: supabase().storage.from("certificates").getPublicUrl(path).data.publicUrl }));
  }

  async function remove(r: ResultRow) {
    if (!window.confirm(`${r.name} natijasi o'chirilsinmi?`)) return;
    await supabase().from("results").delete().eq("id", r.id);
    if (editing === r.id) reset();
    await load();
  }

  async function togglePublished(r: ResultRow) {
    await supabase().from("results").update({ published: !r.published }).eq("id", r.id);
    await load();
  }

  const field = (k: keyof typeof EMPTY) => ({
    value: form[k] as string,
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setForm({ ...form, [k]: e.target.value }),
  });
  const sat = exam === "sat";

  return (
    <div className="grid gap-4 lg:grid-cols-5">
      <form onSubmit={save} className="card space-y-3 p-5 sm:p-6 lg:col-span-2">
        <div className="flex items-center justify-between">
          <h2 className="text-3xl">{editing ? "Tahrirlash" : "Natija qo'shish"}</h2>
          {editing && (
            <button type="button" onClick={reset} className="btn-ghost btn-sm">
              <X className="h-3.5 w-3.5" /> Bekor qilish
            </button>
          )}
        </div>
        <p className="text-xs leading-relaxed text-ink-600">
          Bu yerda kiritilgan natijalar bosh sahifadagi &quot;Natijalarimiz&quot; bo&apos;limida ko&apos;rinadi. Faqat o&apos;quvchi roziligi bilan qo&apos;shing.
        </p>
        <label className="block">
          <span className="text-xs font-bold text-ink-600">O&apos;quvchi ismi *</span>
          <input required maxLength={80} placeholder="Masalan: Dilnoza Karimova" className="input mt-1" {...field("name")} />
        </label>
        <label className="block">
          <span className="text-xs font-bold text-ink-600">Umumiy ball *</span>
          <input required maxLength={20} placeholder={sat ? "1520" : "8.0"} className="input mt-1" {...field("score")} />
        </label>
        <label className="block">
          <span className="text-xs font-bold text-ink-600">Bo&apos;limlar bo&apos;yicha</span>
          <input maxLength={120} placeholder={sat ? "R&W 740 · Math 780" : "L 8.5 · R 8.0 · W 7.0 · S 7.5"} className="input mt-1" {...field("detail")} />
        </label>
        <label className="block">
          <span className="text-xs font-bold text-ink-600">O&apos;sish</span>
          <input maxLength={120} placeholder={sat ? "1340 → 1520" : "3 oyda 6.5 → 8.0"} className="input mt-1" {...field("progress")} />
        </label>
        <label className="block">
          <span className="text-xs font-bold text-ink-600">O&apos;quvchi fikri</span>
          <textarea maxLength={400} rows={3} placeholder="Qisqa fikr (ixtiyoriy)" className="input mt-1 resize-y" {...field("quote")} />
        </label>

        <div>
          <span className="text-xs font-bold text-ink-600">Sertifikat rasmi</span>
          <p className="mt-0.5 text-xs text-ink-500">Yuklashdan oldin pasport raqami, tug&apos;ilgan sana va kandidat raqamini yoping.</p>
          {form.certificate_url ? (
            <div className="mt-2 flex items-center gap-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={form.certificate_url} alt="Sertifikat" className="h-16 w-24 rounded-xl object-cover" />
              <button type="button" onClick={() => setForm({ ...form, certificate_url: "" })} className="btn-ghost btn-sm">
                <Trash2 className="h-3.5 w-3.5" /> Olib tashlash
              </button>
            </div>
          ) : (
            <label className="btn-secondary btn-sm mt-2 cursor-pointer">
              {uploading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />}
              Rasm tanlash
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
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

        <label className="flex items-center gap-2 text-sm font-semibold">
          <input type="checkbox" checked={form.published} onChange={(e) => setForm({ ...form, published: e.target.checked })} className="h-4 w-4 accent-[#253031]" />
          Bosh sahifada ko&apos;rsatilsin
        </label>

        {msg && <p className="rounded-2xl bg-ink-100 px-4 py-3 text-sm font-medium">{msg}</p>}
        <button disabled={busy || uploading} className="btn-primary w-full py-3">
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : editing ? <Pencil className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
          {editing ? "Saqlash" : "Qo'shish"}
        </button>
      </form>

      <div className="card p-5 sm:p-6 lg:col-span-3">
        <h2 className="text-3xl">{LABEL[exam]} natijalari</h2>
        {!rows ? (
          <Loader2 className="mt-6 h-5 w-5 animate-spin text-ink-500" />
        ) : rows.length === 0 ? (
          <p className="mt-4 text-sm text-ink-600">
            Hali natija qo&apos;shilmagan. Birinchisini qo&apos;shmaguningizcha bosh sahifada namuna natijalar ko&apos;rinadi.
          </p>
        ) : (
          <ul className="mt-4 space-y-2">
            {rows.map((r) => (
              <li key={r.id} className={cn("flex items-center gap-4 rounded-2xl bg-ink-100 p-3", !r.published && "opacity-60")}>
                {r.certificate_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={r.certificate_url} alt="" className="h-14 w-20 shrink-0 rounded-xl object-cover" />
                ) : (
                  <span className="grid h-14 w-20 shrink-0 place-items-center rounded-xl bg-white text-[10px] font-bold text-ink-400">RASM YO&apos;Q</span>
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline gap-2">
                    <span className="num text-2xl">{r.score}</span>
                    <span className="truncate text-sm font-bold">{r.name}</span>
                  </div>
                  <div className="truncate text-xs text-ink-600">{[r.detail, r.progress].filter(Boolean).join(" · ") || (r.published ? "Ko'rsatilmoqda" : "Yashirilgan")}</div>
                </div>
                <div className="flex shrink-0 gap-1">
                  <button title={r.published ? "Yashirish" : "Ko'rsatish"} onClick={() => void togglePublished(r)} className="grid h-9 w-9 place-items-center rounded-full text-ink-600 transition-colors hover:bg-white hover:text-ink-900">
                    {r.published ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                  </button>
                  <button
                    title="Tahrirlash"
                    onClick={() => {
                      setEditing(r.id);
                      setForm({ name: r.name, score: r.score, detail: r.detail ?? "", progress: r.progress ?? "", quote: r.quote ?? "", certificate_url: r.certificate_url ?? "", published: r.published });
                      setMsg(null);
                    }}
                    className="grid h-9 w-9 place-items-center rounded-full text-ink-600 transition-colors hover:bg-white hover:text-ink-900"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button title="O'chirish" onClick={() => void remove(r)} className="grid h-9 w-9 place-items-center rounded-full text-red-600 transition-colors hover:bg-white">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

// ---------------- Testlar (keyingi bosqich) ----------------

function ContentInfo({ exam }: { exam: Exam }) {
  return (
    <div className="card max-w-2xl p-6 sm:p-8">
      <div className="eyebrow text-red-600">Keyingi bosqich</div>
      <h2 className="mt-2 text-4xl">Test qo&apos;shish</h2>
      <p className="mt-4 text-sm leading-relaxed text-ink-700">
        {LABEL[exam]} testlari hozircha sayt kodining ichida turadi, shuning uchun bu yerdan qo&apos;shib bo&apos;lmaydi. Panel orqali yangi test, audio va video qo&apos;shish
        imkoniyati hali qurilmagan.
      </p>
      <p className="mt-3 text-sm leading-relaxed text-ink-700">Yangi test kerak bo&apos;lsa, matnini dasturchiga yuboring — u saytga qo&apos;shib beradi.</p>
    </div>
  );
}
