"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Check, Loader2 } from "lucide-react";
import { supabase, useUser } from "@/lib/account";
import { Logo } from "./Logo";
import { ThemeToggle } from "./ThemeToggle";
import { PasswordInput } from "./PasswordInput";
import { Snowfall } from "@/components/Snowfall";
import { ProfileFields } from "./Onboarding";
import { metadataFor, seedLocal, type Course } from "@/lib/onboarding";

type Mode = "in" | "up" | "reset";

const ERRORS: [RegExp, string][] = [
  [/banned/i, "Hisobingiz bloklangan. Administratorga murojaat qiling."],
  [/invalid login credentials/i, "Email yoki parol noto'g'ri."],
  [/already registered|already been registered/i, "Bu email bilan hisob allaqachon bor. \"Kirish\" bo'limidan kiring."],
  [/email not confirmed/i, "Email hali tasdiqlanmagan. Pochtangizdagi havolani bosing."],
  [/password should be|at least 6/i, "Parol kamida 6 ta belgidan iborat bo'lsin."],
  [/rate limit|too many/i, "Juda ko'p urinish. Bir necha daqiqadan so'ng qayta urinib ko'ring."],
  [/provider is not enabled|unsupported provider/i, "Google orqali kirish hali yoqilmagan. Email bilan kiring."],
  [/invalid.*email|unable to validate email/i, "Email manzili noto'g'ri."],
];
const uz = (m: string) => ERRORS.find(([re]) => re.test(m))?.[1] ?? "Xatolik yuz berdi. Qayta urinib ko'ring.";

const POINTS = ["Natijalar saqlanib qoladi", "Telefon va kompyuterda bir xil", "AI ustoz har bir xatoni tushuntiradi"];

export function AuthForm() {
  const router = useRouter();
  const user = useUser();
  const [mode, setMode] = useState<Mode>("in");
  // Ro'yxatdan o'tish 2 qadam: 1) email + parol, 2) ism, familiya, kurs
  const [step, setStep] = useState<1 | 2>(1);
  const [first, setFirst] = useState("");
  const [last, setLast] = useState("");
  const [course, setCourse] = useState<Course | null>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState<string | null>(null);

  /** Kirgach qaytiladigan sahifa (?next=...). Faqat sayt ichidagi yo'l qabul qilinadi. */
  const nextPath = () => {
    const n = new URLSearchParams(window.location.search).get("next") ?? "";
    const home = course === "sat" ? "/sat" : "/dashboard";
    // "/\\evil.com" kabi manzillar brauzerda boshqa saytga aylanadi — manzil shu saytniki ekani aniq tekshiriladi
    if (!n.startsWith("/") || n.includes("\\") || /[\u0000-\u001f]/.test(n)) return home;
    try {
      const u = new URL(n, window.location.origin);
      if (u.origin !== window.location.origin || u.pathname.startsWith("/login")) return home;
      return u.pathname + u.search + u.hash;
    } catch {
      return home;
    }
  };
  useEffect(() => {
    if (user) router.replace(nextPath());
    // nextPath har renderda yangi; foydalanuvchi paydo bo'lgan paytdagi qiymat yetarli
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, router]);
  // Landingdan yoki yopiq sahifadan kelgan yangi odamga ro'yxatdan o'tish ko'rsatiladi
  useEffect(() => {
    let on = true;
    void Promise.resolve().then(() => {
      if (on && new URLSearchParams(window.location.search).get("new")) setMode("up");
    });
    return () => {
      on = false;
    };
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (mode === "up" && step === 1) {
      setError(null);
      setStep(2);
      return;
    }
    if (mode === "up" && !course) {
      setError("Qaysi kursni o'rganmoqchi ekaningizni tanlang.");
      return;
    }
    setBusy(true);
    setError(null);
    setSent(null);
    const auth = supabase().auth;
    const origin = window.location.origin;
    const mail = email.trim().toLowerCase();
    if (mode === "in") {
      const { error } = await auth.signInWithPassword({ email: mail, password });
      if (error) setError(uz(error.message));
    } else if (mode === "up") {
      const { data, error } = await auth.signUp({
        email: mail,
        password,
        options: { data: metadataFor({ first, last, course: course! }), emailRedirectTo: `${origin}${course === "sat" ? "/sat" : "/dashboard"}` },
      });
      if (error) {
        setError(uz(error.message));
        // Email/parol bilan bog'liq xato bo'lsa — birinchi qadamga qaytaramiz
        if (!/rate limit|too many/i.test(error.message)) setStep(1);
      } else if (data.session) seedLocal(first, course!);
      else setSent(`${email} manziliga tasdiqlash havolasi yuborildi. Uni bosing va shu yerdan kiring.`);
    } else {
      const { error } = await auth.resetPasswordForEmail(mail, { redirectTo: `${origin}/profile` });
      if (error) setError(uz(error.message));
      else setSent(`${email} manziliga havola yuborildi. U orqali kirib, Profil sahifasida yangi parol o'rnating.`);
    }
    setBusy(false);
  }

  async function google() {
    setError(null);
    const { error } = await supabase().auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}${nextPath()}` },
    });
    if (error) setError(uz(error.message));
  }

  const title = mode === "in" ? "Kirish." : mode === "up" ? "Hisob ochish." : "Parolni tiklash.";

  return (
    <div className="mx-auto grid min-h-screen w-full min-w-0 max-w-[1320px] gap-3 p-3 sm:gap-4 sm:p-6 lg:grid-cols-2">
      <Snowfall />
      <div className="flex flex-col justify-between gap-10 rounded-[28px] bg-amber-500 p-7 text-ink-900 sm:p-10">
        <div className="flex items-center justify-between">
          <Logo href="/" />
          <ThemeToggle />
        </div>
        <div>
          <h1 className="text-[clamp(3rem,9vw,7rem)] [overflow-wrap:anywhere]">{title}</h1>
          <ul className="mt-6 space-y-2.5">
            {POINTS.map((p) => (
              <li key={p} className="flex items-center gap-3 text-[15px] font-semibold">
                <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-ink-900 text-white">
                  <Check className="h-3.5 w-3.5" />
                </span>
                {p}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="flex flex-col justify-center rounded-[28px] bg-ink-100 p-7 sm:p-10">
        <div className="mx-auto w-full max-w-sm">
          {mode !== "reset" && (
            <div className="mb-6 flex rounded-full bg-white p-1">
              {(["in", "up"] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => {
                    setMode(m);
                    setStep(1);
                    setError(null);
                    setSent(null);
                  }}
                  className={`flex-1 rounded-full py-2.5 text-sm font-bold transition-colors ${mode === m ? "bg-ink-900 text-white" : "text-ink-600 hover:text-ink-900"}`}
                >
                  {m === "in" ? "Kirish" : "Ro'yxatdan o'tish"}
                </button>
              ))}
            </div>
          )}

          <form onSubmit={submit} className="space-y-3">
            {mode === "up" && step === 2 ? (
              <>
                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="font-bold text-ink-700">2-qadam: o&apos;zingiz haqingizda</span>
                  <button type="button" onClick={() => setStep(1)} className="font-semibold text-ink-500 hover:text-ink-900">← Orqaga</button>
                </div>
                <ProfileFields
                  first={first}
                  last={last}
                  course={course}
                  onChange={(v) => {
                    if (v.first !== undefined) setFirst(v.first);
                    if (v.last !== undefined) setLast(v.last);
                    if (v.course) setCourse(v.course);
                  }}
                />
              </>
            ) : (
            <>
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" autoComplete="email" autoCapitalize="none" autoCorrect="off" spellCheck={false} className="input" />
            {mode !== "reset" && (
              <PasswordInput
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={mode === "up" ? "Parol (kamida 6 ta belgi)" : "Parol"}
                autoComplete={mode === "up" ? "new-password" : "current-password"}
              />
            )}
            </>
            )}
            {error && <p role="alert" className="rounded-2xl bg-red-500/15 px-4 py-3 text-sm font-medium text-red-700">{error}</p>}
            {sent && <p role="status" className="rounded-2xl bg-emerald-500/15 px-4 py-3 text-sm font-medium text-emerald-700">{sent}</p>}
            <button disabled={busy} className="btn-primary w-full py-3.5 text-[15px]">
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              {mode === "in" ? "Kirish" : mode === "up" ? (step === 1 ? "Davom etish" : "Hisob ochish") : "Havola yuborish"}
              {!busy && <ArrowRight className="h-4 w-4" />}
            </button>
          </form>

          {mode !== "reset" && !(mode === "up" && step === 2) && (
            <>
              <div className="my-5 flex items-center gap-3 text-xs font-semibold uppercase tracking-widest text-ink-500">
                <span className="h-0.5 flex-1 bg-ink-900/10" />
                yoki
                <span className="h-0.5 flex-1 bg-ink-900/10" />
              </div>
              {/* Aniq tugma ko'rinishi: oq fon, ko'rinadigan hoshiya va soya; ustiga kelganda ko'tariladi */}
              <button
                type="button"
                onClick={google}
                className="btn-google flex w-full cursor-pointer items-center justify-center gap-2.5 rounded-full py-3.5 text-[15px] font-semibold"
              >
                <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" aria-hidden>
                  <path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5a5.5 5.5 0 0 1-2.4 3.6v3h3.9c2.300-2.100 3.500-5.200 3.500-8.800Z" />
                  <path fill="#34A853" d="M12 24c3.200 0 6-1.100 8-2.900l-3.900-3c-1.100.7-2.500 1.200-4.100 1.200-3.100 0-5.800-2.100-6.700-5H1.300v3.100A12 12 0 0 0 12 24Z" />
                  <path fill="#FBBC05" d="M5.300 14.300a7.200 7.200 0 0 1 0-4.600V6.600H1.300a12 12 0 0 0 0 10.800l4-3.100Z" />
                  <path fill="#EA4335" d="M12 4.800c1.800 0 3.300.6 4.600 1.800l3.400-3.400A12 12 0 0 0 1.300 6.600l4 3.100c.9-2.900 3.600-4.900 6.700-4.900Z" />
                </svg>
                Google orqali davom etish
              </button>
            </>
          )}

          <div className="mt-6 flex flex-wrap justify-between gap-2 text-sm font-semibold text-ink-600">
            {mode === "reset" ? (
              <button type="button" onClick={() => setMode("in")} className="hover:text-ink-900">← Kirishga qaytish</button>
            ) : (
              <button type="button" onClick={() => setMode("reset")} className="hover:text-ink-900">Parolni unutdingizmi?</button>
            )}

          </div>
        </div>
      </div>
    </div>
  );
}
