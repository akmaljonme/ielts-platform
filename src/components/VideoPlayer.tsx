"use client";
import { useEffect, useRef, useState } from "react";
import { Check, Loader2, Lock, PlayCircle, Send, Sparkles, X } from "lucide-react";
import { LessonPlayer, type LessonSlide } from "./LessonPlayer";
import Link from "next/link";
import { aiFetch, supabase, useUser } from "@/lib/account";
import { useStore } from "@/lib/storage";
import { cn, toEmbed } from "@/lib/utils";
import type { VideoRow } from "@/lib/videos";
import { Markdown } from "./Markdown";
import { useAIStream } from "./useAIStream";

type Msg = { role: "user" | "assistant"; content: string };
interface QuizQ { q: string; options: string[]; answer: number; why: string }
interface Saved { notes?: string; quiz?: QuizQ[]; chat?: Msg[]; lesson?: LessonSlide[] }
const TABS = [["lesson", "AI dars"], ["notes", "Konspekt"], ["chat", "Ustozdan so'rash"], ["quiz", "Mini-test"]] as const;
type Tab = (typeof TABS)[number][0];

/**
 * Videoni ochadi. Manzil alohida jadvalda turadi va baza uni faqat ko'rishga haqli
 * odamga beradi (tekin video — hammaga, premium — premium o'quvchiga). Fayl bo'lsa,
 * bir soatlik vaqtinchalik havola olinadi. Yonida AI ustoz: konspekt, savol-javob, mini-test.
 */
export type VideoSrc = { url: string; file: boolean; notes: string | null } | null | undefined;

/** Video manbasi: undefined = yuklanmoqda, null = ruxsat yo'q (Pro kerak) */
export function useVideoSource(videoId: string): VideoSrc {
  const user = useUser();
  const [state, setState] = useState<{ id: string; src: VideoSrc } | null>(null);
  useEffect(() => {
    let on = true;
    (async () => {
      const { data } = await supabase().from("video_sources").select("url,path,notes").eq("video_id", videoId).maybeSingle();
      if (!on) return;
      if (!data) return setState({ id: videoId, src: null });
      const notes = (data.notes as string | null) ?? null;
      if (data.path) {
        const { data: signed } = await supabase().storage.from("videos").createSignedUrl(data.path as string, 3600);
        if (on) setState({ id: videoId, src: signed?.signedUrl ? { url: signed.signedUrl, file: true, notes } : null });
      } else {
        const url = data.url as string;
        setState({ id: videoId, src: { url: toEmbed(url), file: /\.(mp4|webm|mov)(\?|$)/i.test(url), notes } });
      }
    })();
    return () => {
      on = false;
    };
  }, [videoId, user]);
  return state?.id === videoId ? state.src : undefined;
}

/** Videoning o'zi (yoki Pro kerakligi haqidagi xabar). Ota blok 16:9 o'lchamni beradi. */
export function VideoStage({ title, src }: { title: string; src: VideoSrc }) {
  if (src === undefined) return <Loader2 className="h-7 w-7 animate-spin" style={{ color: "#ffffff" }} />;
  if (src === null)
    return (
      <div className="max-w-sm p-6 text-center" style={{ color: "#ffffff" }}>
        <Lock className="mx-auto h-8 w-8 text-amber-400" />
        <div className="mt-3 text-lg font-extrabold">Bu dars Pro obunada</div>
        <p className="mt-2 text-sm opacity-70">Pro yoqilgach, barcha video darslar ochiladi. Yoqish uchun Telegram orqali adminga yoziladi — bir daqiqalik ish.</p>
        <Link href="/pro" className="btn-primary mt-4">Pro olish</Link>
      </div>
    );
  return src.file ? (
    <video src={src.url} controls controlsList="nodownload" className="h-full w-full" />
  ) : (
    <iframe src={src.url} title={title} allow="accelerometer; autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen className="h-full w-full" />
  );
}

/**
 * Videoni oynada ochadi (admin panelda ko'rib chiqish uchun). O'quvchilar uchun to'liq
 * sahifa — VideoWatch. Manzil alohida jadvalda turadi va baza uni faqat ko'rishga haqli
 * odamga beradi (tekin video — hammaga, Pro — Pro o'quvchiga).
 */
export function VideoPlayer({ video, onClose }: { video: VideoRow; onClose: () => void }) {
  const user = useUser();
  const src = useVideoSource(video.id);

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/80 p-2 sm:p-5 lg:items-center" onClick={onClose}>
      <div className="w-full max-w-7xl overflow-hidden rounded-3xl bg-white" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between gap-4 border-b-2 border-ink-100 py-2.5 pl-5 pr-2.5">
          <h3 className="plain-heading min-w-0 truncate text-base font-extrabold sm:text-lg">{video.title}</h3>
          <button onClick={onClose} aria-label="Yopish" className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-ink-100 hover:bg-ink-200">
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="grid lg:h-[min(80vh,680px)] lg:grid-cols-[minmax(0,1.65fr)_minmax(340px,1fr)]">
          <div className="grid place-items-center bg-black">
            <div className="grid aspect-video w-full place-items-center">
              <VideoStage title={video.title} src={src} />
            </div>
          </div>
          {src ? <VideoTeacher video={video} teacherNotes={src.notes} signedIn={Boolean(user)} /> : <div className="hidden lg:block" />}
        </div>
      </div>
    </div>
  );
}

/** Video yonidagi AI ustoz. Konspekt va mini-test bir marta olinadi va shu qurilmada saqlanadi. */
/** `page` — to'liq sahifadagi keng ko'rinish (o'quvchilar uchun): katta yozuv, balandlik cheklanmagan, "AI dars" yorlig'i bor. */
export function VideoTeacher({ video, teacherNotes, signedIn, page }: { video: VideoRow; teacherNotes: string | null; signedIn: boolean; page?: boolean }) {
  const [tab, setTab] = useState<Tab>(page ? "lesson" : "notes");
  const [lessonBusy, setLessonBusy] = useState(false);
  const [lessonError, setLessonError] = useState<string | null>(null);
  async function makeLesson() {
    setLessonBusy(true);
    setLessonError(null);
    try {
      const res = await aiFetch("/api/ai/video", { videoId: video.id, mode: "lesson" });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(j.error || "AI bilan bog'lanib bo'lmadi.");
      setSaved({ ...saved, lesson: j.slides as LessonSlide[] });
    } catch (e) {
      setLessonError((e as Error).message);
    } finally {
      setLessonBusy(false);
    }
  }
  const [saved, setSaved] = useStore<Saved>(`video-ai:${video.id}`, {});
  const notesAi = useAIStream("/api/ai/video");
  const chatAi = useAIStream("/api/ai/video");
  const [quizBusy, setQuizBusy] = useState(false);
  const [quizError, setQuizError] = useState<string | null>(null);
  const [picked, setPicked] = useState<Record<number, number>>({});
  const [input, setInput] = useState("");
  const endRef = useRef<HTMLDivElement>(null);
  const chat = saved.chat ?? [];

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [chat.length, chatAi.text]);

  async function makeNotes() {
    const text = await notesAi.run({ videoId: video.id, mode: "notes" });
    if (text) setSaved({ ...saved, notes: text });
  }
  async function makeQuiz() {
    setQuizBusy(true);
    setQuizError(null);
    setPicked({});
    try {
      const res = await aiFetch("/api/ai/video", { videoId: video.id, mode: "quiz" });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(j.error || "AI bilan bog'lanib bo'lmadi.");
      setSaved({ ...saved, quiz: j.questions as QuizQ[] });
    } catch (e) {
      setQuizError((e as Error).message);
    } finally {
      setQuizBusy(false);
    }
  }
  async function ask(text: string) {
    const t = text.trim();
    if (!t || chatAi.loading) return;
    const next: Msg[] = [...chat, { role: "user", content: t }];
    setSaved({ ...saved, chat: next });
    setInput("");
    const reply = await chatAi.run({ videoId: video.id, mode: "chat", messages: next.slice(-12) });
    if (reply) setSaved({ ...saved, chat: [...next, { role: "assistant", content: reply }] });
    chatAi.setText("");
  }

  const notes = teacherNotes || saved.notes || notesAi.text;
  const quiz = saved.quiz;
  const right = quiz ? quiz.filter((q, i) => picked[i] === q.answer).length : 0;
  const login = (
    <p className="rounded-2xl bg-ink-100 p-4 text-sm text-ink-700">
      AI ustozdan foydalanish uchun <Link href="/login" className="font-bold underline">hisobingizga kiring</Link>.
    </p>
  );

  return (
    <div className={page ? "card flex flex-col overflow-hidden p-0" : "flex h-[70vh] min-h-0 flex-col overflow-hidden border-ink-100 lg:h-full lg:border-l-2"}>
      <div className={cn("flex shrink-0 gap-1 border-b-2 border-ink-100", page ? "overflow-x-auto p-2.5 sm:p-3" : "p-2")}>
        {TABS.filter(([k]) => page || k !== "lesson").map(([k, l]) => (
          <button key={k} onClick={() => setTab(k)} className={cn("flex-1 whitespace-nowrap rounded-full font-extrabold", page ? "px-4 py-3 text-sm sm:text-base" : "px-2 py-2 text-xs sm:text-sm", tab === k ? "bg-ink-900 text-white" : "text-ink-600 hover:bg-ink-100")}>
            {l}
          </button>
        ))}
      </div>

      <div className={page ? cn("min-h-[380px] [&_.md]:text-[17px] [&_.md]:leading-[1.7]", tab === "lesson" && saved.lesson?.length ? "p-3 sm:p-4" : "p-5 sm:p-8") : "min-h-0 flex-1 overflow-y-auto p-4"}>
        {tab === "lesson" &&
          (saved.lesson?.length ? (
            <LessonPlayer slides={saved.lesson} onRedo={() => void makeLesson()} busy={lessonBusy} />
          ) : !signedIn ? (
            login
          ) : (
            <div className="mx-auto max-w-md py-10 text-center">
              <Sparkles className="mx-auto h-9 w-9 text-amber-500" />
              <div className="mt-3 text-xl font-extrabold">AI ustoz darsni tushuntirib beradi</div>
              <p className="mt-2 text-[15px] leading-relaxed text-ink-600">Mavzu qadam-baqadam, misollar bilan, katta ekranda ko&apos;rsatiladi — o&apos;zi ketadi, xohlasangiz to&apos;xtatib, orqaga qaytarasiz.</p>
              <button onClick={() => void makeLesson()} disabled={lessonBusy} className="btn-primary mt-5 px-7 py-3 text-base">
                {lessonBusy ? <Loader2 className="h-4 w-4 animate-spin" /> : <PlayCircle className="h-5 w-5" />} {lessonBusy ? "Dars tayyorlanmoqda…" : "Darsni boshlash"}
              </button>
              {lessonError && <p className="mt-3 text-sm font-medium text-red-700">{lessonError}</p>}
            </div>
          ))}

        {tab === "notes" &&
          (notes ? (
            <>
              {teacherNotes && <div className="eyebrow mb-2 text-ink-500">Ustoz konspekti</div>}
              <Markdown>{notes}</Markdown>
            </>
          ) : !signedIn ? (
            login
          ) : (
            <div className="py-6 text-center">
              <Sparkles className="mx-auto h-7 w-7 text-amber-500" />
              <div className="mt-2 font-extrabold">Dars konspekti</div>
              <p className="mx-auto mt-1 max-w-xs text-sm text-ink-600">AI ustoz darsning asosiy qoidalari, ko&apos;p uchraydigan xatolar va eslab qolish kerak bo&apos;lgan narsalarni yozib beradi.</p>
              <button onClick={() => void makeNotes()} disabled={notesAi.loading} className="btn-primary mt-4">
                {notesAi.loading && <Loader2 className="h-4 w-4 animate-spin" />} Konspekt yozib ber
              </button>
              {notesAi.error && <p className="mt-3 text-sm font-medium text-red-700">{notesAi.error}</p>}
            </div>
          ))}

        {tab === "chat" &&
          (!signedIn ? (
            login
          ) : (
            <div className="space-y-3">
              {chat.length === 0 && !chatAi.loading && (
                <div>
                  <p className="text-sm text-ink-600">Darsda tushunmagan joyingizni so&apos;rang — ustoz kabi tushuntirib beraman.</p>
                  <div className="mt-3 grid gap-2">
                    {["Shu darsni oddiy so'zlar bilan qayta tushuntiring", "Bitta misol bilan ko'rsatib bering", "Imtihonda bu qoidani qanday qo'llayman?"].map((s) => (
                      <button key={s} onClick={() => void ask(s)} className="rounded-2xl bg-ink-100 px-3.5 py-2.5 text-left text-sm font-semibold hover:bg-ink-200">{s}</button>
                    ))}
                  </div>
                </div>
              )}
              {chat.map((m, i) =>
                m.role === "user" ? (
                  <div key={i} className="ml-8 whitespace-pre-wrap rounded-2xl rounded-br-sm bg-ink-900 px-3.5 py-2.5 text-sm text-white">{m.content}</div>
                ) : (
                  <div key={i} className="mr-4 rounded-2xl rounded-tl-sm bg-ink-100 px-3.5 py-3"><Markdown>{m.content}</Markdown></div>
                ),
              )}
              {chatAi.loading && <div className="mr-4 rounded-2xl rounded-tl-sm bg-ink-100 px-3.5 py-3"><Markdown>{chatAi.text || "Ustoz yozmoqda…"}</Markdown></div>}
              {chatAi.error && <p className="text-sm font-medium text-red-700">{chatAi.error}</p>}
              <div ref={endRef} />
            </div>
          ))}

        {tab === "quiz" &&
          (!signedIn ? (
            login
          ) : !quiz ? (
            <div className="py-6 text-center">
              <Check className="mx-auto h-7 w-7 text-emerald-600" />
              <div className="mt-2 font-extrabold">Tushunganingizni tekshiring</div>
              <p className="mx-auto mt-1 max-w-xs text-sm text-ink-600">Videoni ko&apos;rib bo&apos;lgach, 4 ta qisqa savolga javob bering.</p>
              <button onClick={() => void makeQuiz()} disabled={quizBusy} className="btn-primary mt-4">
                {quizBusy && <Loader2 className="h-4 w-4 animate-spin" />} Mini-testni boshlash
              </button>
              {quizError && <p className="mt-3 text-sm font-medium text-red-700">{quizError}</p>}
            </div>
          ) : (
            <div className="space-y-5">
              {quiz.map((q, i) => {
                const mine = picked[i];
                return (
                  <div key={i}>
                    <div className="text-sm font-extrabold">{i + 1}. {q.q}</div>
                    <div className="mt-2 grid gap-1.5">
                      {q.options.map((o, k) => (
                        <button
                          key={k}
                          disabled={mine !== undefined}
                          onClick={() => setPicked({ ...picked, [i]: k })}
                          className={cn(
                            "rounded-xl border-2 px-3 py-2 text-left text-sm font-semibold",
                            mine === undefined ? "border-ink-200 hover:border-ink-900" : k === q.answer ? "border-emerald-500 bg-emerald-500/15" : k === mine ? "border-red-500 bg-red-500/15" : "border-ink-100 opacity-60",
                          )}
                        >
                          {o}
                        </button>
                      ))}
                    </div>
                    {mine !== undefined && <p className="mt-2 text-sm leading-relaxed text-ink-700">{mine === q.answer ? "To'g'ri. " : "Noto'g'ri. "}{q.why}</p>}
                  </div>
                );
              })}
              {Object.keys(picked).length === quiz.length && (
                <div className="rounded-2xl bg-ink-100 p-4 text-sm font-bold">
                  Natija: {right}/{quiz.length}. {right === quiz.length ? "Darsni yaxshi o'zlashtirdingiz!" : "Xato qilgan joylaringizni videodan qayta ko'ring yoki ustozdan so'rang."}
                  <button onClick={() => void makeQuiz()} disabled={quizBusy} className="btn-secondary btn-sm mt-3 block">Yangi savollar</button>
                </div>
              )}
            </div>
          ))}
      </div>

      {tab === "chat" && signedIn && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void ask(input);
          }}
          className={cn("flex shrink-0 gap-2 border-t-2 border-ink-100", page ? "sticky bottom-0 bg-white p-4" : "p-3")}
        >
          <input value={input} onChange={(e) => setInput(e.target.value.slice(0, 1000))} placeholder="Savolingizni yozing…" className="input" />
          <button disabled={!input.trim() || chatAi.loading} className="btn-primary px-3" title="Yuborish">
            <Send className="h-4 w-4" />
          </button>
        </form>
      )}
    </div>
  );
}
