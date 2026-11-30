"use client";
import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { supabase } from "@/lib/account";
import type { ProPlan } from "@/lib/pro";

/** Pro tariflarini sozlash: narx, izoh, afzalliklar va "eng ko'p tanlanadi" belgisi. O'quvchilar buni Pro sahifasida ko'radi. */
export function PlansAdmin() {
  const [plans, setPlans] = useState<ProPlan[] | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [msg, setMsg] = useState<Record<string, string>>({});

  useEffect(() => {
    let on = true;
    void supabase()
      .from("pro_plans")
      .select("*")
      .order("position")
      .then(({ data }) => on && setPlans(((data as ProPlan[]) ?? []).map((p) => ({ ...p, perks: Array.isArray(p.perks) ? p.perks : [] }))));
    return () => {
      on = false;
    };
  }, []);

  const edit = (id: string, change: Partial<ProPlan>) => setPlans((ps) => (ps ?? []).map((p) => (p.id === id ? { ...p, ...change } : change.popular ? { ...p, popular: false } : p)));

  async function save(p: ProPlan) {
    setBusy(p.id);
    const db = supabase();
    // "Eng ko'p tanlanadi" faqat bitta tarifda bo'ladi
    if (p.popular) await db.from("pro_plans").update({ popular: false }).neq("id", p.id);
    const { error } = await db
      .from("pro_plans")
      .update({ price: p.price.trim() || "--", note: p.note?.trim() || null, perks: p.perks.map((x) => x.trim()).filter(Boolean), popular: p.popular, updated_at: new Date().toISOString() })
      .eq("id", p.id);
    setBusy(null);
    setMsg({ ...msg, [p.id]: error ? "Saqlab bo'lmadi." : "Saqlandi." });
  }

  if (!plans) return <div className="card grid h-40 place-items-center"><Loader2 className="h-5 w-5 animate-spin text-ink-500" /></div>;
  return (
    <div className="space-y-4">
      <div className="card p-4 text-sm text-ink-600 sm:p-5">
        Bu yerda Pro tariflarining narxi va afzalliklarini yozasiz. O&apos;quvchilar ularni &quot;Pro obuna&quot; sahifasida ko&apos;radi. Narx bo&apos;sh yoki <b>--</b> bo&apos;lsa, &quot;Narx tez orada e&apos;lon qilinadi&quot; deb chiqadi.
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        {plans.map((p) => (
          <div key={p.id} className="card space-y-3 p-4 sm:p-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-2xl">{p.title}</h2>
              <span className="text-xs font-semibold text-ink-500">{p.months} oy</span>
            </div>
            <label className="block text-xs font-bold text-ink-700">
              Narx
              <input value={p.price} onChange={(e) => edit(p.id, { price: e.target.value.slice(0, 40) })} placeholder="masalan: 99 000 so'm" className="input mt-1" />
            </label>
            <label className="block text-xs font-bold text-ink-700">
              Qisqa izoh
              <input value={p.note ?? ""} onChange={(e) => edit(p.id, { note: e.target.value.slice(0, 80) })} placeholder="masalan: oyiga 66 000 so'mdan" className="input mt-1" />
            </label>
            <label className="block text-xs font-bold text-ink-700">
              Afzalliklar (har biri yangi qatorda)
              <textarea value={p.perks.join("\n")} onChange={(e) => edit(p.id, { perks: e.target.value.split("\n").slice(0, 8) })} rows={5} className="input mt-1 resize-y text-sm leading-relaxed" />
            </label>
            <label className="flex items-center gap-2 text-sm font-semibold">
              <input type="checkbox" checked={p.popular} onChange={(e) => edit(p.id, { popular: e.target.checked })} className="h-4 w-4" /> &quot;Eng ko&apos;p tanlanadi&quot; belgisi
            </label>
            <div className="flex items-center gap-3">
              <button onClick={() => void save(p)} disabled={busy === p.id} className="btn-primary btn-sm">{busy === p.id && <Loader2 className="h-3.5 w-3.5 animate-spin" />} Saqlash</button>
              {msg[p.id] && <span className="text-sm font-medium text-ink-700">{msg[p.id]}</span>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
