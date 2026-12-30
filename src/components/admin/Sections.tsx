"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Activity, Ban, BarChart3, ChevronLeft, ChevronRight, Loader2, Search } from "lucide-react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { supabase, useUser } from "@/lib/account";
import { ROLE_HOME, ROLE_LABEL, type Role } from "@/lib/admin";
import { cn, fmtDate } from "@/lib/utils";
import { AiLimitEditor, CsvButton, downloadCsv, useAiLimit } from "./AdminExtras";
interface UserRow {
  id: string; email: string | null; name: string | null; created_at: string; role: Role | "student"; banned: boolean;
  last_sign_in: string | null; ielts_attempts: number; ai_requests: number;
}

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
const PAGE = 10;
const ROLE_OPTIONS: (Role | "student")[] = ["student", "ielts_teacher", "ielts_admin"];

export function UsersSection() {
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
    return (rows ?? []).filter((r) => (filter === "all" || (filter === "banned" ? r.banned : (r.role === "super_admin" ? "ielts_admin" : r.role) === filter)) && (!s || `${r.name ?? ""} ${r.email ?? ""}`.toLowerCase().includes(s)));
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
            downloadCsv("foydalanuvchilar", ["Ism", "Email", "Rol", "Ro'yxatdan o'tgan", "Oxirgi kirish", "IELTS mashqlar", "AI so'rovlar", "Bloklangan"],
              shown.map((u) => [u.name, u.email, ROLE_LABEL[u.role === "super_admin" ? "ielts_admin" : u.role] ?? "—", u.created_at.slice(0, 10), u.last_sign_in?.slice(0, 10), u.ielts_attempts, u.ai_requests, u.banned ? "ha" : "yo'q"]))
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
                  <td className="px-3 py-3 text-right text-ink-600">{u.ai_requests}</td>
                  <td className="px-3 py-3">
                    {u.role === "super_admin" ? <span className="text-xs font-bold">{ROLE_LABEL.ielts_admin}</span> : <select
                      value={u.role}
                      disabled={self}
                      title={self ? "O'z rolingizni o'zgartira olmaysiz" : undefined}
                      onChange={(e) => setAsk({ kind: "role", u, role: e.target.value as Role | "student" })}
                      className="input w-auto py-1.5 text-xs disabled:opacity-60"
                    >
                      {ROLE_OPTIONS.map((r) => (
                        <option key={r} value={r}>{ROLE_LABEL[r]}</option>
                      ))}
                    </select>}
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
              ? `${ask.u.email} hisobining roli "${ROLE_LABEL[ask.role]}" bo'ladi. ${ask.role === "ielts_admin" ? "IELTS Admin butun platformani boshqara oladi." : ""}`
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
      for (const x of ur.data ?? []) {
        const key = x.role === "super_admin" ? "ielts_admin" : x.role;
        counts[key] = (counts[key] ?? 0) + 1;
      }
      setData({
        roles: ((r.data ?? []) as { key: Role; name: string; description: string }[]).filter((x) => Object.hasOwn(ROLE_HOME, x.key) && x.key !== "super_admin" && (!only || only.includes(x.key))),
        perms: ((p.data ?? []) as { key: string; area: string; description: string }[]).filter((x) => (rp.data ?? []).some((y) => y.permission === x.key && ROLE_OPTIONS.includes(y.role) && (!only || only.includes(y.role)))),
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

/** AI statistikasi uchun umumiy ko'rsatkichlar */
export function useOverview() {
  const [data, setData] = useState<{ users: number; staff: number; new_7d: number; tests_ielts: number; ai_today: number; ai_7d: number; daily: { day: string; ai: number; signups: number }[] } | null>(null);
  const [error, setError] = useState(false);
  useEffect(() => {
    let on = true;
    void supabase()
      .rpc("sa_overview")
      .then(({ data, error }) => {
        if (!on) return;
        if (error || !data) setError(true);
        else setData({ ...data, daily: Array.isArray(data.daily) ? data.daily : [] });
      });
    return () => {
      on = false;
    };
  }, []);
  return { data, error };
}

export function AiSection() {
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
              <Bar dataKey="ai" name="So'rovlar" fill="#ff7a5f" radius={[6, 6, 0, 0]} />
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
export function AuditSection({ exam }: { exam?: "ielts" } = {}) {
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
