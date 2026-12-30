"use client";
import { useEffect, useState } from "react";
import { supabase, useUser } from "@/lib/account";
import { thresholds } from "@/lib/scoring";
import { defaults, type Rules } from "@/lib/learning";
const labels = {
  words: "3-daraja lug‘at foizi",
  early: "Erta o‘tish foizi",
  sessions: "Dastlabki mashg‘ulotlar",
  reading: "Reading foizi",
  sample: "Oxirgi javoblar",
  listening: "Listening / 10",
  strong: "Kuchli to‘plamlar",
  window: "Oxirgi to‘plamlar",
  pass: "2-daraja / 40",
  advanced: "3-daraja / 40",
  mocks: "Turli mocklar",
  retry: "Qayta urinish (kun)",
};
export function useRules() {
  const user = useUser();
  const [data, set] = useState({ rules: { ...defaults, bands: thresholds }, recall_days: [1, 3, 7], max_recall: 10 });
  const [message, msg] = useState("");
  useEffect(() => {
    if (!user) return;
    let active = true;
    void supabase()
      .from("learning_settings")
      .select("*")
      .eq("id", 1)
      .single()
      .then(({ data: d, error }) => {
        if (!active) return;
        if (error) msg("Sozlamalar yuklanmadi. Standart qiymatlar ishlatiladi.");
        else if (d)
          set({
            rules: { ...defaults, bands: thresholds, ...d.rules },
            recall_days: d.recall_days,
            max_recall: d.max_recall,
          });
      });
    return () => {
      active = false;
    };
  }, [user]);
  return { data, set, message, msg };
}
export function LearningRules() {
  const { data, set, message, msg } = useRules();
  return (
    <form
      className="card mb-4 space-y-3 p-5"
      onSubmit={async (e) => {
        e.preventDefault();
        const r = data.rules;
        if (r.bands.some((v, i, a) => i > 0 && v <= a[i - 1]))
          return msg("Band chegaralarini o‘sish tartibida kiriting.");
        if (r.strong > r.window || data.recall_days.some((v, i, a) => i > 0 && v <= a[i - 1]))
          return msg("Kunlar o‘sib borishi va to‘plamlar soni mos bo‘lishi kerak.");
        const { error, data: row } = await supabase()
          .from("learning_settings")
          .update(data)
          .eq("id", 1)
          .select("id")
          .single();
        msg(error || !row ? "Saqlanmadi. Baza yangilanishi va ruxsatni tekshiring." : "Saqlandi");
      }}
    >
      <h2 className="text-lg font-bold">Daraja va takrorlash mezonlari</h2>
      <div className="grid gap-3 sm:grid-cols-3">
        {(Object.keys(labels) as (keyof Rules)[]).map((k) => (
          <label key={k}>
            {labels[k]}
            <input
              className="input"
              type="number"
              min={1}
              max={k === "listening" ? 10 : k === "pass" || k === "advanced" ? 40 : 100}
              required
              value={data.rules[k]}
              onChange={(e) => set({ ...data, rules: { ...data.rules, [k]: +e.target.value } })}
            />
          </label>
        ))}
        {data.recall_days.map((v, i) => (
          <label key={i}>
            {i + 1}-takrorlash kuni
            <input
              className="input"
              type="number"
              required
              min={1}
              value={v}
              onChange={(e) =>
                set({ ...data, recall_days: data.recall_days.map((d, j) => (i === j ? +e.target.value : d)) })
              }
            />
          </label>
        ))}
        <label>
          Takrorlash chegarasi
          <input
            className="input"
            type="number"
            required
            min={1}
            max={50}
            value={data.max_recall}
            onChange={(e) => set({ ...data, max_recall: +e.target.value })}
          />
        </label>
      </div>
      <h3 className="font-semibold">Mock uchun minimal to‘g‘ri javoblar soni</h3>
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
        {data.rules.bands.map((v, i) => (
          <label key={i}>
            Band {4 + i / 2}
            <input
              type="number"
              min={1}
              max={40}
              required
              value={v}
              className="input"
              onChange={(e) =>
                set({
                  ...data,
                  rules: { ...data.rules, bands: data.rules.bands.map((n, j) => (j === i ? +e.target.value : n)) },
                })
              }
            />
          </label>
        ))}
      </div>
      <button className="btn-primary">Saqlash</button> {message}
    </form>
  );
}
