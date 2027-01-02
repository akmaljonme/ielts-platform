"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Crown, Loader2, X } from "lucide-react";
import { Placement, type Start } from "./home/Placement";
import { useRules } from "./LearningRules";
import { writeStore } from "@/lib/storage";
import { supabase, useUser } from "@/lib/account";
import { guessName, markPromoSeen, needsOnboarding, needsProPromo, saveOnboarding, syncFromMetadata } from "@/lib/onboarding";
import { usePlans } from "@/lib/pro";
import { Logo } from "./Logo";
import { PlanCards } from "./ProPage";

/** Ism va familiya maydonlari — email bilan ro'yxatdan o'tishda ham, Google'dan keyin ham ishlatiladi. */
export function ProfileFields({
  first,
  last,
  onChange,
}: {
  first: string;
  last: string;
  onChange: (v: { first?: string; last?: string }) => void;
}) {
  return (
    <div className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <input required value={first} onChange={(e) => onChange({ first: e.target.value.slice(0, 30) })} placeholder="Ism" autoComplete="given-name" className="input" />
        <input required value={last} onChange={(e) => onChange({ last: e.target.value.slice(0, 30) })} placeholder="Familiya" autoComplete="family-name" className="input" />
      </div>
      <div className="flex items-center justify-between rounded-2xl border-2 border-brand-600 bg-[var(--glass-strong)] px-4 py-3">
        <div>
          <div className="display text-lg">IELTS</div>
          <div className="text-[11px] font-semibold leading-tight text-ink-500">Academic · band 1–9</div>
        </div>
        <span className="chip bg-brand-500 text-white">Platforma kursi</span>
      </div>
    </div>
  );
}

/**
 * Hisobga kirgan, lekin so'rovnomani to'ldirmagan foydalanuvchi (masalan, Google orqali
 * yangi kirgan) avval ism, familiya va kursni kiritadi; keyin platforma ochiladi.
 */
export function OnboardingGate({ children }: { children: React.ReactNode }) {
  const user = useUser();
  const need = needsOnboarding(user);
  useEffect(() => {
    if (user && !need) syncFromMetadata(user);
  }, [user, need]);
  if (user && need) return <OnboardingScreen key={user.id} />;
  return <>{children}</>;
}

export function DashboardGoal() {
  const user = useUser();
  const [open, show] = useState(false);
  const { data } = useRules();
  const [result, setResult] = useState<Start | null>(null);
  const [failed, setFailed] = useState(false);
  async function finish(value: Start) {
    setResult(value);
    setFailed(false);

    try {
      const { error } = await supabase().auth.updateUser({ data: { placement_pending: false, initial_placement: value } });
      if (error) setFailed(true);
      else writeStore("placement", value);
    } catch {
      setFailed(true);
    }
  }
  if (!user || user.user_metadata?.initial_placement || user.user_metadata?.placement_pending === false) return null;
  return (
    <section className="card mb-4 space-y-3 p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><h2 className="text-xl font-bold">Boshlang‘ich darajangiz</h2>
        <p className="text-sm text-ink-600">12 daqiqalik test yoki mavjud IELTS natijangiz asosida reja tuzing.</p></div>
        <button className="btn-primary" aria-expanded={open} onClick={()=>show(!open)}>{open ? "Yig‘ish" : "Darajani aniqlash"}</button>
      </div>
      {open && <div className="mx-auto max-w-xl">
      {!result ? <Placement finish={finish} min={data.rules.words} /> : failed ? (
        <div role="alert">Saqlab bo‘lmadi. <button className="btn-primary" onClick={() => finish(result)}>Qayta urinish</button></div>
      ) : <p role="status">Saqlanmoqda…</p>}
      </div>}
    </section>
  );
}

function OnboardingScreen() {
  const user = useUser();
  const [v, setV] = useState(() => guessName(user));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const ok = v.first.trim() && v.last.trim();

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!user || !ok) return;
    setBusy(true);
    setError(null);
    try {
      await saveOnboarding(user, { first: v.first, last: v.last, course: "ielts" });
    } catch {
      setError("Saqlab bo'lmadi. Internetni tekshirib, qayta urinib ko'ring.");
      setBusy(false);
    }
  }

  return (
    <div className="grid min-h-screen place-items-center p-4">
      <form onSubmit={submit} className="glass-4 w-full max-w-md rounded-[30px] p-6 sm:p-8">
        <Logo href="/" />
        <div className="eyebrow mt-6 text-ink-500">Oxirgi qadam</div>
        <h1 className="mt-1 text-3xl sm:text-4xl">Tanishib olaylik</h1>
        <p className="mt-2 text-[15px] text-ink-600">Ismingizni yozing — platforma IELTS Academic bo&apos;yicha tayyorlanishga moslashadi.</p>
        <div className="mt-6">
          <ProfileFields first={v.first} last={v.last} onChange={(p) => setV((s) => ({ ...s, ...p }))} />
        </div>
        {error && <p className="mt-3 rounded-2xl bg-red-500/15 px-4 py-3 text-sm font-medium text-red-700">{error}</p>}
        <button disabled={busy || !ok} className="btn-primary mt-6 w-full py-3.5 text-[15px] disabled:opacity-50">
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
          Davom etish
          {!busy && <ArrowRight className="h-4 w-4" />}
        </button>
      </form>
    </div>
  );
}

/** So'rovnomadan keyin bir marta chiqadigan Pro tariflari oynasi. */
export function ProPromo() {
  const user = useUser();
  const router = useRouter();
  const show = needsProPromo(user);
  const plans = usePlans();
  const [closed, setClosed] = useState(false);
  if (!show || closed || !plans?.length) return null;

  const close = () => {
    setClosed(true);
    void markPromoSeen();
  };
  return (
    <div className="glass-scrim fixed inset-0 z-50 flex items-end justify-center overflow-y-auto sm:items-center sm:p-5" role="dialog" aria-modal="true" onClick={close}>
      <div className="glass-4 w-full max-w-4xl rounded-b-none rounded-t-[30px] p-5 sm:rounded-[30px] sm:p-8" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-4 sm:gap-5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/brand/icons/pro.webp" alt="" className="page-art hidden h-24 w-24 shrink-0 object-contain sm:block" />
            <div>
            <div className="glass-badge inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider">
              <Crown className="h-3.5 w-3.5 text-brand-600" /> IDROK Pro
            </div>
            <h2 className="mt-3 text-3xl sm:text-4xl">Xush kelibsiz! Natijaga tezroq yeting</h2>
            <p className="mt-2 max-w-2xl text-[15px] text-ink-600">Pro bilan barcha video darslar va ularning AI ustozi ochiladi. Tarifni tanlang — adminga yuboriladigan tayyor xabar chiqadi.</p>
            </div>
          </div>
          <button onClick={close} aria-label="Yopish" className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[var(--glass-strong)] hover:bg-ink-200">
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="mt-6">
          <PlanCards
            plans={plans}
            onPick={(p) => {
              close();
              router.push(`/pro?plan=${encodeURIComponent(p.id)}`);
            }}
          />
        </div>
        <div className="mt-5 text-center">
          <button onClick={close} className="btn-ghost text-sm">Keyinroq, avval bepul sinab ko&apos;raman</button>
        </div>
      </div>
    </div>
  );
}
