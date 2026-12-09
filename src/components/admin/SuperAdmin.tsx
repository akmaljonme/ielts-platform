"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Activity, Ban, BarChart3, Bot, ChevronLeft, Crown, Palette, ChevronRight, ExternalLink, LayoutDashboard, Loader2, LogOut, Megaphone, Menu, ScrollText, Search, ShieldCheck, Users, X,
} from "lucide-react";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { signOut, supabase, useUser } from "@/lib/account";
import { ROLE_HOME, ROLE_LABEL, useRole, type Role } from "@/lib/admin";
import { cn, fmtDate } from "@/lib/utils";
import { Logo } from "../Logo";
import { ThemeToggle } from "../ThemeToggle";
import { AiLimitEditor, AnnouncementsAdmin, CsvButton, downloadCsv, useAiLimit } from "./AdminExtras";
import { PlansAdmin } from "./PlansAdmin";
import { ProGrant } from "./ProGrant";
import { SiteSettings } from "./SiteSettings";

type Section = "dashboard" | "users" | "pro" | "site" | "announcements" | "roles" | "ai" | "audit";
const NAV: { key: Section; label: string; icon: typeof Users }[] = [
  { key: "dashboard", label: "Boshqaruv paneli", icon: LayoutDashboard },
  { key: "users", label: "Foydalanuvchilar", icon: Users },
  { key: "pro", label: "Pro berish", icon: Crown },
  { key: "site", label: "Sayt sozlamalari", icon: Palette },
  { key: "announcements", label: "E'lonlar", icon: Megaphone },
  { key: "roles", label: "Rollar va ruxsatlar", icon: ShieldCheck },
  { key: "ai", label: "AI nazorati", icon: Bot },
  { key: "audit", label: "Audit jurnali", icon: ScrollText },
];

interface Overview {
  users: number; new_7d: number; staff: number; active_7d: number;
  attempts_ielts: number; attempts_sat: number; tests_ielts: number; tests_sat: number; results: number;
  ai_today: number; ai_7d: number;
  daily: { day: string; signups: number; ai: number; ielts: number; sat: number }[];
}
interface UserRow {
  id: string; email: string | null; name: string | null; created_at: string; role: Role | "student"; banned: boolean;
  last_sign_in: string | null; ielts_attempts: number; sat_attempts: number; ai_requests: number;
}

export function SuperAdmin() {
  const router = useRouter();
  const user = useUser();
  const role = useRole();
  const [section, setSection] = useState<Section>("dashboard");
  const [collapsed, setCollapsed] = useState(false);
  const [mobileNav, setMobileNav] = useState(false);

  useEffect(() => {
    if (user === null) router.replace("/admin");
  }, [user, router]);

  if (!user || role === undefined)
    return (
      <div className="grid min-h-screen place-items-center">
        <Loader2 className="h-6 w-6 animate-spin text-ink-500" />
      </div>
    );

  if (role !== "super_admin")
    return (
      <div className="mx-auto flex min-h-screen max-w-md flex-col justify-center p-4">
        <div className="card p-8">
          <h1 className="text-4xl">Ruxsat yo&apos;q</h1>
          <p className="mt-3 text-sm text-ink-600">{user.email} hisobi Super Admin emas.</p>
          <div className="mt-6 flex flex-wrap gap-2">
            {role && ROLE_HOME[role] && <Link href={ROLE_HOME[role]!} className="btn-primary">O&apos;z panelimga o&apos;tish</Link>}
            <button onClick={() => void signOut()} className="btn-secondary">Chiqish</button>
          </div>
        </div>
      </div>
    );

  const title = NAV.find((n) => n.key === section)!.label;
  const nav = (
    <>
      <nav className="flex-1 space-y-1">
        {NAV.map((n) => (
          <button
            key={n.key}
            onClick={() => {
              setSection(n.key);
              setMobileNav(false);
            }}
            title={n.label}
            className={cn("flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-semibold transition-colors", section === n.key ? "bg-ink-900 text-white" : "text-ink-600 hover:bg-ink-100 hover:text-ink-900")}
          >
            <n.icon className="h-[18px] w-[18px] shrink-0" />
            {!collapsed && <span className="truncate">{n.label}</span>}
          </button>
        ))}
        <div className={cn("pt-4 text-[11px] font-bold uppercase tracking-widest text-ink-400", collapsed ? "text-center" : "px-3")}>{collapsed ? "·" : "Panellar"}</div>
        {(["sat", "ielts"] as const).map((e) => (
          <Link key={e} href={`/admin/${e}`} title={`${e.toUpperCase()} boshqaruvi`} className="flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-semibold text-ink-600 transition-colors hover:bg-ink-100 hover:text-ink-900">
            <ExternalLink className="h-[18px] w-[18px] shrink-0" />
            {!collapsed && <span>{e.toUpperCase()} boshqaruvi</span>}
          </Link>
        ))}
      </nav>
      <button onClick={() => void signOut()} title="Chiqish" className="flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-semibold text-ink-600 transition-colors hover:bg-ink-100 hover:text-ink-900">
        <LogOut className="h-[18px] w-[18px] shrink-0" />
        {!collapsed && "Chiqish"}
      </button>
    </>
  );

  return (
    <div className="min-h-screen">
      {/* Yon panel (kompyuter) */}
      <aside className={cn("fixed inset-y-3 left-3 z-30 hidden flex-col rounded-[28px] border border-ink-200 bg-white p-3 text-ink-900 transition-[width] duration-200 lg:flex", collapsed ? "w-[68px]" : "w-60")}>
        <div className={cn("flex items-center pb-4 pt-2", collapsed ? "justify-center" : "justify-between pl-3")}>
          {!collapsed && <Logo href="/" />}
          <button onClick={() => setCollapsed(!collapsed)} title={collapsed ? "Yoyish" : "Yig'ish"} className="grid h-9 w-9 place-items-center rounded-full bg-ink-100 text-ink-700 hover:bg-ink-200">
            {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </button>
        </div>
        {nav}
      </aside>

      {/* Yon panel (telefon) */}
      {mobileNav && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setMobileNav(false)} />
          <aside className="absolute inset-y-0 left-0 flex w-72 flex-col bg-white p-4 text-ink-900">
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

      <div className={cn("p-3 transition-[padding] duration-200 sm:p-6", collapsed ? "lg:pl-[104px]" : "lg:pl-[276px]")}>
        <header className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button onClick={() => setMobileNav(true)} className="grid h-10 w-10 place-items-center rounded-full bg-white lg:hidden">
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <div className="eyebrow text-ink-500">Super Admin</div>
              <h1 className="mt-1 text-4xl sm:text-5xl">{title}</h1>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="hidden text-sm font-medium text-ink-600 sm:block">{user.email}</span>
            <ThemeToggle />
          </div>
        </header>

        {section === "dashboard" && <Dashboard />}
        {section === "users" && <UsersSection />}
        {section === "pro" && (
          <div className="space-y-4">
            <ProGrant />
            <PlansAdmin />
          </div>
        )}
        {section === "site" && <SiteSettings />}
        {section === "announcements" && <AnnouncementsAdmin />}
        {section === "roles" && <RolesSection />}
        {section === "ai" && <AiSection />}
        {section === "audit" && <AuditSection />}
      </div>
    </div>
  );
}

// ---------------- Umumiy bo'laklar ----------------

export function Spinner() {
  return (
    <div className="card grid h-40 place-items-center">
      <Loader2 className="h-5 w-5 animate-spin text-ink-500" />
    </div>
  );
}
export function ErrorBox({ text }: { text: string }) {
  return <p className="card p-6 text-sm font-medium text-red-700">{text}</p>;
}
export function Stat({ value, label, hint }: { value: string | number; label: string; hint: string }) {
  return (
    <div className="card p-5">
      <div className="num text-5xl">{value}</div>
      <div className="mt-3 text-sm font-bold">{label}</div>
      <div className="mt-0.5 text-xs text-ink-500">{hint}</div>
    </div>
  );
}
export function Pager({ page, pages, onPage }: { page: number; pages: number; onPage: (p: number) => void }) {
  if (pages <= 1) return null;
  return (
    <div className="mt-4 flex items-center justify-end gap-2 text-sm font-semibold">
      <button disabled={page === 0} onClick={() => onPage(page - 1)} className="btn-secondary btn-sm">
        <ChevronLeft className="h-3.5 w-3.5" /> Oldingi
      </button>
      <span className="px-2 text-ink-600">
        {page + 1} / {pages}
      </span>
      <button disabled={page >= pages - 1} onClick={() => onPage(page + 1)} className="btn-secondary btn-sm">
        Keyingi <ChevronRight className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
function Confirm({ title, text, action, danger, onYes, onNo }: { title: string; text: string; action: string; danger?: boolean; onYes: () => void; onNo: () => void }) {
  return (
    <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-4" onClick={onNo}>
      <div className="card w-full max-w-md p-7" onClick={(e) => e.stopPropagation()}>
        <h3 className="text-3xl">{title}</h3>
        <p className="mt-3 text-sm leading-relaxed text-ink-700">{text}</p>
        <div className="mt-6 flex justify-end gap-2">
          <button onClick={onNo} className="btn-secondary">Bekor qilish</button>
          <button onClick={onYes} className={danger ? "btn bg-amber-500 text-white hover:bg-red-400" : "btn-primary"}>{action}</button>
        </div>
      </div>
    </div>
  );
}
/** "2026-12-09" -> "9.12" (kun oyi). Noto'g'ri/bo'sh qiymat diagrammani yiqitmasin. */
export const shortDay = (d: string | null | undefined) => (d && d.length >= 10 ? `${Number(d.slice(8))}.${d.slice(5, 7)}` : "");
/** Mahalliy vaqt bo'yicha "YYYY-MM-DD" kaliti */
export const dayKey = (t: number) => {
  const d = new Date(t);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
export const AXIS = { fontSize: 11, fill: "var(--color-ink-500)" };
export const TIP = { contentStyle: { background: "var(--surface)", border: "none", borderRadius: 14, fontSize: 12, color: "var(--color-ink-900)" }, labelStyle: { fontWeight: 700 } };

/** RPC maydonlari yetishmasa ham sahifa yiqilmasin: hamma sonni 0, kunlikni massivga keltiramiz. */
function normalizeOverview(o: Partial<Overview> | null | undefined): Overview {
  const num = (v: unknown) => {
    const n = Number(v);
    return Number.isFinite(n) ? n : 0;
  };
  return {
    users: num(o?.users), new_7d: num(o?.new_7d), staff: num(o?.staff), active_7d: num(o?.active_7d),
    attempts_ielts: num(o?.attempts_ielts), attempts_sat: num(o?.attempts_sat),
    tests_ielts: num(o?.tests_ielts), tests_sat: num(o?.tests_sat), results: num(o?.results),
    ai_today: num(o?.ai_today), ai_7d: num(o?.ai_7d),
    daily: Array.isArray(o?.daily) ? o.daily.map((x) => ({ day: String(x?.day ?? ""), signups: num(x?.signups), ai: num(x?.ai), ielts: num(x?.ielts), sat: num(x?.sat) })) : [],
  };
}

/** Zaxira: sa_overview yiqilsa, foydalanuvchilar ro'yxati va urinishlardan ko'rsatkichlarni o'zimiz yig'amiz. */
async function overviewFallback(): Promise<Overview | null> {
  const db = supabase();
  const [u, ai, as, ti, ts, res] = await Promise.all([
    db.rpc("sa_users"),
    db.rpc("admin_attempts", { p_exam: "ielts" }),
    db.rpc("admin_attempts", { p_exam: "sat" }),
    db.from("custom_tests").select("id", { count: "exact", head: true }).eq("exam", "ielts"),
    db.from("custom_tests").select("id", { count: "exact", head: true }).eq("exam", "sat"),
    db.from("results").select("id", { count: "exact", head: true }),
  ]);
  if (u.error) return null;
  const users = ((u.data as UserRow[]) ?? []).map((r) => ({
    ...r,
    ielts_attempts: Number(r.ielts_attempts) || 0,
    sat_attempts: Number(r.sat_attempts) || 0,
  }));
  const DAYS = 30;
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  start.setDate(start.getDate() - (DAYS - 1));
  const bucket = new Map<string, { signups: number; ielts: number; sat: number }>();
  for (let i = 0; i < DAYS; i++) {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    bucket.set(dayKey(d.getTime()), { signups: 0, ielts: 0, sat: 0 });
  }
  for (const r of users) {
    if (!r.created_at) continue;
    const b = bucket.get(dayKey(new Date(r.created_at).getTime()));
    if (b) b.signups++;
  }
  const addAttempts = (rows: unknown, key: "ielts" | "sat") => {
    for (const a of (Array.isArray(rows) ? rows : []) as { at?: string }[]) {
      const t = a.at ? new Date(a.at).getTime() : NaN;
      if (!Number.isFinite(t)) continue;
      const b = bucket.get(dayKey(t));
      if (b) b[key]++;
    }
  };
  addAttempts(ai.data, "ielts");
  addAttempts(as.data, "sat");
  const week = Date.now() - 7 * 86400000;
  const since = (v: string | null | undefined) => !!v && new Date(v).getTime() >= week;
  return {
    users: users.length,
    new_7d: users.filter((r) => since(r.created_at)).length,
    staff: users.filter((r) => r.role !== "student").length,
    active_7d: users.filter((r) => since(r.last_sign_in)).length,
    attempts_ielts: users.reduce((n, r) => n + r.ielts_attempts, 0),
    attempts_sat: users.reduce((n, r) => n + r.sat_attempts, 0),
    tests_ielts: ti.error ? 0 : (ti.count ?? 0),
    tests_sat: ts.error ? 0 : (ts.count ?? 0),
    results: res.error ? 0 : (res.count ?? 0),
    ai_today: 0,
    ai_7d: 0,
    daily: [...bucket].map(([day, v]) => ({ day, ...v, ai: 0 })),
  };
}

function useOverview() {
  const [data, setData] = useState<Overview | null>(null);
  const [error, setError] = useState(false);
  useEffect(() => {
    let on = true;
    void (async () => {
      const { data: raw, error: rpcError } = await supabase().rpc("sa_overview");
      if (!on) return;
      if (!rpcError && raw) {
        const o = normalizeOverview(raw as Partial<Overview>);
        // Kunlik qatorlar bo'sh bo'lsa-yu faollik bo'lsa — grafikni zaxira manbadan to'ldiramiz
        if (o.daily.length === 0 && o.users > 0) {
          const f = await overviewFallback();
          if (!on) return;
          if (f) return setData({ ...o, daily: f.daily });
        }
        return setData(o);
      }
      const f = await overviewFallback();
      if (!on) return;
      if (f) setData(f);
      else setError(true);
    })();
    return () => {
      on = false;
    };
  }, []);
  return { data, error };
}

// ---------------- Boshqaruv paneli ----------------

function Dashboard() {
  const { data: d, error } = useOverview();
  if (error) return <ErrorBox text="Ma'lumotni yuklab bo'lmadi." />;
  if (!d) return <Spinner />;
  const daily = d.daily.map((x) => ({ ...x, label: shortDay(x.day) }));
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat value={d.users} label="Jami foydalanuvchi" hint={`Shundan ${d.staff} tasi xodim (admin, o'qituvchi)`} />
        <Stat value={d.new_7d} label="Yangi, 7 kunda" hint="Oxirgi hafta ro'yxatdan o'tganlar" />
        <Stat value={d.active_7d} label="Faol, 7 kunda" hint="Oxirgi hafta mashq yechganlar" />
        <Stat value={d.ai_7d} label="AI so'rovlar, 7 kunda" hint={`Bugun: ${d.ai_today}`} />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="card p-5 sm:p-6">
          <h2 className="text-2xl">Ro&apos;yxatdan o&apos;tish</h2>
          <p className="mt-1 text-xs text-ink-500">Oxirgi 30 kun, kuniga nechta yangi hisob</p>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={daily} margin={{ left: -20, right: 8, top: 8 }}>
                <CartesianGrid vertical={false} stroke="var(--color-ink-200)" />
                <XAxis dataKey="label" tick={AXIS} tickLine={false} axisLine={false} interval={4} />
                <YAxis allowDecimals={false} tick={AXIS} tickLine={false} axisLine={false} />
                <Tooltip {...TIP} />
                <Area type="monotone" dataKey="signups" name="Yangi hisoblar" stroke="#0f7b6c" fill="#0f7b6c" fillOpacity={0.18} strokeWidth={2.5} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="card p-5 sm:p-6">
          <h2 className="text-2xl">Yechilgan mashqlar</h2>
          <p className="mt-1 text-xs text-ink-500">Oxirgi 30 kun, imtihon bo&apos;yicha</p>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={daily} margin={{ left: -20, right: 8, top: 8 }}>
                <CartesianGrid vertical={false} stroke="var(--color-ink-200)" />
                <XAxis dataKey="label" tick={AXIS} tickLine={false} axisLine={false} interval={4} />
                <YAxis allowDecimals={false} tick={AXIS} tickLine={false} axisLine={false} />
                <Tooltip {...TIP} cursor={{ fill: "var(--color-ink-100)" }} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="ielts" name="IELTS" stackId="a" fill="#0f7b6c" radius={[0, 0, 0, 0]} />
                <Bar dataKey="sat" name="SAT" stackId="a" fill="#0c6457" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Stat value={d.attempts_ielts} label="IELTS mashqlari" hint="Hisobga kirgan o'quvchilar yechgani, jami" />
        <Stat value={d.attempts_sat} label="SAT mashqlari" hint="Hisobga kirgan o'quvchilar yechgani, jami" />
        <Stat value={d.tests_ielts + d.tests_sat} label="Qo'shilgan testlar" hint={`IELTS ${d.tests_ielts} · SAT ${d.tests_sat} (admin panel orqali)`} />
        <Stat value={d.results} label="Bosh sahifa natijalari" hint={'"Natijalarimiz" bo\'limidagi yozuvlar'} />
      </div>
    </div>
  );
}

// ---------------- Foydalanuvchilar ----------------

const PAGE = 10;
const ROLE_OPTIONS: (Role | "student")[] = ["student", "ielts_teacher", "sat_teacher", "ielts_admin", "sat_admin", "super_admin"];

function UsersSection() {
  const me = useUser();
  const [rows, setRows] = useState<UserRow[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<string>("all");
  const [page, setPage] = useState(0);
  const [ask, setAsk] = useState<{ kind: "role"; u: UserRow; role: Role | "student" } | { kind: "ban"; u: UserRow } | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const { data, error } = await supabase().rpc("sa_users");
    if (error) setError("Ro'yxatni yuklab bo'lmadi.");
    else setRows((data as UserRow[]) ?? []);
  }, []);
  useEffect(() => {
    let on = true;
    void supabase()
      .rpc("sa_users")
      .then(({ data, error }) => {
        if (!on) return;
        if (error) setError("Ro'yxatni yuklab bo'lmadi.");
        else setRows((data as UserRow[]) ?? []);
      });
    return () => {
      on = false;
    };
  }, []);

  const shown = useMemo(() => {
    const s = q.trim().toLowerCase();
    return (rows ?? []).filter((r) => (filter === "all" || (filter === "banned" ? r.banned : r.role === filter)) && (!s || `${r.name ?? ""} ${r.email ?? ""}`.toLowerCase().includes(s)));
  }, [rows, q, filter]);

  async function apply() {
    if (!ask) return;
    setBusy(true);
    const { error } =
      ask.kind === "role"
        ? await supabase().rpc("sa_set_role", { target: ask.u.id, new_role: ask.role })
        : await supabase().rpc("sa_set_banned", { target: ask.u.id, banned: !ask.u.banned });
    setBusy(false);
    setAsk(null);
    if (error) setError("O'zgarishni saqlab bo'lmadi.");
    else {
      setError(null);
      await load();
    }
  }

  if (!rows && !error) return <Spinner />;
  const pages = Math.max(1, Math.ceil(shown.length / PAGE));
  const cur = Math.min(page, pages - 1);

  return (
    <div className="card p-4 sm:p-6">
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative min-w-56 flex-1">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
          <input value={q} onChange={(e) => { setQ(e.target.value); setPage(0); }} placeholder="Ism yoki email bo'yicha qidirish" className="input pl-11" />
        </div>
        <select value={filter} onChange={(e) => { setFilter(e.target.value); setPage(0); }} className="input w-auto">
          <option value="all">Barcha rollar</option>
          {ROLE_OPTIONS.map((r) => (
            <option key={r} value={r}>{ROLE_LABEL[r]}</option>
          ))}
          <option value="banned">Bloklanganlar</option>
        </select>
        <span className="text-sm font-semibold text-ink-500">{shown.length} ta</span>
        <CsvButton
          onClick={() =>
            downloadCsv("foydalanuvchilar", ["Ism", "Email", "Rol", "Ro'yxatdan o'tgan", "Oxirgi kirish", "IELTS mashqlar", "SAT mashqlar", "AI so'rovlar", "Bloklangan"],
              shown.map((u) => [u.name, u.email, ROLE_LABEL[u.role], u.created_at.slice(0, 10), u.last_sign_in?.slice(0, 10), u.ielts_attempts, u.sat_attempts, u.ai_requests, u.banned ? "ha" : "yo'q"]))
          }
        />
      </div>
      {error && <p className="mt-4 rounded-2xl bg-red-500/15 px-4 py-3 text-sm font-medium text-red-700">{error}</p>}

      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[860px] text-left text-sm">
          <thead className="text-xs font-bold uppercase tracking-wider text-ink-500">
            <tr>
              <th className="px-3 py-2">Foydalanuvchi</th>
              <th className="px-3 py-2">Ro&apos;yxatdan o&apos;tgan</th>
              <th className="px-3 py-2">Oxirgi kirish</th>
              <th className="px-3 py-2 text-right">IELTS</th>
              <th className="px-3 py-2 text-right">SAT</th>
              <th className="px-3 py-2 text-right">AI</th>
              <th className="px-3 py-2">Rol</th>
              <th className="px-3 py-2 text-right">Holat</th>
            </tr>
          </thead>
          <tbody>
            {shown.slice(cur * PAGE, cur * PAGE + PAGE).map((u) => {
              const self = u.id === me?.id;
              return (
                <tr key={u.id} className="border-t-2 border-ink-100">
                  <td className="px-3 py-3">
                    <div className="font-bold">{u.name?.trim() || "Ismsiz"}{self && <span className="ml-2 text-xs font-semibold text-ink-500">(siz)</span>}</div>
                    <div className="text-xs text-ink-500">{u.email}</div>
                  </td>
                  <td className="whitespace-nowrap px-3 py-3 text-ink-600">{fmtDate(u.created_at, true)}</td>
                  <td className="whitespace-nowrap px-3 py-3 text-ink-600">{u.last_sign_in ? fmtDate(u.last_sign_in, true) : "—"}</td>
                  <td className="px-3 py-3 text-right font-semibold">{u.ielts_attempts}</td>
                  <td className="px-3 py-3 text-right font-semibold">{u.sat_attempts}</td>
                  <td className="px-3 py-3 text-right text-ink-600">{u.ai_requests}</td>
                  <td className="px-3 py-3">
                    <select
                      value={u.role}
                      disabled={self}
                      title={self ? "O'z rolingizni o'zgartira olmaysiz" : undefined}
                      onChange={(e) => setAsk({ kind: "role", u, role: e.target.value as Role | "student" })}
                      className="input w-auto py-1.5 text-xs disabled:opacity-60"
                    >
                      {ROLE_OPTIONS.map((r) => (
                        <option key={r} value={r}>{ROLE_LABEL[r]}</option>
                      ))}
                    </select>
                  </td>
                  <td className="px-3 py-3 text-right">
                    {self ? (
                      <span className="text-xs text-ink-500">—</span>
                    ) : (
                      <button onClick={() => setAsk({ kind: "ban", u })} className={cn("btn btn-sm", u.banned ? "bg-amber-500 text-white hover:bg-red-400" : "btn-secondary")}>
                        <Ban className="h-3.5 w-3.5" /> {u.banned ? "Bloklangan" : "Bloklash"}
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {shown.length === 0 && <p className="px-3 py-6 text-sm text-ink-600">Hech narsa topilmadi.</p>}
      </div>
      <Pager page={cur} pages={pages} onPage={setPage} />

      {ask && (
        <Confirm
          title={ask.kind === "role" ? "Rolni o'zgartirish" : ask.u.banned ? "Blokdan chiqarish" : "Bloklash"}
          text={
            ask.kind === "role"
              ? `${ask.u.email} hisobining roli "${ROLE_LABEL[ask.role]}" bo'ladi. ${ask.role === "super_admin" ? "Super Admin butun platformani boshqara oladi." : ""}`
              : ask.u.banned
                ? `${ask.u.email} yana tizimga kira oladi.`
                : `${ask.u.email} tizimga kira olmaydi. Ma'lumotlari o'chmaydi, keyin blokdan chiqarish mumkin.`
          }
          action={busy ? "Saqlanmoqda..." : "Tasdiqlash"}
          danger={ask.kind === "ban" && !ask.u.banned}
          onYes={() => void apply()}
          onNo={() => setAsk(null)}
        />
      )}
    </div>
  );
}

// ---------------- Rollar va ruxsatlar ----------------

/** `only` — faqat shu rollarni ko'rsatish (imtihon admini uchun); bunda kishi soni ko'rsatilmaydi. */
export function RolesSection({ only }: { only?: string[] } = {}) {
  const [data, setData] = useState<{ roles: { key: Role; name: string; description: string }[]; perms: { key: string; area: string; description: string }[]; map: Set<string>; counts: Record<string, number> } | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let on = true;
    const db = supabase();
    void Promise.all([
      db.from("roles").select("key,name,description").order("sort"),
      db.from("permissions").select("key,area,description").order("area"),
      db.from("role_permissions").select("role,permission"),
      db.from("user_roles").select("role"),
    ]).then(([r, p, rp, ur]) => {
      if (!on) return;
      if (r.error || p.error || rp.error || ur.error) return setError(true);
      const counts: Record<string, number> = {};
      for (const x of ur.data ?? []) counts[x.role as string] = (counts[x.role as string] ?? 0) + 1;
      setData({
        roles: ((r.data ?? []) as { key: Role; name: string; description: string }[]).filter((x) => !only || only.includes(x.key)),
        perms: ((p.data ?? []) as { key: string; area: string; description: string }[]).filter((x) => !only || (rp.data ?? []).some((y) => y.permission === x.key && only.includes(y.role as string))),
        map: new Set((rp.data ?? []).map((x) => `${x.role}:${x.permission}`)),
        counts,
      });
    });
    return () => {
      on = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (error) return <ErrorBox text="Rollarni yuklab bo'lmadi." />;
  if (!data) return <Spinner />;

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {data.roles.map((r) => (
          <div key={r.key} className="card p-5">
            <div className="flex items-start justify-between gap-3">
              <h2 className="plain-heading text-lg">{r.name}</h2>
              {!only && <span className="chip bg-ink-100 py-1 text-ink-700">{data.counts[r.key] ?? 0} kishi</span>}
            </div>
            <p className="mt-2 text-sm leading-relaxed text-ink-600">{r.description}</p>
          </div>
        ))}
      </div>

      <div className="card p-4 sm:p-6">
        <h2 className="text-2xl">Ruxsatlar jadvali</h2>
        <p className="mt-1 text-xs text-ink-500">Qaysi rol nima qila oladi. Bu qoidalar bazaning o&apos;zida (RLS) tekshiriladi. {!only && <>Rol berish — &quot;Foydalanuvchilar&quot; bo&apos;limida.</>}</p>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="text-xs font-bold uppercase tracking-wider text-ink-500">
              <tr>
                <th className="px-3 py-2">Ruxsat</th>
                {data.roles.map((r) => (
                  <th key={r.key} className="px-2 py-2 text-center">{r.name}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.perms.map((p) => (
                <tr key={p.key} className="border-t-2 border-ink-100">
                  <td className="px-3 py-2.5">
                    <div className="font-semibold">{p.description}</div>
                    <div className="text-xs text-ink-500">{p.area}</div>
                  </td>
                  {data.roles.map((r) => (
                    <td key={r.key} className="px-2 py-2.5 text-center">
                      {data.map.has(`${r.key}:${p.key}`) ? <span className="inline-block h-3 w-3 rounded-full bg-emerald-500" title="Ruxsat bor" /> : <span className="text-ink-300">—</span>}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ---------------- AI nazorati ----------------

function AiSection() {
  const { data: d, error } = useOverview();
  const [limit, setLimit] = useAiLimit();
  const [users, setUsers] = useState<UserRow[] | null>(null);
  useEffect(() => {
    let on = true;
    void supabase()
      .rpc("sa_users")
      .then(({ data }) => on && setUsers(((data as UserRow[]) ?? []).filter((u) => u.ai_requests > 0).sort((a, b) => b.ai_requests - a.ai_requests).slice(0, 10)));
    return () => {
      on = false;
    };
  }, []);

  if (error) return <ErrorBox text="Ma'lumotni yuklab bo'lmadi." />;
  if (!d) return <Spinner />;
  const daily = d.daily.map((x) => ({ ...x, label: shortDay(x.day) }));
  const total30 = d.daily.reduce((a, x) => a + Number(x.ai), 0);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat value={d.ai_today} label="Bugun" hint="AI ga yuborilgan so'rovlar" />
        <Stat value={d.ai_7d} label="7 kunda" hint="Oxirgi hafta" />
        <Stat value={total30} label="30 kunda" hint="Oxirgi oy" />
        <Stat value={limit ?? "…"} label="Kunlik limit" hint="Bir o'quvchiga, kuniga" />
      </div>
      {limit !== null && <AiLimitEditor limit={limit} onSaved={setLimit} />}
      <div className="card p-5 sm:p-6">
        <h2 className="flex items-center gap-2 text-2xl"><Activity className="h-5 w-5" /> AI so&apos;rovlari</h2>
        <p className="mt-1 text-xs text-ink-500">Oxirgi 30 kun, kuniga</p>
        <div className="mt-4 h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={daily} margin={{ left: -20, right: 8, top: 8 }}>
              <CartesianGrid vertical={false} stroke="var(--color-ink-200)" />
              <XAxis dataKey="label" tick={AXIS} tickLine={false} axisLine={false} interval={4} />
              <YAxis allowDecimals={false} tick={AXIS} tickLine={false} axisLine={false} />
              <Tooltip {...TIP} cursor={{ fill: "var(--color-ink-100)" }} />
              <Bar dataKey="ai" name="So'rovlar" fill="#3bb5a3" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
      <div className="card p-5 sm:p-6">
        <h2 className="flex items-center gap-2 text-2xl"><BarChart3 className="h-5 w-5" /> Eng ko&apos;p foydalanganlar</h2>
        {!users ? (
          <Loader2 className="mt-4 h-5 w-5 animate-spin text-ink-500" />
        ) : users.length === 0 ? (
          <p className="mt-3 text-sm text-ink-600">Hali hech kim AI dan foydalanmagan.</p>
        ) : (
          <ul className="mt-4 space-y-2">
            {users.map((u) => (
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

// ---------------- Audit jurnali ----------------

interface AuditRow { id: number; actor_email: string | null; action: string; entity: string; summary: string | null; created_at: string }
const ACTION: Record<string, string> = { insert: "Qo'shdi", update: "O'zgartirdi", delete: "O'chirdi", block: "Blokladi", unblock: "Blokdan chiqardi" };
const ENTITY: Record<string, string> = { custom_tests: "Test", results: "Natija", assignments: "Topshiriq", materials: "Material", announcements: "E'lon", hidden_tests: "Tayyor test", app_settings: "Sozlama", user_roles: "Rol", user: "Foydalanuvchi" };
const AUDIT_PAGE = 20;

/** `exam` berilsa — faqat shu imtihonga tegishli yozuvlar. */
export function AuditSection({ exam }: { exam?: "ielts" | "sat" } = {}) {
  const [rows, setRows] = useState<AuditRow[] | null>(null);
  const [count, setCount] = useState(0);
  const [entity, setEntity] = useState("all");
  const [page, setPage] = useState(0);
  const [error, setError] = useState(false);

  useEffect(() => {
    let on = true;
    let query = supabase().from("audit_logs").select("id,actor_email,action,entity,summary,created_at", { count: "exact" }).order("id", { ascending: false });
    if (entity !== "all") query = query.eq("entity", entity);
    if (exam) query = query.eq("exam", exam);
    void query.range(page * AUDIT_PAGE, page * AUDIT_PAGE + AUDIT_PAGE - 1).then(({ data, count, error }) => {
      if (!on) return;
      if (error) return setError(true);
      setRows((data as AuditRow[]) ?? []);
      setCount(count ?? 0);
    });
    return () => {
      on = false;
    };
  }, [entity, page, exam]);

  if (error) return <ErrorBox text="Jurnalni yuklab bo'lmadi." />;
  return (
    <div className="card p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="max-w-xl text-sm text-ink-600">Adminlarning har bir amali shu yerga o&apos;zi yoziladi: kim, qachon, nima qildi. Yozuvlarni o&apos;zgartirib yoki o&apos;chirib bo&apos;lmaydi.</p>
        <select value={entity} onChange={(e) => { setEntity(e.target.value); setPage(0); }} className="input w-auto">
          <option value="all">Barcha amallar</option>
          {Object.entries(ENTITY).filter(([k]) => !exam || k !== "user").map(([k, v]) => (
            <option key={k} value={k}>{v}</option>
          ))}
        </select>
      </div>
      {!rows ? (
        <Loader2 className="mt-6 h-5 w-5 animate-spin text-ink-500" />
      ) : rows.length === 0 ? (
        <p className="mt-6 text-sm text-ink-600">Hali yozuv yo&apos;q.</p>
      ) : (
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="text-xs font-bold uppercase tracking-wider text-ink-500">
              <tr>
                <th className="px-3 py-2">Vaqt</th>
                <th className="px-3 py-2">Kim</th>
                <th className="px-3 py-2">Amal</th>
                <th className="px-3 py-2">Nima</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id} className="border-t-2 border-ink-100">
                  <td className="whitespace-nowrap px-3 py-2.5 text-ink-600">
                    {fmtDate(r.created_at, true)}, {new Date(r.created_at).toTimeString().slice(0, 5)}
                  </td>
                  <td className="px-3 py-2.5">{r.actor_email ?? "Tizim"}</td>
                  <td className="whitespace-nowrap px-3 py-2.5 font-semibold">
                    {r.entity === "hidden_tests" ? (r.action === "insert" ? "Yashirdi" : "Qayta ko'rsatdi") : (ACTION[r.action] ?? r.action)} · {ENTITY[r.entity] ?? r.entity}
                  </td>
                  <td className="px-3 py-2.5 text-ink-700">{r.summary}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Pager page={page} pages={Math.max(1, Math.ceil(count / AUDIT_PAGE))} onPage={setPage} />
    </div>
  );
}
