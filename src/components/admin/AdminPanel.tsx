"use client";
import {LearningRules} from "../LearningRules";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ChevronDown, ChevronLeft, ChevronRight, ClipboardList, Eye, EyeOff, FileText, LayoutDashboard, Loader2, LogOut, Megaphone, Menu, Pencil, Plus,
  Search, ShieldCheck, Trash2, Upload, Users, X,
  PlayCircle,
} from "lucide-react";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { signOut, supabase, useUser } from "@/lib/account";
import { ROLE_HOME, ROLE_LABEL, useRole } from "@/lib/admin";
import type { ResultRow } from "@/lib/results-live";
import { cn, fmtDate } from "@/lib/utils";
import { Logo } from "../Logo";
import { ThemeToggle } from "../ThemeToggle";
import { useNow } from "../useNow";
import { TestsAdmin } from "./TestsAdmin";
import { PlaylistAdmin, ShadowingAdmin } from "./MediaAdmin";
import { VideosAdmin } from "./VideosAdmin";
import { TeacherNote } from "./TeacherNote";
import { ProGrant } from "./ProGrant";
import { SiteSettings } from "./SiteSettings";
import { PlansAdmin } from "./PlansAdmin";
import { AnnouncementsAdmin, AssignmentsAdmin, BuiltInTests, TeachersAdmin, CsvButton, downloadCsv, MaterialsAdmin, useAiLimit } from "./AdminExtras";
import { AiSection, AuditSection, AXIS, dayKey, ErrorBox, Pager, RolesSection, shortDay, Spinner, Stat, TIP, useOverview, UsersSection } from "./Sections";

type Exam = "ielts";
type Tab = "dashboard" | "students" | "teachers" | "attempts" | "content" | "builtin" | "assignments" | "essays" | "materials" | "videos" | "announcements" | "results" | "plans" | "ai" | "roles" | "audit" | "users" | "site" | "playlist" | "shadowing";
const TAB_LABEL: Record<Tab, string> = {
  dashboard: "Boshqaruv paneli", students: "O'quvchilar", teachers: "O'qituvchilar", attempts: "Hamma urinishlar", essays: "Insho va Speaking",
  content: "Mening testlarim", builtin: "Tayyor testlar", assignments: "Topshiriqlar", videos: "Video darslar", materials: "Materiallar",
  announcements: "E'lonlar", results: "Natijalarimiz", plans: "Pro tariflari", ai: "AI nazorati", roles: "Rollar va ruxsatlar", audit: "Audit jurnali",
  users: "Foydalanuvchilar", site: "Sayt sozlamalari", playlist: "Playlist", shadowing: "Shadowing videolari",
};
/** Yon menyu: yaqin bo'limlar bitta guruhga yig'ilgan, ichidagilari sahifa tepasidagi yorliqlar bilan almashtiriladi */
const NAV: { label: string; icon: typeof Users; tabs: Tab[] }[] = [
  { label: "Boshqaruv paneli", icon: LayoutDashboard, tabs: ["dashboard"] },
  { label: "O'quvchilar", icon: Users, tabs: ["students", "teachers", "users"] },
  { label: "Natijalar va ishlar", icon: ClipboardList, tabs: ["attempts", "essays"] },
  { label: "Testlar", icon: FileText, tabs: ["content", "builtin", "assignments"] },
  { label: "Darslar", icon: PlayCircle, tabs: ["videos", "shadowing", "materials", "playlist"] },
  { label: "E'lonlar va sayt", icon: Megaphone, tabs: ["announcements", "results"] },
  { label: "Sozlamalar", icon: ShieldCheck, tabs: ["site", "plans", "ai", "roles", "audit"] },
];
/** Har bir panelning o'z rangi:  */
/** Ikkala panel ham brend zumradida; rang mavzuga (kunduzgi/tungi) qarab o'zgaradi */
const THEME = { ielts: { side: "var(--text)", accent: "var(--accent)" } } as const;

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
  premium: boolean;
  /** Qisqa ID raqam (Pro berishda ishlatiladi) */
  no: number | null;
}
interface AttemptRow {
  id: string;
  kind: string;
  title: string;
  mode?: string;
  score?: number;
  total?: number;
  band?: number;
  at: number;
}

const LABEL = { ielts: "IELTS" } as const;
const KIND: Record<string, string> = {
  "reading-drill": "Reading · savol turi", "reading-passage": "Reading · passage", "reading-mock": "Reading · mock",
  "listening-drill": "Listening · savol turi", "listening-section": "Listening · bo'lim", "listening-mock": "Listening · mock",
  writing: "Writing", speaking: "Speaking",
};
const fmtScore = (v: number | null) => (v === null ? "—" : Number(v).toFixed(1));

export function AdminPanel({ exam }: { exam: Exam }) {
  const router = useRouter();
  const user = useUser();
  const role = useRole();
  const [tab, setTab] = useState<Tab>("dashboard");
  const [openTest, setOpenTest] = useState<string | null>(null);
  const clearOpenTest = useCallback(() => setOpenTest(null), []);
  const [collapsed, setCollapsed] = useState(false);
  const [mobileNav, setMobileNav] = useState(false);
  const allowed = role === "super_admin" || role === "ielts_admin";

  useEffect(() => {
    if (user === null) router.replace("/admin");
  }, [user, router]);

  if (!user || role === undefined)
    return (
      <div className="grid min-h-screen place-items-center">
        <Loader2 className="h-6 w-6 animate-spin text-ink-500" />
      </div>
    );

  if (!allowed)
    return (
      <div className="mx-auto flex min-h-screen max-w-md flex-col justify-center p-4">
        <div className="card p-8">
          <h1 className="text-4xl">Ruxsat yo&apos;q</h1>
          <p className="mt-3 text-sm text-ink-600">
            {user.email} hisobi {LABEL[exam]} paneliga kira olmaydi.
            {role ? ` Bu hisobning roli: ${ROLE_LABEL[role]}.` : " Bu hisobda boshqaruv huquqi yo'q."}
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            {role && ROLE_HOME[role] && <Link href={ROLE_HOME[role]!} className="btn-primary">O&apos;z panelimga o&apos;tish</Link>}
            <button onClick={() => void signOut()} className="btn-secondary">Chiqish</button>
          </div>
        </div>
      </div>
    );

  const t = THEME[exam];
  const group = NAV.find((n) => n.tabs.includes(tab))!;
  const subTabs = group.tabs;
  const title = group.label;
  const nav = (
    <>
      <nav className="flex-1 space-y-1 overflow-y-auto [scrollbar-width:none]">
        {NAV.map((n) => {
          const on = n === group;
          return (
            <button
              key={n.label}
              onClick={() => {
                if (!on) setTab(n.tabs[0]);
                setMobileNav(false);
              }}
              title={n.label}
              className={cn("flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] font-semibold transition-colors", on ? "text-white" : "text-ink-600 hover:bg-ink-100 hover:text-ink-900")}
              style={on ? { backgroundImage: "var(--btn-grad)", color: "#ffffff" } : undefined}
            >
              <n.icon className="h-4 w-4 shrink-0" />
              {!collapsed && <span className="truncate">{n.label}</span>}
            </button>
          );
        })}
      </nav>
      <button onClick={() => void signOut()} title="Chiqish" className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] font-semibold text-ink-600 transition-colors hover:bg-ink-100 hover:text-ink-900">
        <LogOut className="h-4 w-4 shrink-0" />
        {!collapsed && "Chiqish"}
      </button>
    </>
  );

  return (
    <div className="min-h-screen">
      <aside className={cn("fixed inset-y-3 left-3 z-30 hidden flex-col glass-panel rounded-2xl p-2.5 text-ink-900 transition-[width] duration-200 lg:flex", collapsed ? "w-[58px]" : "w-52")}>
        <div className={cn("flex items-center pb-2 pt-1 [&_a]:!text-xl", collapsed ? "justify-center" : "justify-between pl-2")}>
          {!collapsed && <Logo href="/" />}
          <button onClick={() => setCollapsed(!collapsed)} title={collapsed ? "Yoyish" : "Yig'ish"} className="grid h-7 w-7 place-items-center rounded-full bg-ink-100 text-ink-700 hover:bg-ink-200">
            {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </button>
        </div>
        {!collapsed && <div className="mb-2 px-2.5 text-[10px] font-bold uppercase tracking-widest" style={{ color: t.accent }}>{LABEL[exam]} boshqaruvi</div>}
        {nav}
      </aside>

      {mobileNav && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setMobileNav(false)} />
          <aside className="glass-panel absolute inset-y-0 left-0 flex w-72 flex-col p-4 text-ink-900">
            <div className="flex items-center justify-between pb-4">
              <Logo href="/" />
              <button onClick={() => setMobileNav(false)} className="grid h-9 w-9 place-items-center rounded-full bg-ink-100">
                <X className="h-4 w-4" />
              </button>
            </div>
            {nav}
          </aside>
        </div>
      )}

      <div className={cn("p-3 transition-[padding] duration-200 sm:p-6", collapsed ? "lg:pl-[90px]" : "lg:pl-[240px]")}>
        <header className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button onClick={() => setMobileNav(true)} className="grid h-10 w-10 place-items-center rounded-full bg-white lg:hidden">
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <div className="eyebrow" style={{ color: t.accent }}>{LABEL[exam]} Admin</div>
              <h1 className="mt-1 text-3xl sm:text-4xl">{title}</h1>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="hidden text-sm font-medium text-ink-600 sm:block">{user.email}</span>
            <ThemeToggle />
          </div>
        </header>

        {subTabs.length > 1 && (
          <div className="mb-5 flex gap-1 overflow-x-auto border-b border-ink-200 [scrollbar-width:none]">
            {subTabs.map((k) => (
              <button
                key={k}
                onClick={() => setTab(k)}
                className={cn("-mb-px shrink-0 whitespace-nowrap border-b-2 px-3 py-2.5 text-sm font-bold transition-colors sm:px-4", tab === k ? "text-ink-900" : "border-transparent text-ink-500 hover:text-ink-900")}
                style={tab === k ? { borderColor: t.accent } : undefined}
              >
                {TAB_LABEL[k]}
              </button>
            ))}
          </div>
        )}

        {tab === "dashboard" && <ExamDashboard exam={exam} />}
        {tab === "students" && <StudentsWithPro exam={exam} />}
        {tab === "teachers" && <TeachersAdmin exam={exam} />}
        {tab === "attempts" && <Attempts exam={exam} />}
        {tab === "essays" && <Essays exam={exam} />}
        {tab === "content" && <TestsAdmin exam={exam} openId={openTest} onOpened={clearOpenTest} />}
        {tab === "builtin" && <BuiltInTests exam={exam} onEdit={(id) => { setOpenTest(id); setTab("content"); }} />}
        {tab === "assignments" && <AssignmentsTab exam={exam} />}
        {tab === "videos" && <VideosAdmin exam={exam} />}
        {tab === "materials" && <MaterialsAdmin exam={exam} />}
        {tab === "announcements" && <AnnouncementsAdmin />}
        {tab === "results" && <ResultsAdmin exam={exam} />}
        {tab === "plans" && <PlansAdmin />}
        {tab === "ai" && <div className="space-y-4"><AiSection /><ExamAi exam={exam} /></div>}
        {tab === "roles" && <RolesSection />}
        {tab === "audit" && <AuditSection />}
        {tab === "users" && <UsersSection />}
        {tab === "site" && <><LearningRules/><SiteSettings /></>}
        {tab === "playlist" && <PlaylistAdmin exam={exam} />}
        {tab === "shadowing" && <ShadowingAdmin />}
      </div>
    </div>
  );
}

/** Topshiriqlar: "nechta o'quvchidan nechtasi bajardi" uchun o'quvchilar sonini ham yuklaydi */
function AssignmentsTab({ exam }: { exam: Exam }) {
  const [count, setCount] = useState<number | null>(null);
  useEffect(() => {
    let on = true;
    void supabase()
      .rpc("admin_students", { p_exam: exam })
      .then(({ data }) => on && setCount(((data as Student[]) ?? []).length));
    return () => {
      on = false;
    };
  }, [exam]);
  return <AssignmentsAdmin exam={exam} students={count} />;
}

// ---------------- Boshqaruv paneli ----------------

interface Daily { day: string; attempts: number; active: number; signups: number; ai: number }

/** Oxirgi `days` kun uchun kunlik seriya: urinishlar soni, faol o'quvchilar va ro'yxatdan o'tishlar. */
function buildDaily(attempts: AttemptAll[], students: Student[], days = 30): Daily[] {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  start.setDate(start.getDate() - (days - 1));
  const bucket = new Map<string, { attempts: number; active: Set<string>; signups: number }>();
  for (let i = 0; i < days; i++) {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    bucket.set(dayKey(d.getTime()), { attempts: 0, active: new Set(), signups: 0 });
  }
  for (const a of attempts) {
    const t = a.at ? new Date(a.at).getTime() : NaN;
    if (!Number.isFinite(t)) continue;
    const b = bucket.get(dayKey(t));
    if (b) {
      b.attempts++;
      if (a.user_id) b.active.add(a.user_id);
    }
  }
  for (const s of students) {
    if (!s.created_at) continue;
    const b = bucket.get(dayKey(new Date(s.created_at).getTime()));
    if (b) b.signups++;
  }
  return [...bucket].map(([day, v]) => ({ day, attempts: v.attempts, active: v.active.size, signups: v.signups, ai: 0 }));
}

function useExamData(exam: Exam) {
  const [students, setStudents] = useState<Student[] | null>(null);
  const [daily, setDaily] = useState<(Daily & { label: string })[] | null>(null);
  const [error, setError] = useState(false);
  useEffect(() => {
    let on = true;
    const db = supabase();
    void (async () => {
      const [s, d] = await Promise.all([db.rpc("admin_students", { p_exam: exam }), db.rpc("admin_daily", { p_exam: exam })]);
      if (!on) return;
      if (s.error) return setError(true);
      const list = (s.data as Student[]) ?? [];
      let series = !d.error && Array.isArray(d.data) ? (d.data as Daily[]) : null;
      // Kunlik statistik RPC xato bersa yoki bo'sh qaytsa — urinishlar ro'yxatidan o'zimiz hisoblaymiz
      if (!series?.length) {
        const a = await db.rpc("admin_attempts", { p_exam: exam });
        if (!on) return;
        series = buildDaily(a.error ? [] : ((a.data as AttemptAll[]) ?? []), list);
      }
      setStudents(list);
      setDaily(series.map((x) => ({ ...x, label: shortDay(x.day) })));
    })();
    return () => {
      on = false;
    };
  }, [exam]);
  return { students, daily, error };
}

function PlatformOverview({ daily }: { daily: Daily[] }) {
  const { data, error } = useOverview();
  const [results, setResults] = useState<number | null>(null);
  useEffect(() => {
    let active = true;
    void supabase().from("results").select("id", { count: "exact", head: true })
      .eq("exam", "ielts").then(({ count }) => { if (active) setResults(count); });
    return () => { active = false; };
  }, []);
  const registrations = (data?.daily.length ? data.daily : daily).map((d) => ({
    label: shortDay(d.day), signups: Number(d.signups),
  }));
  return (
    <>
      {error && <ErrorBox text="Umumiy statistikani yuklab bo‘lmadi." />}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat value={data?.users ?? "—"} label="Jami foydalanuvchilar" hint={`Xodimlar: ${data?.staff ?? "—"}`} />
        <Stat value={data?.new_7d ?? "—"} label="Yangi hisoblar" hint="Oxirgi 7 kunda" />
        <Stat value={data?.ai_7d ?? "—"} label="AI so‘rovlari, 7 kunda" hint={`Bugun: ${data?.ai_today ?? "—"}`} />
        <Stat value={data?.tests_ielts ?? "—"} label="Qo‘shilgan testlar" hint="Admin kiritgan IELTS testlari" />
      </div>
      <div className="grid gap-4 lg:grid-cols-4">
        <div className="card min-w-0 p-5 lg:col-span-3">
          <h2 className="text-2xl">Ro‘yxatdan o‘tish</h2>
          <p className="mt-1 text-xs text-ink-500">Oxirgi 30 kun ichida ochilgan hisoblar</p>
          <div className="mt-4 h-48">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={registrations} margin={{ left: -20, right: 8, top: 8 }}>
                <CartesianGrid vertical={false} stroke="var(--color-ink-200)" />
                <XAxis dataKey="label" tick={AXIS} interval={4} />
                <YAxis allowDecimals={false} tick={AXIS} />
                <Tooltip {...TIP} />
                <Area type="monotone" dataKey="signups" name="Yangi hisoblar" stroke="#047857" fill="#047857" fillOpacity={0.15} strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
        <Stat value={results ?? "—"} label="Bosh sahifa natijalari" hint="Natijalarimiz bo‘limidagi jami IELTS yozuvlari" />
      </div>
    </>
  );
}

function ExamDashboard({ exam }: { exam: Exam }) {
  const now = useNow();
  const { students, daily, error } = useExamData(exam);
  const t = THEME[exam];
  if (error) return <ErrorBox text="Ma'lumotni yuklab bo'lmadi." />;
  if (!students || !daily) return <Spinner />;

  const week = now - 7 * 86400000;
  const active = students.filter((r) => r.last_active && new Date(r.last_active).getTime() >= week).length;
  const started = students.filter((r) => Number(r.attempts) > 0).length;
  const withScore = students.filter((r) => r.last_score !== null && r.last_score !== undefined && Number.isFinite(Number(r.last_score)));
  const avg = withScore.length ? withScore.reduce((a, r) => a + Number(r.last_score), 0) / withScore.length : null;
  const top = [...withScore].sort((a, b) => Number(b.best ?? 0) - Number(a.best ?? 0)).slice(0, 5);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat value={students.length} label="Jami o'quvchi" hint={`Shundan ${started} tasi ${LABEL[exam]} mashqi yechgan`} />
        <Stat value={active} label="Faol, 7 kunda" hint={`Oxirgi hafta ${LABEL[exam]} mashqi yechganlar`} />
        <Stat value={students.reduce((a, r) => a + (Number(r.attempts) || 0), 0)} label="Yechilgan mashqlar" hint={`${LABEL[exam]} bo'yicha jami`} />
        <Stat value={fmtScore(avg)} label="O'rtacha band" hint="O'quvchilarning oxirgi natijasi bo'yicha" />
      </div>

      <PlatformOverview daily={daily} />
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="card p-5 sm:p-6">
          <h2 className="text-2xl">Yechilgan mashqlar</h2>
          <p className="mt-1 text-xs text-ink-500">Oxirgi 30 kun, {LABEL[exam]} bo&apos;yicha</p>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={daily} margin={{ left: -20, right: 8, top: 8 }}>
                <CartesianGrid vertical={false} stroke="var(--color-ink-200)" />
                <XAxis dataKey="label" tick={AXIS} tickLine={false} axisLine={false} interval={4} />
                <YAxis allowDecimals={false} tick={AXIS} tickLine={false} axisLine={false} />
                <Tooltip {...TIP} cursor={{ fill: "var(--color-ink-100)" }} />
                <Bar dataKey="attempts" name="Mashqlar" fill={t.accent} radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="card p-5 sm:p-6">
          <h2 className="text-2xl">Faol o&apos;quvchilar</h2>
          <p className="mt-1 text-xs text-ink-500">Oxirgi 30 kun, kuniga nechta o&apos;quvchi mashq yechgan</p>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={daily} margin={{ left: -20, right: 8, top: 8 }}>
                <CartesianGrid vertical={false} stroke="var(--color-ink-200)" />
                <XAxis dataKey="label" tick={AXIS} tickLine={false} axisLine={false} interval={4} />
                <YAxis allowDecimals={false} tick={AXIS} tickLine={false} axisLine={false} />
                <Tooltip {...TIP} />
                <Area type="monotone" dataKey="active" name="Faol o'quvchilar" stroke={t.accent} fill={t.accent} fillOpacity={0.18} strokeWidth={2.5} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="card p-5 sm:p-6">
        <h2 className="text-2xl">Eng yuqori natijalar</h2>
        {top.length === 0 ? (
          <p className="mt-3 text-sm text-ink-600">Hali ball olgan o&apos;quvchi yo&apos;q.</p>
        ) : (
          <ul className="mt-4 space-y-2">
            {top.map((r) => (
              <li key={r.id} className="flex items-center justify-between gap-4 rounded-2xl bg-ink-100 px-4 py-3 text-sm">
                <span className="min-w-0 truncate">
                  <span className="font-bold">{r.name?.trim() || "Ismsiz"}</span> <span className="text-ink-500">{r.email}</span>
                </span>
                <span className="num text-xl">{fmtScore(r.best)}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

// ---------------- Urinishlar ----------------

/** O'quvchilar yozgan insholar va Speaking javoblari: ustoz ochib o'qiydi va baholaydi. */
export function Essays({ exam }: { exam: Exam }) {
  const [rows, setRows] = useState<AttemptAll[] | null>(null);
  const [graded, setGraded] = useState<Set<string>>(new Set());
  const [only, setOnly] = useState<"all" | "todo">("todo");
  const [open, setOpen] = useState<AttemptAll | null>(null);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    let on = true;
    const db = supabase();
    void Promise.all([db.rpc("admin_attempts", { p_exam: exam }), db.from("teacher_feedback").select("student,attempt_id").eq("exam", exam)]).then(([a, f]) => {
      if (!on) return;
      setRows(((a.data as AttemptAll[]) ?? []).filter((r) => r.kind === "writing" || r.kind === "speaking"));
      setGraded(new Set(((f.data as { student: string; attempt_id: string }[]) ?? []).map((x) => `${x.student}:${x.attempt_id}`)));
    });
    return () => {
      on = false;
    };
  }, [exam, tick]);

  if (!rows) return <Spinner />;
  const isDone = (r: AttemptAll) => graded.has(`${r.user_id}:${r.attempt_id}`);
  const shown = rows.filter((r) => only === "all" || !isDone(r)).slice(0, 100);
  return (
    <div className="card p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-3xl">Insho va Speaking ishlari</h2>
          <p className="mt-2 max-w-xl text-sm text-ink-600">O&apos;quvchilar yozgan insholar va Speaking javoblari. Ishni ochib o&apos;qing, AI bahosini ko&apos;ring va o&apos;z bahoyingizni yozing — o&apos;quvchi uni kabinetida ko&apos;radi.</p>
        </div>
        <div className="flex rounded-full bg-ink-100 p-1 text-xs font-bold">
          {([["todo", `Baholanmagan (${rows.filter((r) => !isDone(r)).length})`], ["all", `Hammasi (${rows.length})`]] as const).map(([k, l]) => (
            <button key={k} onClick={() => setOnly(k)} className={cn("rounded-full px-3 py-2", only === k ? "bg-ink-900 text-white" : "text-ink-600")}>{l}</button>
          ))}
        </div>
      </div>
      {shown.length === 0 ? (
        <p className="mt-6 text-sm text-ink-600">{rows.length === 0 ? "Hali hech kim insho yozmagan yoki Speaking topshirmagan." : "Hamma ishlar baholangan."}</p>
      ) : (
        <ul className="mt-4 divide-y divide-ink-100">
          {shown.map((r) => (
            <li key={`${r.user_id}:${r.attempt_id}`}>
              <button onClick={() => setOpen(r)} className="flex w-full flex-wrap items-center gap-3 py-3 text-left hover:bg-ink-100">
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-bold">{r.title}</div>
                  <div className="text-xs text-ink-500">{r.name?.trim() || r.email || "O'quvchi"} · {fmtDate(r.at, true)}</div>
                </div>
                {typeof r.band === "number" && <span className="text-xs text-ink-600">AI: {Number(r.band).toFixed(1)}</span>}
                <span className={cn("chip font-bold", isDone(r) ? "bg-emerald-500/15 text-emerald-700" : "bg-amber-500/20 text-amber-800")}>{isDone(r) ? "Baholangan" : "Kutmoqda"}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {open && (
        <table>
          <tbody>
            <AttemptDetail
              student={open.user_id}
              attempt={open.attempt_id}
              exam={exam}
              name={open.name?.trim() || open.email || "O'quvchi"}
              onClose={() => {
                setOpen(null);
                setTick((t) => t + 1);
              }}
            />
          </tbody>
        </table>
      )}
    </div>
  );
}

interface AttemptAll { user_id: string; email: string | null; name: string | null; attempt_id: string; kind: string; title: string; mode: string | null; score: number | null; total: number | null; band: number | null; at: string }
const ATT_PAGE = 15;
/** Server (grade funksiyasi) yozgan natija — o'quvchi uni o'zgartira olmaydi */
interface Verified { id: string; user_id: string; kind: string; title: string; score: number; total: number; first_try: boolean; created_at: string }
/**
 * O'quvchi brauzeri yozgan urinishga mos server yozuvini topadi: o'sha o'quvchi, o'sha tur, vaqt farqi 5 daqiqagacha.
 * Topilsa va ball bir xil bo'lsa — "tasdiqlangan"; ball farq qilsa — ogohlantirish.
 */
function matchVerified(a: AttemptAll, list: Verified[]): { v: Verified; same: boolean } | null {
  const t = new Date(a.at).getTime();
  let best: Verified | null = null;
  for (const v of list) {
    if (v.user_id !== a.user_id || v.kind !== a.kind) continue;
    const d = Math.abs(new Date(v.created_at).getTime() - t);
    if (d < 5 * 60_000 && (!best || d < Math.abs(new Date(best.created_at).getTime() - t))) best = v;
  }
  return best ? { v: best, same: best.score === a.score && best.total === a.total } : null;
}

function Attempts({ exam }: { exam: Exam }) {
  const [rows, setRows] = useState<AttemptAll[] | null>(null);
  const [error, setError] = useState(false);
  const [q, setQ] = useState("");
  const [kind, setKind] = useState("all");
  const [page, setPage] = useState(0);
  const [verified, setVerified] = useState<Verified[]>([]);
  const [onlyVerified, setOnlyVerified] = useState(false);

  useEffect(() => {
    let on = true;
    const db = supabase();
    void Promise.all([db.rpc("admin_attempts", { p_exam: exam }), db.rpc("admin_verified_attempts", { p_exam: exam })]).then(([a, v]) => {
      if (!on) return;
      if (a.error) setError(true);
      else setRows((a.data as AttemptAll[]) ?? []);
      // Tasdiqlangan natijalar yuklanmasa ham ro'yxat ko'rsatiladi (belgisiz)
      setVerified((v.data as Verified[]) ?? []);
    });
    return () => {
      on = false;
    };
  }, [exam]);

  if (error) return <ErrorBox text="Urinishlarni yuklab bo'lmadi." />;
  if (!rows) return <Spinner />;
  const kinds = [...new Set(rows.map((r) => r.kind))];
  const s = q.trim().toLowerCase();
  const marks = new Map(rows.map((r) => [`${r.user_id}-${r.attempt_id}`, matchVerified(r, verified)]));
  const markOf = (r: AttemptAll) => marks.get(`${r.user_id}-${r.attempt_id}`) ?? null;
  const shown = rows.filter((r) => (kind === "all" || r.kind === kind) && (!s || `${r.name ?? ""} ${r.email ?? ""} ${r.title}`.toLowerCase().includes(s)) && (!onlyVerified || markOf(r)));
  const pages = Math.max(1, Math.ceil(shown.length / ATT_PAGE));
  const cur = Math.min(page, pages - 1);

  return (
    <div className="card p-4 sm:p-6">
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative min-w-56 flex-1">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
          <input value={q} onChange={(e) => { setQ(e.target.value); setPage(0); }} placeholder="O'quvchi yoki test nomi bo'yicha qidirish" className="input pl-11" />
        </div>
        <select value={kind} onChange={(e) => { setKind(e.target.value); setPage(0); }} className="input w-auto">
          <option value="all">Barcha turlar</option>
          {kinds.map((k) => (
            <option key={k} value={k}>{KIND[k] ?? k}</option>
          ))}
        </select>
        {verified.length > 0 && (
          <label className="flex cursor-pointer items-center gap-2 text-sm font-semibold">
            <input type="checkbox" checked={onlyVerified} onChange={(e) => { setOnlyVerified(e.target.checked); setPage(0); }} className="h-4 w-4 accent-[var(--accent)]" />
            Faqat server tasdiqlagan
          </label>
        )}
        <span className="text-sm font-semibold text-ink-500">{shown.length} ta</span>
        <CsvButton
          onClick={() =>
            downloadCsv(`${exam}-urinishlar`, ["Sana", "Ism", "Email", "Test", "Turi", "Rejim", "To'g'ri", "Jami", "Band", "Server tasdig'i", "Server bali", "Birinchi urinish"],
              shown.map((a) => {
                const m = markOf(a);
                return [a.at.slice(0, 10), a.name, a.email, a.title, KIND[a.kind] ?? a.kind, a.mode, a.score, a.total, a.band, m ? (m.same ? "tasdiqlangan" : "ball mos kelmadi") : "", m ? `${m.v.score}/${m.v.total}` : "", m ? (m.v.first_try ? "ha" : "yo'q") : ""];
              }))
          }
        />
      </div>
      {rows.length === 0 ? (
        <p className="mt-6 text-sm text-ink-600">Hali hech kim {LABEL[exam]} mashqi yechmagan. Hisobga kirgan o&apos;quvchilar mashq yechganda shu yerda ko&apos;rinadi.</p>
      ) : (
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[900px] text-left text-sm">
            <thead className="text-xs font-bold uppercase tracking-wider text-ink-500">
              <tr>
                <th className="px-3 py-2">Sana</th>
                <th className="px-3 py-2">O&apos;quvchi</th>
                <th className="px-3 py-2">Test</th>
                <th className="px-3 py-2">Turi</th>
                <th className="px-3 py-2 text-right">Natija</th>
                <th className="px-3 py-2">Server tekshiruvi</th>
              </tr>
            </thead>
            <tbody>
              {shown.slice(cur * ATT_PAGE, cur * ATT_PAGE + ATT_PAGE).map((a) => (
                <tr key={`${a.user_id}-${a.attempt_id}`} className="border-t-2 border-ink-100">
                  <td className="whitespace-nowrap px-3 py-2.5 text-ink-600">{fmtDate(a.at, true)}</td>
                  <td className="px-3 py-2.5">
                    <div className="font-bold">{a.name?.trim() || "Ismsiz"}</div>
                    <div className="text-xs text-ink-500">{a.email}</div>
                  </td>
                  <td className="px-3 py-2.5">{a.title}</td>
                  <td className="whitespace-nowrap px-3 py-2.5 text-ink-600">
                    {KIND[a.kind] ?? a.kind}
                    {a.mode === "exam" ? " · imtihon" : ""}
                  </td>
                  <td className="whitespace-nowrap px-3 py-2.5 text-right font-bold">
                    {a.band !== null ? `Band ${Number(a.band).toFixed(1)}` : a.total ? `${a.score}/${a.total}` : "—"}
                  </td>
                  <td className="whitespace-nowrap px-3 py-2.5 text-xs font-bold">
                    {(() => {
                      const m = markOf(a);
                      if (!m) return <span className="font-medium text-ink-400" title="Bu natijani o'quvchining brauzeri hisoblagan; server yozuvi yo'q">—</span>;
                      if (!m.same) return <span className="rounded-full bg-red-500/15 px-2.5 py-1 text-red-700" title="O'quvchi tomonidagi ball server hisoblagan balldan farq qiladi">Mos kelmadi · server: {m.v.score}/{m.v.total}</span>;
                      return (
                        <span className="rounded-full bg-emerald-500/15 px-2.5 py-1 text-emerald-700" title={m.v.first_try ? "Server tekshirgan, birinchi urinish" : "Server tekshirgan; o'quvchi bu test javoblarini avval ko'rgan (mashqda tekshirgan yoki qayta topshirgan)"}>
                          ✓ {m.v.score}/{m.v.total}{m.v.first_try ? "" : " · qayta"}
                        </span>
                      );
                    })()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {shown.length === 0 && <p className="px-3 py-6 text-sm text-ink-600">Hech narsa topilmadi.</p>}
        </div>
      )}
      <Pager page={cur} pages={pages} onPage={setPage} />
    </div>
  );
}

// ---------------- AI nazorati ----------------

function ExamAi({ exam }: { exam: Exam }) {
  const { students, daily, error } = useExamData(exam);
  const [limit] = useAiLimit();
  if (error) return <ErrorBox text="Ma'lumotni yuklab bo'lmadi." />;
  if (!students || !daily) return <Spinner />;
  const today = daily[daily.length - 1]?.ai ?? 0;
  const week = daily.slice(-7).reduce((a, x) => a + x.ai, 0);
  const month = daily.reduce((a, x) => a + x.ai, 0);
  const top = students.filter((u) => u.ai_requests > 0).sort((a, b) => b.ai_requests - a.ai_requests).slice(0, 10);

  return (
    <div className="space-y-4">
      <p className="text-sm text-ink-600">AI so&apos;rovlari imtihon bo&apos;yicha ajratilmaydi: bu yerda barcha o&apos;quvchilarning umumiy sarfi ko&apos;rsatilgan.</p>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat value={today} label="Bugun" hint="AI ga yuborilgan so'rovlar" />
        <Stat value={week} label="7 kunda" hint="Oxirgi hafta" />
        <Stat value={month} label="30 kunda" hint="Oxirgi oy" />
        <Stat value={limit ?? "…"} label="Kunlik limit" hint="Bir o'quvchiga" />
      </div>
      <div className="card p-5 sm:p-6">
        <h2 className="text-2xl">AI so&apos;rovlari</h2>
        <p className="mt-1 text-xs text-ink-500">Oxirgi 30 kun, kuniga</p>
        <div className="mt-4 h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={daily} margin={{ left: -20, right: 8, top: 8 }}>
              <CartesianGrid vertical={false} stroke="var(--color-ink-200)" />
              <XAxis dataKey="label" tick={AXIS} tickLine={false} axisLine={false} interval={4} />
              <YAxis allowDecimals={false} tick={AXIS} tickLine={false} axisLine={false} />
              <Tooltip {...TIP} cursor={{ fill: "var(--color-ink-100)" }} />
              <Bar dataKey="ai" name="So'rovlar" fill="#ff7a5f" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
      <div className="card p-5 sm:p-6">
        <h2 className="text-2xl">Eng ko&apos;p foydalanganlar</h2>
        {top.length === 0 ? (
          <p className="mt-3 text-sm text-ink-600">Hali hech kim AI dan foydalanmagan.</p>
        ) : (
          <ul className="mt-4 space-y-2">
            {top.map((u) => (
              <li key={u.id} className="flex items-center justify-between gap-4 rounded-2xl bg-ink-100 px-4 py-3 text-sm">
                <span className="min-w-0 truncate">
                  <span className="font-bold">{u.name?.trim() || "Ismsiz"}</span> <span className="text-ink-500">{u.email}</span>
                </span>
                <span className="num text-xl">{u.ai_requests}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

// ---------------- O'quvchilar va statistika ----------------

/** Admin ko'rinishi: tepada ID bo'yicha Pro berish, pastda ro'yxat (Pro o'zgarsa, ro'yxat yangilanadi) */
function StudentsWithPro({ exam }: { exam: Exam }) {
  const [tick, setTick] = useState(0);
  return (
    <div className="space-y-4">
      <ProGrant onChanged={() => setTick((t) => t + 1)} />
      <Students key={tick} exam={exam} />
    </div>
  );
}

/** `teacher` — o'qituvchi ko'rinishi: faqat biriktirilgan o'quvchilar (buni baza hal qiladi), matnlar shunga mos. */
export function Students({ exam, teacher }: { exam: Exam; teacher?: boolean }) {
  const now = useNow();
  const [rows, setRows] = useState<Student[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [open, setOpen] = useState<string | null>(null);
  const [q, setQ] = useState("");

  useEffect(() => {
    let on = true;
    void supabase()
      .rpc("admin_students", { p_exam: exam })
      .then(({ data, error }) => {
        if (!on) return;
        if (error) setError("Ro'yxatni yuklab bo'lmadi.");
        else setRows((data as Student[]) ?? []);
      });
    return () => {
      on = false;
    };
  }, [exam]);

  if (error) return <p className="card p-6 text-sm font-medium text-red-700">{error}</p>;
  if (!rows) return <div className="card grid h-40 place-items-center"><Loader2 className="h-5 w-5 animate-spin text-ink-500" /></div>;

  const week = now - 7 * 86400000;
  const active = rows.filter((r) => r.last_active && new Date(r.last_active).getTime() >= week).length;
  const withScore = rows.filter((r) => r.last_score !== null);
  const avg = withScore.length ? withScore.reduce((a, r) => a + Number(r.last_score), 0) / withScore.length : null;
  const stats: [string, string, string][] = [
    [String(rows.length), teacher ? "O'quvchilarim" : "Jami o'quvchi", teacher ? "Sizga biriktirilganlar" : "Ro'yxatdan o'tganlar"],
    [String(active), "Shu hafta faol", `Oxirgi 7 kunda ${LABEL[exam]} mashqi yechganlar`],
    [String(rows.reduce((a, r) => a + r.attempts, 0)), "Yechilgan mashqlar", `${LABEL[exam]} bo'yicha jami`],
    [fmtScore(avg), "O'rtacha ball", "O'quvchilarning oxirgi natijasi bo'yicha"],
  ];
  const shown = rows.filter((r) => !q.trim() || `${r.name ?? ""} ${r.email ?? ""} ${r.no ?? ""}`.toLowerCase().includes(q.trim().toLowerCase()));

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
          <CsvButton
            onClick={() =>
              downloadCsv(`${exam}-oquvchilar`, ["Ism", "Email", "Ro'yxatdan o'tgan", "Oxirgi faollik", "Mashqlar", "Oxirgi ball", "Eng yuqori ball", "AI so'rovlar"],
                shown.map((r) => [r.name, r.email, r.created_at.slice(0, 10), r.last_active?.slice(0, 10), r.attempts, r.last_score, r.best, r.ai_requests]))
            }
          />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ism, email yoki ID bo'yicha qidirish" className="input max-w-xs" />
        </div>

        {rows.length === 0 ? (
          <p className="mt-6 text-sm text-ink-600">{teacher ? "Sizga hali o'quvchi biriktirilmagan. Buni admin qiladi." : "Hali hech kim ro'yxatdan o'tmagan."}</p>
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
                  {!teacher && <th className="px-3 py-2">Pro</th>}
                  <th className="w-8" />
                </tr>
              </thead>
              <tbody>
                {shown.map((r) => (
                  <StudentRow key={r.id} r={r} exam={exam} teacher={teacher} open={open === r.id} onToggle={() => setOpen(open === r.id ? null : r.id)} />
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

function LearningStudent({id}:{id:string}){
 const [info,set]=useState<Record<string,string>|null>(null);
 useEffect(()=>{let active=true;void supabase().rpc("learning_student",{student:id}).then(({data})=>{if(active)set(data)});return()=>{active=false}},[id]);
 if(!info)return null;
 return <p className="mb-3 text-sm">Reading {info.reading??"—"} · Listening {info.listening??"—"} · {info.minutes??"—"} daq · Telegram {info.telegram??"—"} · Maqsad {info.target??"—"} · Imtihon {info.date??"—"} · Pro {info.pro?.slice(0,10)??"—"}</p>
}
function StudentRow({ r, exam, teacher, open, onToggle }: { r: Student; exam: Exam; teacher?: boolean; open: boolean; onToggle: () => void }) {
  const [attempts, setAttempts] = useState<AttemptRow[] | null>(null);
  const [detail, setDetail] = useState<string | null>(null);

  useEffect(() => {
    if (!open || attempts) return;
    let on = true;
    void supabase()
      .rpc("admin_student_attempts", { student: r.id, p_exam: exam })
      .then(({ data }) => on && setAttempts((data as AttemptRow[]) ?? []));
    return () => {
      on = false;
    };
  }, [open, attempts, r.id, exam]);

  return (
    <>
      <tr onClick={onToggle} className="cursor-pointer border-t-2 border-ink-100 transition-colors hover:bg-ink-100">
        <td className="px-3 py-3">
          <div className="font-bold">{r.name?.trim() || "Ismsiz"}</div>
          <div className="text-xs text-ink-500">{r.email}{r.no ? ` · ID ${r.no}` : ""}</div>
        </td>
        <td className="whitespace-nowrap px-3 py-3 text-ink-600">{fmtDate(r.created_at, true)}</td>
        <td className="whitespace-nowrap px-3 py-3 text-ink-600">{r.last_active ? fmtDate(r.last_active, true) : "—"}</td>
        <td className="px-3 py-3 text-right font-semibold">{r.attempts}</td>
        <td className="px-3 py-3 text-right font-semibold">{fmtScore(r.last_score)}</td>
        <td className="px-3 py-3 text-right font-semibold">{fmtScore(r.best)}</td>
        <td className="px-3 py-3 text-right text-ink-600">{r.ai_requests}</td>
        {!teacher && (
          <td className="px-3 py-3" onClick={(e) => e.stopPropagation()}>
<span className={cn("chip font-bold", r.premium ? "bg-amber-500/25 text-amber-800" : "bg-ink-100 text-ink-600")}>{r.premium ? "Pro" : "Oddiy"}</span>
          </td>
        )}
        <td className="px-1 py-3 text-ink-500">
          <ChevronDown className={cn("h-4 w-4 transition-transform", open && "rotate-180")} />
        </td>
      </tr>
      {detail && <AttemptDetail student={r.id} attempt={detail} exam={exam} name={r.name?.trim() || r.email || "O'quvchi"} onClose={() => setDetail(null)} />}
      {open && (
        <tr>
          <td colSpan={9} className="px-3 pb-4">
            <div className="rounded-2xl bg-ink-100 p-4">
              {!teacher&&<LearningStudent id={r.id}/>}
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
                        {(a.kind === "writing" || a.kind === "speaking") && (
                          <button type="button" onClick={() => setDetail(a.id)} className="mr-3 text-xs font-bold text-brand-600 underline-offset-4 hover:underline">
                            Ishni ko&apos;rish
                          </button>
                        )}
                        <span className="font-bold text-ink-900">
                          {a.band !== undefined ? `Band ${Number(a.band).toFixed(1)}` : a.total ? `${a.score}/${a.total}` : "—"}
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

// ---------------- O'quvchi ishi: esse yoki Speaking javoblari ----------------

interface Detail {
  kind: string;
  title: string;
  band?: number;
  at: number;
  essay?: string;
  feedback?: {
    overall?: number;
    summary?: string;
    criteria?: Record<string, { band: number; comment: string }>;
    strengths?: string[];
    improvements?: string[];
    answers?: { transcript: string; comment: string }[];
  };
}
const CRIT: Record<string, string> = {
  task: "Task Achievement / Response", coherence: "Coherence & Cohesion", lexical: "Lexical Resource", grammar: "Grammar",
  fluency: "Fluency & Coherence", pronunciation: "Pronunciation",
};

function AttemptDetail({ student, attempt, exam, name, onClose }: { student: string; attempt: string; exam: Exam; name: string; onClose: () => void }) {
  /** undefined = yuklanmoqda, null = topilmadi */
  const [d, setD] = useState<Detail | null | undefined>(undefined);
  useEffect(() => {
    let on = true;
    void supabase()
      .rpc("admin_attempt_detail", { student, attempt, p_exam: exam })
      .then(({ data }) => on && setD((data as Detail | null) ?? null));
    return () => {
      on = false;
    };
  }, [student, attempt, exam]);

  const f = d?.feedback;
  return (
    <tr>
      <td colSpan={9} className="p-0">
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-3 sm:p-6" onClick={onClose}>
          <div className="card flex max-h-full w-full max-w-3xl flex-col overflow-hidden" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between gap-4 border-b-2 border-ink-200 p-5">
              <div className="min-w-0">
                <div className="eyebrow text-ink-500">{name}</div>
                <h3 className="plain-heading mt-1 truncate text-xl">{d?.title ?? "Yuklanmoqda..."}</h3>
                {d && <div className="mt-1 text-xs text-ink-500">{fmtDate(d.at, true)}{typeof d.band === "number" ? ` · AI bahosi: Band ${Number(d.band).toFixed(1)}` : ""}</div>}
              </div>
              <button onClick={onClose} className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-ink-100 hover:bg-ink-200">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-4 overflow-y-auto p-5">
              {d === undefined && <Loader2 className="h-5 w-5 animate-spin text-ink-500" />}
              {d === null && <p className="text-sm text-ink-600">Bu ish topilmadi.</p>}
              {d?.essay && (
                <div>
                  <div className="text-sm font-bold">O&apos;quvchi yozgan matn</div>
                  <p className="mt-2 whitespace-pre-line rounded-2xl bg-ink-100 p-4 font-serif text-[15px] leading-relaxed">{d.essay}</p>
                </div>
              )}
              {f?.answers && f.answers.length > 0 && (
                <div>
                  <div className="text-sm font-bold">Speaking javoblari (AI matnga aylantirgan)</div>
                  <ul className="mt-2 space-y-2">
                    {f.answers.map((a, i) => (
                      <li key={i} className="rounded-2xl bg-ink-100 p-4 text-sm leading-relaxed">
                        <p className="font-serif italic">{a.transcript ? `“${a.transcript}”` : "(nutq eshitilmadi)"}</p>
                        {a.comment && <p className="mt-1 text-ink-600">{a.comment}</p>}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {f?.summary && (
                <div>
                  <div className="text-sm font-bold">AI xulosasi</div>
                  <p className="mt-1 text-sm leading-relaxed text-ink-700">{f.summary}</p>
                </div>
              )}
              {f?.criteria && (
                <div className="grid gap-2 sm:grid-cols-2">
                  {Object.entries(f.criteria).map(([k, c]) => (
                    <div key={k} className="rounded-2xl bg-ink-100 p-4">
                      <div className="flex items-baseline justify-between gap-3">
                        <span className="text-sm font-bold">{CRIT[k] ?? k}</span>
                        <span className="num text-2xl">{Number(c.band).toFixed(1)}</span>
                      </div>
                      <p className="mt-2 text-sm leading-relaxed text-ink-700">{c.comment}</p>
                    </div>
                  ))}
                </div>
              )}
              {f?.improvements && f.improvements.length > 0 && (
                <div>
                  <div className="text-sm font-bold">AI tavsiyalari</div>
                  <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-ink-700">
                    {f.improvements.map((t) => (
                      <li key={t}>{t.replace(/\*\*/g, "")}</li>
                    ))}
                  </ul>
                </div>
              )}
              {d && !d.essay && !f && <p className="text-sm text-ink-600">Bu urinish uchun matn yoki AI bahosi saqlanmagan.</p>}
              {d && <TeacherNote student={student} attempt={attempt} exam={exam} title={d.title} />}
            </div>
          </div>
        </div>
      </td>
    </tr>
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
          <input required maxLength={20} placeholder={"8.0"} className="input mt-1" {...field("score")} />
        </label>
        <label className="block">
          <span className="text-xs font-bold text-ink-600">Bo&apos;limlar bo&apos;yicha</span>
          <input maxLength={120} placeholder={"L 8.5 · R 8.0 · W 7.0 · S 7.5"} className="input mt-1" {...field("detail")} />
        </label>
        <label className="block">
          <span className="text-xs font-bold text-ink-600">O&apos;sish</span>
          <input maxLength={120} placeholder={"3 oyda 6.5 → 8.0"} className="input mt-1" {...field("progress")} />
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
          <input type="checkbox" checked={form.published} onChange={(e) => setForm({ ...form, published: e.target.checked })} className="h-4 w-4 accent-[var(--accent)]" />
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
