import Link from "next/link";
import { ArrowRight, ArrowUpRight, Check, Clock, Lock, X } from "lucide-react";
import { Logo } from "@/components/Logo";
import { BRAND } from "@/lib/brand";

const MODULES = [
  { n: "01", title: "Reading", color: "bg-brand-500", text: "Savol turlari, alohida passage'lar va to'liq mock. Har bir xatoda javob matnning qayerida ekani belgilab ko'rsatiladi." },
  { n: "02", title: "Listening", color: "bg-red-500", text: "To'rt bo'limli testlar. Yechib bo'lgach skript ochiladi va har bir javob aytilgan joy ko'rinadi." },
  { n: "03", title: "Writing", color: "bg-amber-500", text: "Task 1 va Task 2. To'rt mezon bo'yicha band, essedagi xatolar va o'z g'oyalaringiz asosida Band 8 namunasi." },
  { n: "04", title: "Speaking", color: "bg-ink-900 text-white", text: "American va British shadowing. Part 1–3 mock'da javoblaringiz yozib olinadi va saqlanadi." },
  { n: "05", title: "Lug'at", color: "bg-white", text: "Notanish so'zni matnning o'zida saqlang. Mavzuli lug'at: so'zlar, maqola, speaking savollari, esse." },
  { n: "06", title: "AI Ustoz", color: "bg-amber-300", text: "Nega bu javob to'g'ri? Nega meniki xato? Istalgan payt, o'zbek tilida tushuntiradi." },
];

export default function Landing() {
  return (
    <div className="bg-ink-100">
      <header className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Logo />
        <nav className="hidden items-center gap-7 text-sm font-semibold text-ink-700 md:flex">
          <a href="#modules" className="hover:text-ink-900 hover:underline hover:decoration-red-500 hover:decoration-2 hover:underline-offset-4">Bo&apos;limlar</a>
          <a href="#method" className="hover:text-ink-900 hover:underline hover:decoration-red-500 hover:decoration-2 hover:underline-offset-4">Metodika</a>
          <a href="#exam" className="hover:text-ink-900 hover:underline hover:decoration-red-500 hover:decoration-2 hover:underline-offset-4">Imtihon rejimi</a>
          <a href="#pricing" className="hover:text-ink-900 hover:underline hover:decoration-red-500 hover:decoration-2 hover:underline-offset-4">Tariflar</a>
        </nav>
        <Link href="/dashboard" className="btn-secondary">
          Kirish
        </Link>
      </header>

      {/* ---------- Hero ---------- */}
      <section className="mx-auto grid max-w-6xl gap-10 px-4 pb-16 pt-10 sm:px-6 lg:grid-cols-[1.05fr_1fr] lg:items-center lg:pt-16">
        <div>
          <div className="eyebrow mb-5 inline-flex items-center gap-2 rounded-md border-[1.5px] border-ink-900 bg-white px-2.5 py-1.5">
            <span className="h-2 w-2 rounded-full bg-red-500" /> IELTS Academic · o&apos;zbek tilida
          </div>
          <h1 className="text-[clamp(2.75rem,7vw,5.25rem)] font-extrabold leading-[0.95] text-ink-900">
            Yuqori band — <br />
            omad emas, <span className="marker">tizim.</span>
          </h1>
          <p className="mt-6 max-w-lg text-lg leading-relaxed text-ink-700">
            Avval savol turlari, keyin passage&apos;lar, so&apos;ng haqiqiy imtihondek mock. Har bir xatoingiz nima uchun xato ekanini AI ustoz o&apos;zbekcha tushuntiradi.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-5">
            <Link href="/dashboard" className="btn-primary px-6 py-3.5 text-base">
              Bepul boshlash <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/reading/mock/rm-1" className="group inline-flex items-center gap-1.5 text-base font-semibold underline decoration-2 underline-offset-4">
              Mock testni sinab ko&apos;rish <ArrowUpRight className="h-4 w-4 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </Link>
          </div>
        </div>

        {/* Rang bloklari kompozitsiyasi */}
        <div className="grid grid-cols-6 grid-rows-[auto_auto_auto] gap-3">
          <div className="col-span-6 rounded-2xl border-[1.5px] border-ink-900 bg-brand-500 p-4 sm:col-span-4 sm:row-span-2">
            <div className="eyebrow text-ink-900">Reading · True / False / Not Given</div>
            <div className="mt-3 rounded-xl border-[1.5px] border-ink-900 bg-white p-4 shadow-md">
              <p className="font-serif text-[15px] leading-relaxed text-ink-800">
                Over the past two decades, flat roofs in many large cities have been converted into gardens.{" "}
                <mark className="evidence">Some are purely decorative, but a growing number are used to grow vegetables.</mark>
              </p>
              <div className="mt-3 border-t-[1.5px] border-dashed border-ink-300 pt-3 text-sm">
                <div className="font-semibold">1. All rooftop gardens are created in order to grow food.</div>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  <span className="chip border-[1.5px] border-ink-300 text-ink-400">TRUE</span>
                  <span className="chip border-[1.5px] border-ink-900 bg-emerald-400 text-ink-900">
                    <Check className="h-3 w-3" /> FALSE
                  </span>
                  <span className="chip border-[1.5px] border-ink-300 text-ink-400">NOT GIVEN</span>
                </div>
              </div>
            </div>
          </div>
          <div className="col-span-3 flex flex-col justify-between rounded-2xl border-[1.5px] border-ink-900 bg-ink-900 p-4 text-white sm:col-span-2">
            <div className="eyebrow flex items-center gap-1.5 text-red-400">
              <Lock className="h-3 w-3" /> Exam
            </div>
            <div className="mt-6 font-display text-4xl font-extrabold tabular-nums">59:42</div>
          </div>
          <div className="col-span-3 flex flex-col justify-between rounded-2xl border-[1.5px] border-ink-900 bg-amber-500 p-4 sm:col-span-2">
            <div className="eyebrow">Maqsad</div>
            <div className="mt-6 font-display text-4xl font-extrabold">7.5</div>
          </div>
          <div className="col-span-6 rounded-2xl border-[1.5px] border-ink-900 bg-red-500 p-4">
            <div className="eyebrow">AI ustoz</div>
            <p className="mt-2 text-[15px] font-medium leading-snug text-ink-900">
              Tuzoq so&apos;z — <b>&quot;All&quot;</b>. Matnda ba&apos;zi bog&apos;lar &quot;purely decorative&quot; deyilgan, demak hammasi ham oziq-ovqat uchun emas. Javob: FALSE.
            </p>
          </div>
        </div>
      </section>

      {/* ---------- Lenta ---------- */}
      <div className="overflow-hidden border-y-[1.5px] border-ink-900 bg-ink-900 py-3 text-white">
        <div className="flex gap-8 whitespace-nowrap font-display text-lg font-extrabold uppercase tracking-wide">
          {Array.from({ length: 3 }).flatMap((_, k) =>
            ["Reading", "Listening", "Writing", "Speaking", "Lug'at", "Mock test"].map((w, i) => (
              <span key={`${k}-${i}`} className="flex items-center gap-8">
                {w}
                <span className={`h-2.5 w-2.5 rotate-45 ${["bg-red-500", "bg-amber-500", "bg-brand-500"][i % 3]}`} />
              </span>
            )),
          )}
        </div>
      </div>

      {/* ---------- Bo'limlar ---------- */}
      <section id="modules" className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
          <div className="lg:sticky lg:top-8 lg:self-start">
            <div className="eyebrow text-red-600">Ichida nima bor</div>
            <h2 className="mt-2 text-4xl font-extrabold leading-[1.05] sm:text-5xl">Olti bo&apos;lim. Bitta joyda.</h2>
            <p className="mt-4 text-ink-700">Kitob, telegram kanal va alohida test saytlari orasida yugurish shart emas.</p>
          </div>
          <div className="overflow-hidden rounded-2xl border-[1.5px] border-ink-900 bg-white">
            {MODULES.map((m, i) => (
              <div key={m.n} className={`grid grid-cols-[auto_1fr] items-start gap-5 p-5 sm:p-6 ${i ? "border-t-[1.5px] border-ink-900" : ""}`}>
                <div className={`grid h-12 w-12 place-items-center rounded-xl border-[1.5px] border-ink-900 font-display text-lg font-extrabold ${m.color}`}>{m.n}</div>
                <div>
                  <h3 className="text-2xl font-extrabold">{m.title}</h3>
                  <p className="mt-1 max-w-xl leading-relaxed text-ink-700">{m.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- Metodika ---------- */}
      <section id="method" className="border-y-[1.5px] border-ink-900 bg-white py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="eyebrow text-red-600">Metodika</div>
          <h2 className="mt-2 max-w-2xl text-4xl font-extrabold leading-[1.05] sm:text-5xl">Tasodifiy test yechish emas. Uch bosqich.</h2>
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {[
              { n: "1", t: "Savol turlari", d: "Har bir savol turini strategiyasi bilan alohida mashq qilasiz. Qaysi turda oqsayotganingiz ko'rinib turadi.", c: "bg-brand-500" },
              { n: "2", t: "Passage va bo'limlar", d: "Bitta passage yoki bitta listening bo'limi. Vaqt bosimisiz, har bir javobning izohi bilan.", c: "bg-amber-500" },
              { n: "3", t: "To'liq mock", d: "40 savol, taymer, qat'iy qoidalar. Oxirida taxminiy band va zaif joylar ro'yxati.", c: "bg-red-500" },
            ].map((s) => (
              <div key={s.n} className={`flex min-h-64 flex-col justify-between rounded-2xl border-[1.5px] border-ink-900 p-6 ${s.c}`}>
                <div className="font-display text-7xl font-extrabold leading-none text-ink-900">{s.n}</div>
                <div>
                  <h3 className="text-2xl font-extrabold">{s.t}</h3>
                  <p className="mt-2 font-medium leading-relaxed text-ink-900/85">{s.d}</p>
                </div>
              </div>
            ))}
          </div>
          <p className="mt-5 text-sm text-ink-600">Istalgan bosqichdan boshlash mumkin — platforma faqat tavsiya beradi.</p>
        </div>
      </section>

      {/* ---------- Imtihon rejimi ---------- */}
      <section id="exam" className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <div className="grid overflow-hidden rounded-2xl border-[1.5px] border-ink-900 lg:grid-cols-2">
          <div className="bg-ink-900 p-8 text-white sm:p-10">
            <div className="eyebrow flex items-center gap-2 text-red-400">
              <Lock className="h-3.5 w-3.5" /> Imtihon rejimi
            </div>
            <h2 className="mt-3 text-4xl font-extrabold leading-[1.05] sm:text-5xl">Imtihon kuni hech narsa yangilik bo&apos;lmasin.</h2>
            <div className="mt-8 inline-flex items-center gap-3 rounded-xl border-[1.5px] border-white/30 px-4 py-3">
              <Clock className="h-5 w-5 text-amber-400" />
              <span className="font-display text-3xl font-extrabold tabular-nums">60:00</span>
            </div>
          </div>
          <div className="grid bg-white sm:grid-cols-2">
            <div className="border-b-[1.5px] border-ink-900 p-6 sm:border-b-0 sm:border-r-[1.5px]">
              <div className="eyebrow mb-3 text-ink-500">Bo&apos;ladi</div>
              <ul className="space-y-3 text-[15px] font-medium">
                {["Taymer, vaqt tugasa avtomatik topshiriladi", "Audio faqat bir marta", "To'liq ekran", "Savollar navigatori va belgilash"].map((x) => (
                  <li key={x} className="flex gap-2.5">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" strokeWidth={3} /> {x}
                  </li>
                ))}
              </ul>
            </div>
            <div className="p-6">
              <div className="eyebrow mb-3 text-ink-500">Bo&apos;lmaydi</div>
              <ul className="space-y-3 text-[15px] font-medium">
                {["Javobni oldindan tekshirish", "Lug'at va AI yordami", "Nusxa olish, qidiruv", "Pauza"].map((x) => (
                  <li key={x} className="flex gap-2.5">
                    <X className="mt-0.5 h-4 w-4 shrink-0 text-red-500" strokeWidth={3} /> {x}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- Tariflar ---------- */}
      <section id="pricing" className="mx-auto max-w-4xl px-4 pb-24 sm:px-6">
        <h2 className="text-center text-4xl font-extrabold sm:text-5xl">Tariflar</h2>
        <div className="mt-10 grid gap-5 md:grid-cols-2">
          <div className="card p-7">
            <div className="eyebrow text-ink-500">Bepul</div>
            <div className="mt-2 font-display text-5xl font-extrabold">0 so&apos;m</div>
            <ul className="mt-6 space-y-2.5 text-[15px]">
              {["Savol turlari bo'yicha mashqlar", "1 ta to'liq mock test", "Kuniga cheklangan AI izohlar", "Lug'at va flashcard"].map((x) => (
                <li key={x} className="flex gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={3} /> {x}
                </li>
              ))}
            </ul>
            <Link href="/dashboard" className="btn-secondary mt-7 w-full py-3">
              Boshlash
            </Link>
          </div>
          <div className="relative rounded-2xl border-[1.5px] border-ink-900 bg-amber-300 p-7 shadow-xl">
            <span className="eyebrow absolute -top-3 right-6 rotate-2 rounded-md border-[1.5px] border-ink-900 bg-red-500 px-2.5 py-1">Ko&apos;pchilik tanlovi</span>
            <div className="eyebrow">Premium</div>
            <div className="mt-2 font-display text-5xl font-extrabold">Tez orada</div>
            <ul className="mt-6 space-y-2.5 text-[15px] font-medium">
              {["Barcha mock testlar va passage'lar", "Cheksiz AI ustoz va izohlar", "Writing tekshiruvi va Band 8 namunasi", "Video tushuntirishlar", "Speaking mock va shadowing to'liq"].map((x) => (
                <li key={x} className="flex gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={3} /> {x}
                </li>
              ))}
            </ul>
            <Link href="/dashboard" className="btn mt-7 w-full border-ink-900 bg-ink-900 py-3 text-white hover:bg-ink-700">
              Sinab ko&apos;rish
            </Link>
          </div>
        </div>
      </section>

      <footer className="border-t-[1.5px] border-ink-900 bg-ink-900 text-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 sm:px-6 md:flex-row md:items-end md:justify-between">
          <div>
            <Logo invert />
            <p className="mt-3 max-w-sm text-sm text-white/60">{BRAND.tagline}</p>
          </div>
          <p className="max-w-sm text-xs leading-relaxed text-white/45">
            IELTS — British Council, IDP va Cambridge&apos;ning ro&apos;yxatdan o&apos;tgan savdo belgisi. Platforma ular bilan bog&apos;liq emas.
          </p>
        </div>
      </footer>
    </div>
  );
}
