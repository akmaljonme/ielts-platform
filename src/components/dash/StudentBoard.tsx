"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, FileText, Link2, Megaphone, Video } from "lucide-react";
import { supabase } from "@/lib/account";
import { useAttempts } from "@/lib/storage";
import { cn, fmtDate } from "@/lib/utils";
import { useNow } from "../useNow";

type Exam = "ielts" | "sat";
interface Ann { id: string; title: string; body: string; created_at: string }
interface Asg { id: string; title: string; note: string | null; href: string; ref_id: string; due_date: string | null; created_at: string }
interface Mat { id: string; title: string; description: string | null; kind: "link" | "video" | "file"; url: string }
const ICON = { link: Link2, video: Video, file: FileText } as const;

type Board = { ann: Ann[]; asg: Asg[]; mat: Mat[] };
const EMPTY: Board = { ann: [], asg: [], mat: [] };
// BoardTop va BoardMaterials bir xil ma'lumotni ishlatadi: so'rov bir marta yuboriladi (30 s kesh).
const cache = new Map<Exam, { at: number; p: Promise<Board> }>();
function fetchBoard(exam: Exam): Promise<Board> {
  const hit = cache.get(exam);
  if (hit && Date.now() - hit.at < 30_000) return hit.p;
  const db = supabase();
  const p = Promise.all([
    db.from("announcements").select("id,title,body,created_at").eq("published", true).or(`exam.is.null,exam.eq.${exam}`).order("created_at", { ascending: false }).limit(3),
    db.from("assignments").select("id,title,note,href,ref_id,due_date,created_at").eq("published", true).eq("exam", exam).order("created_at", { ascending: false }).limit(12),
    db.from("materials").select("id,title,description,kind,url").eq("published", true).eq("exam", exam).order("created_at", { ascending: false }).limit(12),
  ]).then(([a, s, m]) => ({ ann: (a.data as Ann[]) ?? [], asg: (s.data as Asg[]) ?? [], mat: (m.data as Mat[]) ?? [] }));
  cache.set(exam, { at: Date.now(), p });
  return p;
}

function useBoard(exam: Exam) {
  const [data, setData] = useState<Board>(EMPTY);
  useEffect(() => {
    let on = true;
    void fetchBoard(exam).then((d) => on && setData(d));
    return () => {
      on = false;
    };
  }, [exam]);
  return data;
}

/** Bosh sahifa tepasida: ustozlar yozgan e'lonlar va bergan topshiriqlar. Bo'sh bo'lsa, hech narsa ko'rsatmaydi. */
export function BoardTop({ exam }: { exam: Exam }) {
  const { ann, asg } = useBoard(exam);
  const [attempts] = useAttempts();
  const now = useNow();
  if (!ann.length && !asg.length) return null;
  const today = now ? new Date(now).toISOString().slice(0, 10) : "";

  return (
    <div className="mb-3 space-y-3">
      {ann.map((a) => (
        <div key={a.id} className="flex gap-4 rounded-[28px] bg-ink-900 p-5 text-white sm:p-6">
          <Megaphone className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />
          <div className="min-w-0">
            <div className="text-lg font-bold">{a.title}</div>
            <p className="mt-1 whitespace-pre-line text-sm leading-relaxed text-white/75">{a.body}</p>
            <div className="mt-2 text-xs text-white/50">{fmtDate(a.created_at, true)}</div>
          </div>
        </div>
      ))}

      {asg.length > 0 && (
        <section className="card p-5 sm:p-6">
          <div className="eyebrow track-eyebrow">Ustozdan</div>
          <h2 className="mt-2 text-3xl">Topshiriqlar</h2>
          <p className="mt-2 text-sm text-ink-600">Ustozingiz bergan testlar. Yechganingizdan so&apos;ng o&apos;zi bajarilgan deb belgilanadi.</p>
          <ul className="mt-4 space-y-2">
            {asg.map((a) => {
              const done = attempts.some((t) => t.refId === a.ref_id && t.at >= new Date(a.created_at).getTime());
              const late = !done && !!a.due_date && !!today && a.due_date < today;
              return (
                <li key={a.id} className="flex flex-wrap items-center gap-3 rounded-2xl bg-ink-100 p-3 pl-4">
                  <span className={cn("grid h-8 w-8 shrink-0 place-items-center rounded-full", done ? "bg-emerald-500 text-white" : "border-2 border-ink-900/25")}>
                    {done && <Check className="h-4 w-4" strokeWidth={3} />}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className={cn("font-bold", done && "line-through opacity-60")}>{a.title}</div>
                    <div className={cn("text-xs", late ? "font-semibold text-red-700" : "text-ink-600")}>
                      {a.due_date ? `${late ? "Muddati o'tgan" : "Muddat"}: ${fmtDate(a.due_date, true)}` : "Muddatsiz"}
                      {a.note ? ` · ${a.note}` : ""}
                    </div>
                  </div>
                  {!done && (
                    <Link href={a.href} className="btn-primary btn-sm">
                      Boshlash <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </div>
  );
}

/** Bosh sahifa pastida: o'quv materiallari. */
export function BoardMaterials({ exam }: { exam: Exam }) {
  const { mat } = useBoard(exam);
  if (!mat.length) return null;
  return (
    <section className="mt-14">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h2 className="text-4xl sm:text-5xl">Materiallar</h2>
        <p className="max-w-sm pb-1 text-sm font-semibold leading-snug text-ink-600">Ustozlaringiz qo&apos;shgan qo&apos;llanmalar, videolar va havolalar.</p>
      </div>
      <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {mat.map((m) => {
          const Icon = ICON[m.kind];
          return (
            <a key={m.id} href={m.url} target="_blank" rel="noreferrer" className="card group flex gap-4 p-5">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-ink-100">
                <Icon className="h-5 w-5" />
              </span>
              <span className="min-w-0">
                <span className="block font-bold">{m.title}</span>
                {m.description && <span className="mt-1 block text-sm text-ink-600">{m.description}</span>}
              </span>
            </a>
          );
        })}
      </div>
    </section>
  );
}
