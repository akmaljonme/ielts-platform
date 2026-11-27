"use client";
import { useState } from "react";
import { AlertTriangle, Check, Trash2 } from "lucide-react";
import { clearAll, useAttempts, useProfile, useSatProfile, useSavedWords } from "@/lib/storage";
import { formatBand } from "@/lib/scoring";
import { Container, PageHeader } from "./AppShell";

export function ProfilePage() {
  const [profile, setProfile] = useProfile();
  const [sat, setSat] = useSatProfile();
  const [attempts] = useAttempts();
  const [words] = useSavedWords();
  const [confirm, setConfirm] = useState(false);
  const [cleared, setCleared] = useState(false);

  return (
    <Container className="max-w-4xl">
      <PageHeader eyebrow="Profil" title="Profil va sozlamalar" desc="Ismingiz, maqsadlaringiz va imtihon sanalari. Bu ma'lumotlar asosida bosh sahifa va kunlik reja moslashadi." />

      <div className="stagger grid gap-4 *:min-w-0 md:grid-cols-2">
        <div className="card relative overflow-hidden p-6 md:col-span-2">
          <span className="orb -right-16 -top-20 h-56 w-56 bg-brand-500/50" />
          <div className="relative flex flex-wrap items-center gap-5">
            <div className="grid h-20 w-20 place-items-center rounded-full bg-ink-900/15 text-3xl font-semibold uppercase shadow-[inset_0_1px_0_rgba(255,255,255,0.3)]">
              {(profile.name.trim() || "O")[0]}
            </div>
            <label className="min-w-56 flex-1">
              <span className="eyebrow text-ink-500">Ismingiz</span>
              <input value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value.slice(0, 40) })} placeholder="Masalan: Akmal" className="input mt-2 text-base" />
            </label>
            <div className="flex gap-6 text-center">
              <div>
                <div className="text-3xl font-semibold tracking-tighter tabular-nums">{attempts.length}</div>
                <div className="text-xs text-ink-500">mashq</div>
              </div>
              <div>
                <div className="text-3xl font-semibold tracking-tighter tabular-nums">{words.length}</div>
                <div className="text-xs text-ink-500">so&apos;z</div>
              </div>
            </div>
          </div>
        </div>

        <div className="card p-6">
          <div className="eyebrow text-brand-600">IELTS</div>
          <h2 className="mt-1.5 text-2xl">Maqsad va sana</h2>
          <div className="mt-5 text-sm text-ink-600">Maqsad band</div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {[5.5, 6, 6.5, 7, 7.5, 8, 8.5, 9].map((b) => (
              <button key={b} onClick={() => setProfile({ ...profile, target: b })} className={`rounded-full px-3.5 py-1.5 text-sm font-semibold transition ${profile.target === b ? "bg-ink-900 text-white" : "bg-ink-900/[0.08] text-ink-700 hover:bg-ink-900/20"}`}>
                {formatBand(b)}
              </button>
            ))}
          </div>
          <label className="mt-5 block text-sm text-ink-600">
            Imtihon sanasi
            <input type="date" value={profile.examDate} onChange={(e) => setProfile({ ...profile, examDate: e.target.value })} className="input mt-2" />
          </label>
        </div>

        <div className="card p-6">
          <div className="eyebrow text-red-600">SAT</div>
          <h2 className="mt-1.5 text-2xl">Maqsad va sana</h2>
          <div className="mt-5 flex items-baseline justify-between text-sm text-ink-600">
            Maqsad ball <span className="text-3xl font-semibold tracking-tighter tabular-nums text-ink-900">{sat.target}</span>
          </div>
          <input type="range" min={800} max={1600} step={10} value={sat.target} onChange={(e) => setSat({ ...sat, target: Number(e.target.value) })} className="mt-3 w-full accent-red-500" />
          <div className="flex justify-between text-xs text-ink-500">
            <span>800</span>
            <span>1600</span>
          </div>
          <label className="mt-4 block text-sm text-ink-600">
            Imtihon sanasi
            <input type="date" value={sat.examDate} onChange={(e) => setSat({ ...sat, examDate: e.target.value })} className="input mt-2" />
          </label>
        </div>

        <div className="card p-6 md:col-span-2">
          <div className="eyebrow text-ink-500">Ma&apos;lumotlar</div>
          <h2 className="mt-1.5 text-2xl">Saqlash va tozalash</h2>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ink-600">
            Hozircha barcha natijalar, lug&apos;at va ovoz yozuvlari faqat shu brauzerda saqlanadi. Boshqa qurilmada yoki brauzer tozalanganda ular ko&apos;rinmaydi. Akkaunt orqali
            saqlash keyingi bosqichda qo&apos;shiladi.
          </p>
          {cleared ? (
            <div className="mt-5 inline-flex items-center gap-2 rounded-full bg-emerald-500/15 px-4 py-2 text-sm font-medium text-emerald-700">
              <Check className="h-4 w-4" /> Ma&apos;lumotlar tozalandi
            </div>
          ) : confirm ? (
            <div className="mt-5 flex flex-wrap items-center gap-3 rounded-2xl border border-red-500/40 bg-red-500/10 p-4">
              <AlertTriangle className="h-5 w-5 shrink-0 text-red-600" />
              <span className="flex-1 text-sm">Barcha natijalar, saqlangan so&apos;zlar va sozlamalar o&apos;chadi. Buni qaytarib bo&apos;lmaydi.</span>
              <button onClick={() => setConfirm(false)} className="btn-secondary btn-sm">Bekor qilish</button>
              <button
                onClick={() => {
                  clearAll();
                  setConfirm(false);
                  setCleared(true);
                }}
                className="btn btn-sm bg-red-500 text-white hover:bg-red-600"
              >
                Ha, o&apos;chirish
              </button>
            </div>
          ) : (
            <button onClick={() => setConfirm(true)} className="btn-secondary mt-5">
              <Trash2 className="h-4 w-4" /> Barcha ma&apos;lumotni tozalash
            </button>
          )}
        </div>
      </div>
    </Container>
  );
}
