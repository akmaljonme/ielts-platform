"use client";
import { useState } from "react";
import { Crown, Loader2, Search } from "lucide-react";
import { supabase } from "@/lib/account";
import { fmtDate } from "@/lib/utils";

interface Found { id: string; no: number; email: string | null; name: string | null; premium: boolean; premium_since: string | null }

/** ID raqam bo'yicha foydalanuvchini topib, Pro'ni yoqish yoki o'chirish. O'quvchi raqamini /pro sahifasidan oladi va Telegramda yuboradi. */
export function ProGrant({ onChanged }: { onChanged?: () => void }) {
  const [input, setInput] = useState("");
  const [found, setFound] = useState<Found | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  async function find(e: React.FormEvent) {
    e.preventDefault();
    const no = Number(input.replace(/\D/g, ""));
    if (!no) return setMsg("ID raqamni kiriting (masalan 100012).");
    setBusy(true);
    setMsg(null);
    setFound(null);
    const { data, error } = await supabase().rpc("admin_find_user", { p_no: no });
    setBusy(false);
    const row = (data as Found[] | null)?.[0];
    if (error) return setMsg("Qidirib bo'lmadi. Qayta urinib ko'ring.");
    if (!row) return setMsg(`${no} raqamli foydalanuvchi topilmadi. Raqamni tekshiring.`);
    setFound(row);
  }
  async function toggle() {
    if (!found) return;
    const make = !found.premium;
    if (!make && !window.confirm(`${found.name?.trim() || found.email} uchun Pro o'chirilsinmi?`)) return;
    setBusy(true);
    const { error } = await supabase().rpc("admin_set_premium", { target: found.id, make });
    setBusy(false);
    if (error) return setMsg("Saqlab bo'lmadi.");
    setFound({ ...found, premium: make, premium_since: make ? new Date().toISOString() : null });
    setMsg(make ? "Pro yoqildi. O'quvchi sahifani yangilasa, barcha darslar ochiladi." : "Pro o'chirildi.");
    onChanged?.();
  }

  return (
    <div className="card p-4 sm:p-6">
      <div className="flex items-center gap-2 text-sm font-bold"><Crown className="h-4 w-4 text-amber-500" /> ID raqam bo&apos;yicha Pro berish</div>
      <p className="mt-1 text-xs text-ink-500">O&apos;quvchi Telegramda yuborgan ID raqamni kiriting, kimligini tekshiring va Pro&apos;ni yoqing.</p>
      <form onSubmit={find} className="mt-3 flex flex-wrap gap-2">
        <input value={input} onChange={(e) => setInput(e.target.value)} inputMode="numeric" placeholder="ID raqam, masalan 100012" className="input w-60" />
        <button disabled={busy} className="btn-secondary">{busy && !found ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />} Topish</button>
      </form>
      {found && (
        <div className="mt-4 flex flex-wrap items-center gap-4 rounded-2xl bg-ink-100 p-4">
          <div className="min-w-0 flex-1">
            <div className="font-bold">{found.name?.trim() || "Ismsiz"} <span className="ml-1 text-xs font-semibold text-ink-500">ID {found.no}</span></div>
            <div className="truncate text-sm text-ink-600">{found.email}</div>
            <div className="mt-1 text-xs font-semibold">{found.premium ? `Pro yoqilgan${found.premium_since ? ` · ${fmtDate(found.premium_since, true)} dan` : ""}` : "Pro yo'q"}</div>
          </div>
          <button onClick={() => void toggle()} disabled={busy} className={found.premium ? "btn-secondary" : "btn-primary"}>
            {busy && <Loader2 className="h-4 w-4 animate-spin" />} {found.premium ? "Pro'ni o'chirish" : "Pro berish"}
          </button>
        </div>
      )}
      {msg && <p className="mt-3 text-sm font-medium text-ink-700">{msg}</p>}
    </div>
  );
}
