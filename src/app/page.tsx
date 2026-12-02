import Link from "next/link";
import { ArrowRight, ArrowUpRight, Check, Flag, X } from "lucide-react";
import { GlassNavbar } from "@/components/glass/GlassNavbar";
import { Logo } from "@/components/Logo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { HeroSlider } from "@/components/HeroSlider";
import { Results } from "@/components/Results";
import { BRAND } from "@/lib/brand";
import { TryIt, type TryItem } from "@/components/TryIt";
import { CountUp } from "@/components/CountUp";
import { MathText } from "@/components/sat/MathText";
import { listeningDrills, listeningSections, readingDrills, readingPassages, vocabTopics } from "@/content";
import { satDrills, satModules } from "@/content/sat";
import { Snowfall } from "@/components/Snowfall";

const FEATURES = [
  { img: "/brand/landing/evidence.webp", title: "Javobning dalili", text: "Reading va Listening'da har bir javob matnning qayerida ekani belgilab ko'rsatiladi." },
  { img: "/brand/icons/ai-tutor.webp", title: "AI ustoz", text: "Nega to'g'ri, nega xato — o'zbek tilida, matndagi dalil va tuzoqlar bilan tushuntiradi." },
  { img: "/brand/sections/writing.webp", title: "Writing bahosi", text: "Esse to'rt mezon bo'yicha baholanadi, xatolar belgilanadi, Band 8 namunasi yoziladi." },
  { img: "/brand/sections/speaking.webp", title: "Speaking yozuvlari", text: "Shadowing va Part 1–3 mock: javoblaringiz yozib olinadi va saqlanadi." },
  { img: "/brand/icons/vocab.webp", title: "Lug'at", text: "Notanish so'zni matnning o'zida saqlang va oraliqli takrorlash bilan yodlang." },
  { img: "/brand/icons/results.webp", title: "O'sish tahlili", text: "Ball grafigi, savol turlari bo'yicha aniqlik va har kuni uchun aniq reja." },
];

const STEPS = [
  { n: "1", t: "Savol turlari", d: "Har bir turni strategiyasi bilan alohida mashq qilasiz.", bg: "bg-brand-500 text-white" },
  { n: "2", t: "Bo'lim va modullar", d: "Bitta passage yoki modul — har javobning izohi bilan.", bg: "bg-amber-500 text-ink-900" },
  { n: "3", t: "To'liq mock", d: "Taymer va qat'iy qoidalar. Oxirida taxminiy ball.", bg: "bg-red-500 text-ink-900" },
];

const FAQ: [string, string][] = [
  ["Ro'yxatdan o'tish kerakmi?", "Ha, lekin bepul va bir daqiqalik ish: email yoki Google orqali hisob ochasiz. Natijalaringiz hisobingizda saqlanadi va telefon hamda kompyuterda bir xil ko'rinadi."],
  ["Testlar haqiqiy imtihon savollarimi?", "Yo'q. Barcha matn va savollar platforma uchun maxsus yozilgan, lekin formati, savol turlari va vaqt tartibi haqiqiy IELTS va Digital SAT'ga mos."],
  ["Ball qanday hisoblanadi?", "IELTS Reading va Listening'da to'g'ri javoblar soni band'ga aylantiriladi. Writing'da AI to'rt mezon bo'yicha taxminiy band beradi. SAT bali ham taxminiy: rasmiy shkala adaptiv va har bir test uchun alohida."],
  ["AI ustoz nima qila oladi?", "Javob nega to'g'ri yoki xato ekanini matndagi dalil bilan tushuntiradi, Math'ni qadamma-qadam yechadi, esseni baholaydi, notanish so'zni kontekstda tarjima qiladi va o'quv reja tuzadi."],
  ["Imtihon rejimi nimasi bilan farq qiladi?", "Imtihon rejimida taymer bor, vaqt tugasa test o'zi topshiriladi, javoblar faqat oxirida ko'rinadi, lug'at va AI yordami o'chirilgan. Mashq rejimida har bir javobni darhol tekshirish mumkin."],
];

/** "Sinab ko'ring" bloki uchun platformadagi haqiqiy savollar. */
function tryItems(): TryItem[] {
  const items: TryItem[] = [];
  const drill = readingDrills.find((d) => d.type === "tfng");
  const group = drill?.groups[0];
  const q = group?.questions[0];
  if (drill && group && q) {
    const opts = q.options ?? group.sharedOptions ?? [];
    items.push({
      key: "ielts",
      label: "IELTS · Reading",
      passage: drill.passage?.paragraphs[0]?.text,
      prompt: q.prompt,
      options: opts.map((o) => ({ value: o.value, node: o.label })),
      answer: q.answer[0],
      explanation: q.explanation,
      href: `/reading/types/${drill.id}`,
      more: "Shu mashqni davom ettirish",
    });
  }
  const sd = satDrills.find((d) => d.id === "sd-m-quadratics") ?? satDrills.find((d) => d.section === "math");
  const sq = sd?.questions.find((x) => x.kind === "choice");
  if (sd && sq?.options) {
    items.push({
      key: "sat",
      label: "SAT · Math",
      prompt: <MathText>{sq.prompt}</MathText>,
      options: sq.options.map((o) => ({ value: o.value, node: <MathText>{o.label}</MathText> })),
      answer: sq.answer[0],
      explanation: <MathText>{sq.explanation}</MathText>,
      href: `/sat/practice/${sd.id}`,
      more: "Shu mashqni davom ettirish",
    });
  }
  return items;
}

/** Platformadagi haqiqiy hajm (kontentdan hisoblanadi). */
function facts() {
  const count = (gs: { questions: unknown[] }[]) => gs.reduce((n, g) => n + g.questions.length, 0);
  const satQs = satModules.reduce((n, m) => n + m.questions.length, 0) + satDrills.reduce((n, d) => n + d.questions.length, 0);
  const ieltsQs = [...readingDrills, ...listeningDrills, ...readingPassages, ...listeningSections].reduce((n, d) => n + count(d.groups), 0);
  return [
    { value: ieltsQs, label: "IELTS Reading va Listening savoli", bg: "bg-brand-500 text-white" },
    { value: satQs, label: "SAT savoli, yechimi bilan", bg: "bg-amber-500 text-ink-900" },
    { value: readingDrills.length + listeningDrills.length + satDrills.length, label: "savol turi va ko'nikma mashqi", bg: "bg-red-500 text-ink-900" },
    { value: vocabTopics.reduce((n, t) => n + t.words.length, 0), label: "mavzuli lug'at so'zi", bg: "bg-ink-900 text-white" },
  ];
}

export default function Landing() {
  return (
    <div className="mx-auto w-full min-w-0 max-w-[1320px] px-3 pb-3 sm:px-6 sm:pb-6">
      <Snowfall />
      {/* ---------- Navigatsiya: suzuvchi shisha ---------- */}
      <GlassNavbar className="mb-6 sm:mb-10">
        <Logo />
        <nav className="hidden items-center gap-1 text-sm font-medium text-ink-600 md:flex" aria-label="Asosiy">
          {[["#features", "Imkoniyatlar"], ["#exams", "Imtihonlar"], ["#method", "Metodika"], ["#results", "Natijalar"], ["#pricing", "Tariflar"]].map(([href, label]) => (
            <a key={href} href={href} className="rounded-full px-4 py-2 transition-colors hover:bg-white/70 hover:text-ink-900">{label}</a>
          ))}
        </nav>
        <div className="flex items-center gap-1.5 sm:gap-2">
          <ThemeToggle />
          <Link href="/login" className="btn-secondary px-3.5 py-2 text-sm sm:px-5 sm:py-2.5 sm:text-[15px]">Kirish</Link>
          {/* Telefonda pastda doim "Bepul boshlash" tugmasi bor — tepada joy tejash uchun faqat "Kirish" qoladi */}
          <Link href="/login?new=1" className="btn-primary hidden px-5 py-2.5 sm:inline-flex">Boshlash</Link>
        </div>
      </GlassNavbar>

      {/* ---------- Hero: rangli slayder + uch blok ---------- */}
      <section className="grid gap-3 lg:grid-cols-12 lg:gap-4">
        <div className="relative lg:col-span-8">
          <HeroSlider
            className="h-full"
            slides={[
              { key: "main", label: "Platforma", node: <Slide bg="bg-red-500" eyebrow="IELTS va Digital SAT" a="Omad emas." b="Tizim." bClass="text-crystal" text="Avval savol turlari, keyin bo'limlar, so'ng haqiqiy imtihondek mock. Har bir xatoni AI ustoz o'zbekcha tushuntiradi." href="/login?new=1" cta="Bepul boshlash" art="hero-main" /> },
              { key: "ielts", label: "IELTS", dark: true, node: <Slide bg="bg-brand-500 text-white" eyebrow="IELTS Academic · band 1–9" a="To'rt ko'nikma." b="Bitta yo'l." bClass="text-[#b8e8d0]" text="Reading va Listening'da javobning matndagi joyi ko'rsatiladi. Essengizni AI baholaydi, Speaking javoblaringiz yozib olinadi." href="/login?new=1" cta="IELTS bo'limi" dark art="hero-ielts" /> },
              { key: "sat", label: "SAT", node: <Slide bg="bg-amber-500" eyebrow="Digital SAT · 400–1600 ball" a="Imtihondek" b="modullar." bClass="text-crystal" text="Reading & Writing va Math: ko'nikma mashqlari, taymerli modullar va to'liq mock. Har bir savolning yechimi qadamma-qadam." href="/sat" cta="SAT bo'limi" art="hero-sat" /> },
              { key: "tutor", label: "AI Ustoz", dark: true, node: <Slide bg="bg-ink-900 text-white" eyebrow="AI ustoz · 24/7 · o'zbek tilida" a="Nega xato?" b="Javob bor." bClass="text-[#a6e8c8]" text="AI ustoz matndagi dalilni ko'rsatadi, tuzoqlarni ochadi, Math'ni qadamma-qadam yechadi va shaxsiy o'quv reja tuzadi." href="/tutor" cta="Suhbatni boshlash" dark art="hero-tutor" /> },
            ]}
          />
          <Link prefetch={false} href="#try" className="absolute right-8 top-8 z-20 hidden h-28 w-28 place-items-center rounded-full bg-white text-ink-900 transition-transform duration-200 hover:scale-110 sm:grid" aria-label="Hoziroq sinab ko'ring">
            <svg viewBox="0 0 100 100" className="sticker-ring absolute inset-0 h-full w-full">
              <defs>
                <path id="ring" d="M50,50 m-38,0 a38,38 0 1,1 76,0 a38,38 0 1,1 -76,0" />
              </defs>
              <text fontSize="11.5" fontWeight="800" letterSpacing="2.2" fill="currentColor">
                <textPath href="#ring">HOZIROQ SINAB KO&apos;RING · BEPUL · </textPath>
              </text>
            </svg>
            <ArrowRight className="h-7 w-7 rotate-90" />
          </Link>
        </div>

        <div className="grid gap-3 sm:grid-cols-3 lg:col-span-4 lg:grid-cols-1 lg:gap-4">
          <Link href="/login?new=1" className="lift group flex min-h-40 items-end justify-between rounded-[32px] bg-brand-500 p-7 text-white transition-colors">
            <div>
              <div className="eyebrow">Academic · band 1–9</div>
              <div className="num mt-2 text-7xl xl:text-8xl">IELTS</div>
            </div>
            <ArrowUpRight className="h-7 w-7 transition-transform group-hover:-translate-y-1 group-hover:translate-x-1" />
          </Link>
          <Link href="/login?new=1&next=/sat" className="lift group flex min-h-40 items-end justify-between rounded-[32px] bg-amber-500 p-7 transition-colors">
            <div>
              <div className="eyebrow">Digital · 400–1600</div>
              <div className="num mt-2 text-7xl xl:text-8xl">SAT</div>
            </div>
            <ArrowUpRight className="h-7 w-7 transition-transform group-hover:-translate-y-1 group-hover:translate-x-1" />
          </Link>
          <Link prefetch={false} href="/reading/mock/rm-1" className="lift group flex min-h-40 items-end justify-between rounded-[32px] bg-ink-900 p-7 text-white transition-colors hover:bg-red-500 hover:text-ink-900">
            <div>
              <div className="eyebrow text-white/80">Imtihon rejimi</div>
              <div className="num mt-2 text-7xl xl:text-8xl">60:00</div>
            </div>
            <ArrowUpRight className="h-7 w-7 transition-transform group-hover:-translate-y-1 group-hover:translate-x-1" />
          </Link>
        </div>
      </section>

      {/* ---------- Yirik yozuv lentasi ---------- */}
      <div className="ticker -mx-3 mt-4 overflow-hidden py-3 sm:-mx-6" aria-hidden>
        <div className="ticker-track flex w-max items-center gap-8">
          {Array.from({ length: 2 }).flatMap((_, k) =>
            ["Reading", "Listening", "Writing", "Speaking", "Math", "Lug'at", "Mock test", "AI ustoz"].map((w, i) => (
              <span key={`${k}-${i}`} className="flex items-center gap-8">
                <span className={`display text-6xl sm:text-8xl ${i % 2 ? "text-crystal" : "text-ink-900"}`}>{w}</span>
                <span className="h-3 w-3 shrink-0 rounded-full sm:h-4 sm:w-4" style={{ backgroundColor: i % 2 ? "var(--accent)" : "var(--accent-2)" }} />
              </span>
            )),
          )}
        </div>
      </div>

      {/* ---------- Hoziroq sinab ko'ring ---------- */}
      <section id="try" className="scroll-mt-24 pt-10">
        <SectionHead eyebrow="Ro'yxatdan o'tmasdan" a="Hoziroq" b="sinab ko'ring." />
        <div className="mt-8">
          <TryIt items={tryItems()} />
        </div>
      </section>

      {/* ---------- Raqamlar ---------- */}
      <section className="grid grid-cols-2 gap-3 pt-3 lg:grid-cols-4 lg:gap-4 lg:pt-4">
        {facts().map((f) => (
          <div key={f.label} className={`lift flex min-h-44 flex-col justify-between rounded-[28px] p-6 ${f.bg}`}>
            <CountUp value={f.value} className="num text-7xl sm:text-8xl" />
            <div className="text-sm font-bold leading-snug sm:text-[15px]">{f.label}</div>
          </div>
        ))}
      </section>

      {/* ---------- Imkoniyatlar ---------- */}
      <section id="features" className="scroll-mt-24 pt-24">
        <SectionHead eyebrow="Imkoniyatlar" a="Hammasi" b="bitta joyda." />
        <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 lg:gap-4">
          {FEATURES.map((f, i) => (
            <div key={f.title} className="card glass-hover group flex min-h-52 flex-col justify-between p-7">
              <div className="flex items-start justify-between gap-3">
                <div className="num text-2xl text-ink-400 transition-colors group-hover:text-brand-600">{String(i + 1).padStart(2, "0")}</div>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={f.img} alt="" loading="lazy" width={96} height={96} className="-mr-2 -mt-2 h-24 w-24 object-contain transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-110" />
              </div>
              <div>
                <h3 className="text-3xl transition-colors group-hover:text-brand-700">{f.title}</h3>
                <p className="mt-2 text-[15px] font-medium leading-relaxed text-ink-600">{f.text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ---------- Imtihonlar ---------- */}
      <section id="exams" className="scroll-mt-24 pt-24">
        <SectionHead eyebrow="Ikki imtihon" a="Bitta akkaunt." b="Ikki yo'nalish." />
        <div className="mt-8 grid gap-3 lg:grid-cols-2 lg:gap-4">
          <ExamBlock
            name="IELTS"
            sub="Academic · band 1–9"
            href="/login?new=1"
            className="bg-brand-500 text-white"
            rule="border-white/30"
            art="/brand/landing/hero-ielts.webp"
            items={[["Reading", "Savol turlari, passage'lar, 60 daqiqalik mock"], ["Listening", "4 bo'lim, skript va har bir javobning joyi"], ["Writing", "AI bahosi, xatolar va Band 8 namunasi"], ["Speaking", "Shadowing va Part 1–3 mock"]]}
          />
          <ExamBlock
            name="SAT"
            sub="Digital · 400–1600 ball"
            href="/sat"
            className="bg-amber-500 text-ink-900"
            rule="border-ink-900/25"
            art="/brand/landing/hero-sat.webp"
            items={[["Reading & Writing", "8 ko'nikma, 27 savolli modullar"], ["Math", "Algebra'dan trigonometriyagacha"], ["To'liq mock", "4 modul, tanaffus, taymerlar"], ["Tahlil", "Taxminiy ball va zaif joylar"]]}
          />
        </div>
      </section>

      {/* ---------- Metodika: zinapoya ---------- */}
      <section id="method" className="scroll-mt-24 pt-24">
        <div className="flex items-end justify-between gap-6">
          <SectionHead eyebrow="Metodika" a="Maqsadga" b="pog'onama-pog'ona." />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/landing/stairs.webp" alt="" loading="lazy" className="page-art hidden h-44 w-auto object-contain sm:block lg:h-56" />
        </div>

        {/* Kompyuter: ko'tarilib boruvchi uch rang bloki */}
        <div className="mt-20 hidden items-end gap-4 md:flex">
          {STEPS.map((s, i) => (
            <div key={s.n} className="relative flex-1">
              {i === STEPS.length - 1 && (
                <span className="absolute -top-12 right-6 flex items-center gap-2 rounded-full bg-ink-900 px-4 py-2 text-sm font-bold text-white">
                  <Flag className="h-4 w-4" /> Maqsad ball
                </span>
              )}
              <div className={`flex flex-col justify-between rounded-[32px] p-8 ${s.bg}`} style={{ height: 260 + i * 110 }}>
                <div className="num text-[9rem]">{s.n}</div>
                <div>
                  <h3 className="text-4xl">{s.t}</h3>
                  <p className="mt-2 max-w-xs text-[15px] font-medium leading-relaxed opacity-85">{s.d}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Telefon: har pog'ona o'ngga suriladi */}
        <div className="mt-8 space-y-3 md:hidden">
          {STEPS.map((s, i) => (
            <div key={s.n} className={`flex items-center gap-5 rounded-[28px] p-6 ${s.bg}`} style={{ marginLeft: i * 16 }}>
              <div className="num text-7xl">{s.n}</div>
              <div>
                <h3 className="text-2xl">{s.t}</h3>
                <p className="mt-1 text-sm font-medium leading-relaxed opacity-85">{s.d}</p>
              </div>
            </div>
          ))}
        </div>
        <p className="mt-5 text-sm font-medium text-ink-500">Istalgan pog&apos;onadan boshlash mumkin — platforma faqat tavsiya beradi.</p>
      </section>

      <div className="pt-24">
        <Results />
      </div>

      {/* ---------- Tariflar ---------- */}
      <section id="pricing" className="scroll-mt-24 pt-24">
        <SectionHead eyebrow="Tariflar" a="Bepul" b="boshlang." />
        <div className="mt-8 grid gap-3 md:grid-cols-2 lg:gap-4">
          <div className="flex flex-col rounded-[32px] bg-ink-100 p-8 sm:p-10">
            <div className="eyebrow text-ink-500">Bepul</div>
            <div className="num mt-3 text-7xl sm:text-8xl">0 so&apos;m</div>
            <ul className="mt-8 space-y-3 text-[15px] font-medium">
              {["IELTS va SAT savol turlari mashqlari", "Har imtihondan 1 ta to'liq mock", "Kuniga cheklangan AI izohlar", "Lug'at va flashcard"].map((x) => (
                <li key={x} className="flex gap-3">
                  <Check className="mt-0.5 h-5 w-5 shrink-0" strokeWidth={3} /> {x}
                </li>
              ))}
            </ul>
            <Link href="/login?new=1" className="btn-secondary mt-auto w-full py-3.5 text-[15px] max-md:mt-8 md:mt-10">
              Boshlash
            </Link>
          </div>
          <div className="flex flex-col rounded-[32px] bg-red-500 p-8 sm:p-10">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="eyebrow">Pro</div>
                <span className="chip bg-ink-900 py-1 uppercase text-white">Tavsiya</span>
              </div>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/brand/icons/pro.webp" alt="" loading="lazy" className="page-art -mr-2 -mt-3 h-20 w-20 object-contain sm:h-24 sm:w-24" />
            </div>
            <div className="display mt-3 text-5xl sm:text-6xl">Hammasi ochiq</div>
            <div className="mt-3 text-sm font-bold">Tariflar: 1 oylik · 3 oylik · 1 yillik</div>
            <ul className="mt-8 space-y-3 text-[15px] font-semibold">
              {["Barcha video darslar — boshidan oxirigacha", "Video yonida AI ustoz: konspekt va savol-javob", "Har darsdan keyin mini-test", "Yangi Pro darslar avtomatik ochiladi"].map((x) => (
                <li key={x} className="flex gap-3">
                  <Check className="mt-0.5 h-5 w-5 shrink-0" strokeWidth={3} /> {x}
                </li>
              ))}
            </ul>
            <Link prefetch={false} href="/pro" className="btn mt-10 w-full bg-ink-900 py-3.5 text-[15px] text-white hover:bg-white hover:text-ink-900">
              Pro olish
            </Link>
          </div>
        </div>
      </section>

      {/* ---------- Imtihon rejimi + savol-javob ---------- */}
      <section id="faq" className="grid scroll-mt-24 gap-3 pt-24 lg:grid-cols-12 lg:gap-4">
        <div className="rounded-[32px] bg-ink-900 p-8 text-white sm:p-10 lg:col-span-5">
          <div className="flex items-start justify-between gap-3">
            <div className="eyebrow text-amber-400">Imtihon rejimi</div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/brand/icons/mock.webp" alt="" loading="lazy" className="page-art -mt-2 h-20 w-auto object-contain sm:h-24" />
          </div>
          <h2 className="mt-3 text-5xl sm:text-6xl">
            Hech narsa
            <br />
            <span className="text-red-500">yangilik</span>
            <br />
            bo&apos;lmasin.
          </h2>
          <div className="mt-8 grid grid-cols-2 gap-6 text-[15px] font-medium">
            <ul className="space-y-2.5">
              {["Taymer", "To'liq ekran", "Bir marta audio"].map((x) => (
                <li key={x} className="flex gap-2.5">
                  <Check className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" strokeWidth={3} /> {x}
                </li>
              ))}
            </ul>
            <ul className="space-y-2.5 text-white/70">
              {["Oldindan tekshirish", "Lug'at va AI", "Pauza"].map((x) => (
                <li key={x} className="flex gap-2.5">
                  <X className="mt-0.5 h-5 w-5 shrink-0 text-red-500" strokeWidth={3} /> {x}
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="rounded-[32px] bg-ink-100 p-6 sm:p-10 lg:col-span-7">
          <div className="eyebrow text-red-600">Savol-javob</div>
          <div className="mt-4 divide-y-2 divide-white">
            {FAQ.map(([q, a]) => (
              <details key={q} className="group">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 text-lg font-bold [&::-webkit-details-marker]:hidden">
                  {q}
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-ink-900 text-xl leading-none text-white transition-transform duration-200 group-open:rotate-45 group-open:bg-red-500 group-open:text-ink-900">+</span>
                </summary>
                <p className="pb-5 pr-12 text-[15px] font-medium leading-relaxed text-ink-600">{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- Yakuniy chaqiriq ---------- */}
      <section className="relative mt-24 overflow-hidden rounded-[36px] bg-amber-500 p-8 sm:p-14">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/brand/landing/rocket.webp" alt="" loading="lazy" className="page-art pointer-events-none absolute bottom-6 right-6 hidden h-56 w-auto object-contain md:block lg:right-14 lg:h-72" />
        <h2 className="text-[clamp(3rem,9vw,8.5rem)]">
          Birinchi testni
          <br />
          bugun yeching.
        </h2>
        <div className="mt-10 flex flex-wrap gap-3">
          <Link prefetch={false} href="/reading/mock/rm-1" className="btn bg-ink-900 px-8 py-4 text-base text-white hover:bg-white hover:text-ink-900">
            IELTS mock <ArrowRight className="h-5 w-5" />
          </Link>
          <Link prefetch={false} href="/sat/mock" className="btn-secondary px-8 py-4 text-base">
            SAT mock <ArrowRight className="h-5 w-5" />
          </Link>
        </div>
      </section>

      {/* Telefonda pastda doim turadigan tugma */}
      <div className="fixed inset-x-3 bottom-3 z-40 md:hidden">
        <Link href="/login?new=1" className="btn w-full bg-ink-900 py-4 text-base text-white shadow-xl">
          Bepul boshlash <ArrowRight className="h-5 w-5" />
        </Link>
      </div>

      <footer className="mb-20 mt-3 flex md:mb-0 flex-col gap-4 rounded-[36px] bg-ink-900 p-8 text-white sm:mt-4 sm:p-10 md:flex-row md:items-end md:justify-between">
        <div>
          <Logo invert />
          <p className="mt-2 text-sm font-medium text-white/60">{BRAND.tagline}</p>
        </div>
        <p className="max-w-md text-xs leading-relaxed text-white/45">
          IELTS — British Council, IDP va Cambridge&apos;ning; SAT — College Board&apos;ning ro&apos;yxatdan o&apos;tgan savdo belgisi. Platforma ular bilan bog&apos;liq emas.
        </p>
      </footer>
    </div>
  );
}

/* ================= Yordamchi bloklar ================= */

function SectionHead({ eyebrow, a, b }: { eyebrow: string; a: string; b: string }) {
  return (
    <div>
      <div className="eyebrow text-red-600">{eyebrow}</div>
      <h2 className="mt-3 text-5xl sm:text-7xl">
        {a}
        <br />
        <span className="text-ink-400">{b}</span>
      </h2>
    </div>
  );
}

/** Slayd: to'liq rang maydoni, ulkan ikki qatorli sarlavha. */
function ExamBlock({ name, sub, href, className, rule, items, art }: { name: string; sub: string; href: string; className: string; rule: string; items: [string, string][]; art?: string }) {
  return (
    <Link prefetch={false} href={href} className={`group block rounded-[32px] p-6 transition-transform duration-200 hover:-translate-y-1 sm:p-10 ${className}`}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="num text-[clamp(4rem,22vw,7rem)] sm:text-[9rem]">{name}</div>
          <div className="eyebrow mt-3">{sub}</div>
        </div>
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-ink-900 text-white transition-transform group-hover:rotate-45 sm:h-14 sm:w-14">
          <ArrowUpRight className="h-6 w-6" />
        </span>
      </div>
      {art && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={art} alt="" loading="lazy" className="mx-auto mt-4 h-40 w-auto max-w-full object-contain transition-transform duration-300 group-hover:scale-[1.04] sm:h-52" />
      )}
      <div className="mt-8">
        {items.map(([t, d]) => (
          <div key={t} className={`flex flex-col gap-1 border-t-2 py-3.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6 ${rule}`}>
            <span className="display text-2xl">{t}</span>
            <span className="text-sm font-medium opacity-85 sm:text-right">{d}</span>
          </div>
        ))}
      </div>
    </Link>
  );
}

function Slide({
  bg, eyebrow, a, b, bClass, text, href, cta, dark, art,
}: {
  bg: string;
  eyebrow: string;
  a: string;
  b: string;
  bClass: string;
  text: string;
  href: string;
  cta: string;
  dark?: boolean;
  /** /brand/landing/<art>.webp — o'ng pastda 3D illyustratsiya */
  art?: string;
}) {
  const i = (n: number) => ({ "--i": n }) as React.CSSProperties;
  // Sahifada bitta asosiy sarlavha (h1) bo'ladi — birinchi slayd; qolganlari h2
  const H = art === "hero-main" ? "h1" : "h2";
  return (
    <div className={`relative flex h-full min-h-[520px] flex-col justify-between overflow-hidden rounded-[36px] p-7 pb-24 sm:min-h-[580px] sm:p-12 sm:pb-12 ${bg}`}>
      <div className="anim eyebrow" style={i(0)}>{eyebrow}</div>
      <H className={`relative z-[1] [overflow-wrap:anywhere] ${art ? "text-[clamp(2.6rem,9vw,7.5rem)]" : "text-[clamp(2.6rem,10.5vw,9.25rem)]"}`}>
        <span className="anim block" style={i(1)}>{a}</span>
        <span className={`anim block ${bClass}`} style={i(2)}>{b}</span>
      </H>
      {art && (
        // Telefonda sarlavha va matn orasida; kompyuterda o'ng pastda (matn bilan ustma-ust tushmaydi)
        <div className="slide-art pointer-events-none relative mx-auto my-2 h-40 w-full max-w-[260px] sm:h-48 md:absolute md:bottom-24 md:right-6 md:my-0 md:h-auto md:w-[40%] md:max-w-[340px] lg:right-10">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`/brand/landing/${art}.webp`} alt="" className={`page-art h-full w-full object-contain ${art === "hero-main" ? "art-normal" : ""}`} />
          {art === "hero-main" && (
            // Qishda (html[data-season=winter]) qishki varianti
            // eslint-disable-next-line @next/next/no-img-element
            <img src="/brand/landing/hero-winter.webp" alt="" loading="lazy" className="page-art art-winter h-full w-full object-contain" />
          )}
        </div>
      )}
      <div className={`anim relative z-[1] max-w-md sm:pr-4 ${art ? "md:max-w-[52%]" : ""}`} style={i(3)}>
        <p className="text-[17px] font-medium leading-snug sm:text-lg">{text}</p>
        <Link prefetch={false} href={href} className={`mt-6 px-7 py-3.5 text-base ${dark ? "btn bg-white text-ink-900" : "btn-primary"}`}>
          {cta} <ArrowRight className="h-5 w-5" />
        </Link>
        <div className="mt-3 text-sm font-semibold opacity-75">Ro&apos;yxatdan o&apos;tish bepul</div>
      </div>
    </div>
  );
}
