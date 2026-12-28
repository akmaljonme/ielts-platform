"use client";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/account";

/** Telegram username hisobda (profiles jadvalida) saqlanadi. */
export function TelegramField({ userId }: { userId: string }) {
  const [value, setValue] = useState("");
  const [note, setNote] = useState("");

  useEffect(() => {
    let on = true;
    void supabase()
      .from("profiles")
      .select("telegram")
      .eq("id", userId)
      .maybeSingle()
      .then(({ data, error }) => {
        if (!on) return;
        if (error) setNote("Username yuklanmadi. Sahifani yangilang.");
        else setValue((data?.telegram as string | null) ?? "");
      });
    return () => {
      on = false;
    };
  }, [userId]);

  async function save() {
    const name = value.trim().replace(/^@/, "");
    if (name && !/^[A-Za-z0-9_]{5,32}$/.test(name)) return setNote("5-32 ta belgi: lotin harflari, raqam va _");
    const { data, error } = await supabase().from("profiles").update({ telegram: name || null }).eq("id", userId).select("id");
    setValue(name);
    setNote(error || !data?.length ? "Saqlanmadi. Qayta urinib ko'ring." : "Saqlandi.");
  }

  return (
    <label className="min-w-56 flex-1">
      <span className="eyebrow text-ink-500">Telegram username</span>
      <input value={value} onChange={(e) => { setValue(e.target.value.slice(0, 33)); setNote(""); }} onBlur={() => void save()} placeholder="@username" autoCapitalize="none" className="input mt-2 text-base" />
      <span role="status" className="mt-1 block text-xs text-ink-500">{note}</span>
    </label>
  );
}
