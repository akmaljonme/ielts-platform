"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Loader2 } from "lucide-react";
import { signOut, supabase, useUser } from "@/lib/account";
import { ROLE_HOME, useRole } from "@/lib/admin";
import { Logo } from "../Logo";
import { ThemeToggle } from "../ThemeToggle";
import { PasswordInput } from "../PasswordInput";

/** Admin kirish sahifasi: kirgach, hisob qaysi panelga tegishli bo'lsa, o'shanga yo'naltiradi. */
export function AdminLogin() {
  const router = useRouter();
  const user = useUser();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const role = useRole();
  const home = role ? ROLE_HOME[role] : null;
  const notAdmin = !!user && role !== undefined && !home;

  useEffect(() => {
    if (home) router.replace(home);
  }, [home, router]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const { error } = await supabase().auth.signInWithPassword({ email: email.trim().toLowerCase(), password: password.trim() });
    if (error) setError(/banned/i.test(error.message) ? "Bu hisob bloklangan." : /fetch|network/i.test(error.message) ? "Internet bilan bog'lanib bo'lmadi. Qayta urinib ko'ring." : "Email yoki parol noto'g'ri. Parolda katta-kichik harf farq qiladi — ko'z belgisini bosib tekshiring.");
    setBusy(false);
  }

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-md flex-col justify-center p-4">
      <div className="mb-6 flex items-center justify-between">
        <Logo href="/" />
        <ThemeToggle />
      </div>
      <div className="card p-7 sm:p-9">
        <div className="eyebrow text-brand-600">Boshqaruv</div>
        <h1 className="mt-3 text-5xl">Admin panel</h1>
        <p className="mt-3 text-sm text-ink-600">Super Admin va IELTS panellari alohida. Qaysi hisob bilan kirsangiz, o&apos;sha panel ochiladi.</p>

        {notAdmin && user ? (
          <div className="mt-6 space-y-4">
            <p className="rounded-2xl bg-red-500/20 px-4 py-3 text-sm font-medium text-red-700">{user.email} hisobi uchun boshqaruv paneli yo&apos;q.</p>
            <button onClick={() => void signOut()} className="btn w-full bg-white text-ink-900 hover:bg-amber-400">Boshqa hisob bilan kirish</button>
          </div>
        ) : (
          <form onSubmit={submit} className="mt-6 space-y-3">
            <input type="email" name="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Admin email" autoComplete="username" autoCapitalize="none" autoCorrect="off" spellCheck={false} className="input" />
            <PasswordInput name="password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Parol" autoComplete="current-password" />
            {error && <p role="alert" className="rounded-2xl bg-red-500/20 px-4 py-3 text-sm font-medium text-red-700">{error}</p>}
            <button disabled={busy || !!user} className="btn w-full bg-amber-500 py-3.5 text-[15px] text-ink-900 hover:bg-amber-400">
              {busy || user ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              Kirish {!busy && !user && <ArrowRight className="h-4 w-4" />}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
