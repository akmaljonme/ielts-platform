"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2, LogOut } from "lucide-react";
import { signOut, useUser } from "@/lib/account";
import { ROLE_HOME, ROLE_LABEL, useRole } from "@/lib/admin";
import { Logo } from "../Logo";
import { ThemeToggle } from "../ThemeToggle";
import { Essays, Students } from "./AdminPanel";
import { VideosAdmin } from "./VideosAdmin";
import { cn } from "@/lib/utils";

/** O'qituvchi paneli: faqat o'ziga biriktirilgan o'quvchilar, ularning natijalari va ishlari. */
export function TeacherPanel() {
  const router = useRouter();
  const user = useUser();
  const role = useRole();
  const [tab, setTab] = useState<"students" | "essays" | "videos">("students");

  useEffect(() => {
    if (user === null) router.replace("/admin");
  }, [user, router]);

  if (!user || role === undefined)
    return (
      <div className="grid min-h-screen place-items-center">
        <Loader2 className="h-6 w-6 animate-spin text-ink-500" />
      </div>
    );

  const exam = role === "sat_teacher" ? "sat" : role === "ielts_teacher" ? "ielts" : null;
  if (!exam)
    return (
      <div className="mx-auto flex min-h-screen max-w-md flex-col justify-center p-4">
        <div className="card p-8">
          <h1 className="text-4xl">Ruxsat yo&apos;q</h1>
          <p className="mt-3 text-sm text-ink-600">{user.email} hisobi o&apos;qituvchi emas.{role ? ` Roli: ${ROLE_LABEL[role]}.` : ""}</p>
          <div className="mt-6 flex flex-wrap gap-2">
            {role && ROLE_HOME[role] && <Link href={ROLE_HOME[role]!} className="btn-primary">O&apos;z panelimga o&apos;tish</Link>}
            <button onClick={() => void signOut()} className="btn-secondary">Chiqish</button>
          </div>
        </div>
      </div>
    );

  return (
    <div className="mx-auto w-full max-w-6xl p-3 sm:p-6">
      <header className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-4">
          <Logo href="/" />
          <div>
            <div className="eyebrow text-ink-500">{ROLE_LABEL[role!]}</div>
            <h1 className="mt-0.5 text-4xl">O&apos;qituvchi paneli</h1>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="hidden text-sm font-medium text-ink-600 sm:block">{user.email}</span>
          <ThemeToggle />
          <button onClick={() => void signOut()} className="btn-secondary btn-sm">
            <LogOut className="h-3.5 w-3.5" /> Chiqish
          </button>
        </div>
      </header>
      <div className="mb-4 flex gap-2">
        {([["students", "O'quvchilarim"], ...(exam === "ielts" ? ([["essays", "Insho va Speaking"]] as const) : []), ["videos", "Video darslar"]] as const).map(([k, l]) => (
          <button key={k} onClick={() => setTab(k)} className={cn("rounded-full px-4 py-2 text-sm font-bold", tab === k ? "bg-ink-900 text-white" : "bg-ink-100 text-ink-700")}>
            {l}
          </button>
        ))}
      </div>
      {tab === "students" ? <Students exam={exam} teacher /> : tab === "essays" ? <Essays exam={exam} /> : <VideosAdmin exam={exam} />}
    </div>
  );
}
