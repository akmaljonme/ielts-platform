"use client";
import { useCallback, useEffect, useState } from "react";
import { Eye, EyeOff, Loader2, Plus, Trash2 } from "lucide-react";
import { supabase } from "@/lib/account";
import type { ProPlan } from "@/lib/pro";
import { cn } from "@/lib/utils";

/**
 * Pro tariflarini boshqarish: yangi tarif qo'shish, nomi, muddati, narxi, izohi,
 * afzalliklari, tartibi, "eng ko'p tanlanadi" belgisi, yashirish va o'chirish.
 * O'quvchilar ko'rinadigan tariflarni "Pro obuna" sahifasida ko'radi.
 */
export function PlansAdmin() {
  const [plans, setPlans] = useState<ProPlan[] | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [msg, setMsg] = useState<Record<string, string>>({});
  const [title, setTitle] = useState("");
  const [months, setMonths] = useState("6");

  const fetchPlans = useCallback(() => supabase().from("pro_plans").select("*").order("position"), []);
  const apply = (data: unknown) => setPlans(((data as ProPlan[]) ?? []).map((p) => ({ ...p, perks: Array.isArray(p.perks) ? p.perks : [] })));
  useEffect(() => {
    let on = true;
    void fetchPlans().then(({ data }) => on && apply(data));
    return () => {
      on = false;
    };
  }, [fetchPlans]);
  const reload = async () => apply((await fetchPlans()).data);

  const edit = (id: string, change: Partial<ProPlan>) => setPlans((ps) => (ps ?? []).map((p) => (p.id === id ? { ...p, ...change } : change.popular ? { ...p, popular: false } : p)));

  async function save(p: ProPlan) {
    if (!p.title.trim()) return setMsg({ ...msg, [p.id]: "Tarif nomini yozing." });
    if (!(p.months >= 1 && p.months <= 60)) return setMsg({ ...msg, [p.id]: "Muddat 1 dan 60 oygacha bo'lsin." });
    setBusy(p.id);
    const db = supabase();
    // "Eng ko'p tanlanadi" faqat bitta tarifda bo'ladi
    if (p.popular) await db.from("pro_plans").update({ popular: false }).neq("id", p.id);
    const { error } = await db
      .from("pro_plans")
      .update({
        title: p.title.trim(), months: Math.round(p.months), price: p.price.trim() || "--", note: p.note?.trim() || null,
        perks: p.perks.map((x) => x.trim()).filter(Boolean), popular: p.popular, published: p.published, position: p.position, updated_at: new Date().toISOString(),
      })
      .eq("id", p.id);
    setBusy(null);
    setMsg({ ...msg, [p.id]: error ? "Saqlab bo'lmadi." : "Saqlandi." });
  }
  async function add(e: React.FormEvent) {
    e.preventDefault();
    const m = Math.round(Number(months));
    if (!title.trim() || !(m >= 1 && m <= 60)) return setMsg({ ...msg, new: "Nom va muddatni (1–60 oy) yozing." });
    setBusy("new");
    const position = (plans ?? []).reduce((x, p) => Math.max(x, p.position), 0) + 1;
    const { error } = await supabase().from("pro_plans").insert({ id: `p${Date.now().toString(36)}`, title: title.trim(), months: m, price: "--", perks: [], position });
    setBusy(null);
    if (error) return setMsg({ ...msg, new: "Qo'shib bo'lmadi." });
    setTitle("");
    setMsg({ ...msg, new: "Tarif qo'shildi. Pastda narx va afzalliklarini to'ldiring." });
    await reload();
  }
  async function remove(p: ProPlan) {
    if (!window.confirm(`"${p.title}" tarifi o'chirilsinmi? Shu tarif bilan berilgan Pro'lar o'z muddatigacha ishlayveradi.`)) return;
    setBusy(p.id);
    await supabase().from("pro_plans").delete().eq("id", p.id);
    setBusy(null);
    await reload();
  }

  if (!plans) return <div className="card grid h-40 place-items-center"><Loader2 className="h-5 w-5 animate-spin text-ink-500" /></div>;
  return (
    <div className="space-y-4">
      <div className="card p-4 sm:p-5">
        <div className="text-sm font-bold">Yangi tarif qo&apos;shish</div>
        <p className="mt-1 text-xs text-ink-500">Tariflar o&apos;quvchilarga &quot;Pro obuna&quot; sahifasida ko&apos;rinadi. Narx bo&apos;sh yoki <b>--</b> bo&apos;lsa, &quot;Narx tez orada e&apos;lon qilinadi&quot; deb chiqadi.</p>
        <form onSubmit={add} className="mt-3 flex flex-wrap items-end gap-2">
          <label className="text-xs font-bold text-ink-700">Nomi<input value={title} onChange={(e) => setTitle(e.target.value.slice(0, 40))} placeholder="masalan: 6 oylik" className="input mt-1 w-52" /></label>
          <label className="text-xs font-bold text-ink-700">Muddat (oy)<input value={months} onChange={(e) => setMonths(e.target.value)} inputMode="numeric" className="input mt-1 w-28" /></label>
          <button disabled={busy === "new"} className="btn-primary">{busy === "new" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />} Qo&apos;shish</button>
          {msg.new && <span className="pb-2 text-sm font-medium text-ink-700">{msg.new}</span>}
        </form>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        {plans.map((p) => (
          <div key={p.id} className={cn("card space-y-3 p-4 sm:p-5", !p.published && "opacity-60")}>
            <div className="grid grid-cols-[minmax(0,1fr)_84px_70px] gap-2">
              <label className="block text-xs font-bold text-ink-700">Nomi<input value={p.title} onChange={(e) => edit(p.id, { title: e.target.value.slice(0, 40) })} className="input mt-1" /></label>
              <label className="block text-xs font-bold text-ink-700">Oy<input value={String(p.months || "")} onChange={(e) => edit(p.id, { months: Number(e.target.value.replace(/\D/g, "")) })} inputMode="numeric" className="input mt-1" /></label>
              <label className="block text-xs font-bold text-ink-700">Tartib<input value={String(p.position)} onChange={(e) => edit(p.id, { position: Number(e.target.value.replace(/\D/g, "")) })} inputMode="numeric" className="input mt-1" /></label>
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
            <div className="flex flex-wrap items-center gap-2">
              <button onClick={() => void save(p)} disabled={busy === p.id} className="btn-primary btn-sm">{busy === p.id && <Loader2 className="h-3.5 w-3.5 animate-spin" />} Saqlash</button>
              <button onClick={() => edit(p.id, { published: !p.published })} title={p.published ? "O'quvchilardan yashirish" : "O'quvchilarga ko'rsatish"} className="btn-ghost btn-sm px-2">
                {p.published ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />} {p.published ? "Ko'rinadi" : "Yashirilgan"}
              </button>
              <button onClick={() => void remove(p)} title="O'chirish" className="btn-ghost btn-sm px-2 text-red-600"><Trash2 className="h-4 w-4" /></button>
              {msg[p.id] && <span className="text-sm font-medium text-ink-700">{msg[p.id]}</span>}
            </div>
            <p className="text-xs text-ink-500">Yashirish yoki tartibni o&apos;zgartirgach, &quot;Saqlash&quot;ni bosing.</p>
          </div>
        ))}
      </div>
    </div>
  );
}
