"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Loader2 } from "lucide-react";
import { signOut, supabase, useUser } from "@/lib/account";
import { Logo } from "../Logo";
import { ThemeToggle } from "../ThemeToggle";

/** Admin kirish sahifasi: kirgach, hisob qaysi panelga tegishli bo'lsa, o'shanga yo'naltiradi. */
export function AdminLogin() {
  const router = useRouter();
  const user = useUser();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notAdmin, setNotAdmin] = useState(false);

  useEffect(() => {
    if (!user) return;
    let on = true;
    void supabase()
      .from("admins")
      .select("exam")
      .maybeSingle()
      .then(({ data }) => {
        if (!on) return;
        if (data?.exam) router.replace(`/admin/${data.exam}`);
        else setNotAdmin(true);
      });
    return () => {
      on = false;
    };
  }, [user, router]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setNotAdmin(false);
    const { error } = await supabase().auth.signInWithPassword({ email: email.trim(), password });
    if (error) setError("Email yoki parol noto'g'ri.");
    setBusy(false);
  }

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-md flex-col justify-center p-4">
      <div className="mb-6 flex items-center justify-between">
        <Logo href="/" />
        <ThemeToggle />
      </div>
      <div className="rounded-[28px] bg-ink-900 p-7 text-white sm:p-9">
        <div className="eyebrow text-amber-400">Boshqaruv</div>
        <h1 className="mt-3 text-5xl">Admin panel</h1>
        <p className="mt-3 text-sm text-white/70">IELTS va SAT panellari alohida. Qaysi hisob bilan kirsangiz, o&apos;sha panel ochiladi.</p>

        {notAdmin && user ? (
          <div className="mt-6 space-y-4">
            <p className="rounded-2xl bg-red-500/20 px-4 py-3 text-sm font-medium text-red-200">{user.email} hisobida admin huquqi yo&apos;q.</p>
            <button onClick={() => void signOut()} className="btn w-full bg-white text-ink-900 hover:bg-amber-400">Boshqa hisob bilan kirish</button>
          </div>
        ) : (
          <form onSubmit={submit} className="mt-6 space-y-3">
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Admin email" autoComplete="username" className="input" />
            <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Parol" autoComplete="current-password" className="input" />
            {error && <p className="rounded-2xl bg-red-500/20 px-4 py-3 text-sm font-medium text-red-200">{error}</p>}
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
