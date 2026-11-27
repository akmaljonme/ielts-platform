import Link from "next/link";
import { ArrowRight, ArrowUpRight, BookOpen, Check, Clock, Headphones, Layers, Lock, MessageSquareText, Mic, PenLine, Sigma, Timer, Trophy } from "lucide-react";
import { Logo } from "@/components/Logo";
import { Results } from "@/components/Results";
import { MathText } from "@/components/sat/MathText";
import { BRAND } from "@/lib/brand";

export default function Landing() {
  return (
    <div className="overflow-x-clip">
      {/* ---------- Navigatsiya ---------- */}
      <header className="sticky top-0 z-40 px-3 pt-3 sm:px-5">
        <div className="glass mx-auto flex h-14 max-w-6xl items-center justify-between rounded-full pl-5 pr-2">
          <Logo />
          <nav className="hidden items-center gap-7 text-sm font-medium text-ink-600 md:flex">
            <a href="#exams" className="transition hover:text-ink-900">Imtihonlar</a>
            <a href="#method" className="transition hover:text-ink-900">Metodika</a>
            <a href="#results" className="transition hover:text-ink-900">Natijalarimiz</a>
            <a href="#pricing" className="transition hover:text-ink-900">Tariflar</a>
          </nav>
          <Link href="/dashboard" className="btn-primary btn-sm !py-2.5">
            Kirish
          </Link>
        </div>
      </header>

      {/* ---------- Hero ---------- */}
      <section className="relative mx-auto max-w-6xl px-4 pb-10 pt-16 text-center sm:px-6 sm:pt-24">
        <div className="glass mx-auto mb-7 inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-medium text-ink-700">
          <span className="flex -space-x-1">
            <span className="h-2.5 w-2.5 rounded-full bg-brand-500" />
            <span className="h-2.5 w-2.5 rounded-full bg-red-500" />
            <span className="h-2.5 w-2.5 rounded-full bg-amber-500" />
          </span>
          IELTS va Digital SAT · o&apos;zbek tilida
        </div>
        <h1 className="mx-auto max-w-4xl text-[clamp(2.9rem,8vw,6.25rem)] leading-[0.98]">
          Yuqori ball — omad emas, <span className="italic">tizim.</span>
        </h1>
        <p className="mx-auto mt-7 max-w-xl text-lg leading-relaxed text-ink-600">
          Avval savol turlari, keyin bo&apos;limlar, so&apos;ng haqiqiy imtihondek mock. Har bir xatoingizni AI ustoz o&apos;zbekcha tushuntiradi.
        </p>
        <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
          <Link href="/dashboard" className="btn-primary px-7 py-3.5 text-base">
            IELTS&apos;ni boshlash <ArrowRight className="h-4 w-4" />
          </Link>
          <Link href="/sat" className="btn-secondary px-7 py-3.5 text-base">
            SAT&apos;ni boshlash <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {/* Mahsulot ko'rinishi: ikki shisha karta */}
        <div className="relative mx-auto mt-20 grid max-w-5xl gap-5 text-left md:grid-cols-2">
          <div className="pointer-events-none absolute -left-10 top-6 h-56 w-56 rounded-full bg-brand-500/45 blur-3xl" />
          <div className="pointer-events-none absolute -right-8 bottom-0 h-56 w-56 rounded-full bg-red-500/40 blur-3xl" />
          <div className="pointer-events-none absolute left-1/2 top-1/2 h-48 w-48 -translate-x-1/2 -translate-y-1/2 rounded-full bg-amber-500/45 blur-3xl" />

          <div className="card relative p-6 md:-rotate-1">
            <div className="flex items-center justify-between">
              <span className="chip bg-brand-500/15 py-1 text-brand-700">IELTS · Reading</span>
              <span className="flex items-center gap-1.5 font-mono text-xs text-ink-500"><Clock className="h-3.5 w-3.5" /> 59:42</span>
            </div>
            <p className="mt-4 font-serif text-[15px] leading-relaxed text-ink-800">
              Over the past two decades, flat roofs in many large cities have been converted into gardens.{" "}
              <mark className="evidence">Some are purely decorative, but a growing number are used to grow vegetables.</mark>
            </p>
            <div className="mt-4 rounded-2xl bg-white/70 p-4 text-sm">
              <div className="font-medium">All rooftop gardens are created in order to grow food.</div>
              <div className="mt-3 flex flex-wrap gap-1.5">
                <span className="chip border border-ink-900/10 py-1 text-ink-400">TRUE</span>
                <span className="chip bg-emerald-500 py-1 text-white"><Check className="h-3 w-3" /> FALSE</span>
                <span className="chip border border-ink-900/10 py-1 text-ink-400">NOT GIVEN</span>
              </div>
            </div>
          </div>

          <div className="card relative p-6 md:translate-y-8 md:rotate-1">
            <div className="flex items-center justify-between">
              <span className="chip bg-red-500/15 py-1 text-red-700">SAT · Math</span>
              <span className="text-xs text-ink-500">Savol 14 / 22</span>
            </div>
            <div className="mt-4 text-[17px] leading-relaxed">
              <MathText>{"If $2x^2 - 8x + 6 = 0$, what is the sum of the solutions?"}</MathText>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-2 text-sm">
              {["2", "3", "4", "6"].map((v, i) => (
                <div key={v} className={`flex items-center gap-2.5 rounded-2xl border px-3 py-2.5 ${i === 2 ? "border-emerald-500 bg-emerald-500/10" : "border-ink-900/10 bg-white/60"}`}>
                  <span className={`grid h-6 w-6 place-items-center rounded-full border text-[11px] font-semibold ${i === 2 ? "border-emerald-500 bg-emerald-500 text-white" : "border-ink-900/25"}`}>{"ABCD"[i]}</span>
                  {v}
                </div>
              ))}
            </div>
            <div className="mt-4 rounded-2xl bg-ink-900 p-4 text-sm text-white/90">
              <div className="eyebrow mb-1 text-amber-300">AI ustoz</div>
              Viyet teoremasi: ildizlar yig&apos;indisi <MathText>{"$-\\frac{b}{a} = \\frac{8}{2} = 4$"}</MathText>. Tenglamani yechish shart emas.
            </div>
          </div>
        </div>
      </section>

      {/* ---------- Imtihonlar ---------- */}
      <section id="exams" className="mx-auto max-w-6xl scroll-mt-24 px-4 pb-8 pt-28 sm:px-6">
        <div className="eyebrow text-ink-500">Ikki imtihon</div>
        <h2 className="mt-3 max-w-2xl text-5xl leading-[1.02] sm:text-6xl">
          Bitta akkaunt, <span className="italic">ikki</span> yo&apos;nalish
        </h2>
        <div className="mt-10 grid gap-5 lg:grid-cols-2">
          <ExamPanel
            name="IELTS"
            sub="Academic · band 1–9"
            href="/dashboard"
            orb="bg-brand-500/35"
            items={[
              [BookOpen, "Reading", "Savol turlari, passage'lar, 60 daqiqalik mock"],
              [Headphones, "Listening", "4 bo'lim, skript va har bir javobning joyi"],
              [PenLine, "Writing", "AI bahosi, xatolar va Band 8 namunasi"],
              [Mic, "Speaking", "Shadowing va Part 1–3 mock, ovoz yozuvlari"],
            ]}
          />
          <ExamPanel
            name="SAT"
            sub="Digital · 400–1600 ball"
            href="/sat"
            orb="bg-red-500/30"
            items={[
              [BookOpen, "Reading & Writing", "8 ko'nikma bo'yicha mashq, 27 savolli modullar"],
              [Sigma, "Math", "Algebra'dan trigonometriyagacha, kalkulyator va formulalar"],
              [Timer, "To'liq mock", "4 modul, tanaffus, modul taymerlari"],
              [Trophy, "Tahlil", "Taxminiy ball va yo'nalishlar bo'yicha zaif joylar"],
            ]}
          />
        </div>
      </section>

      {/* ---------- Metodika ---------- */}
      <section id="method" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-24 sm:px-6">
        <div className="eyebrow text-ink-500">Metodika</div>
        <h2 className="mt-3 max-w-2xl text-5xl leading-[1.02] sm:text-6xl">
          Tasodifiy test emas — <span className="italic">uch bosqich</span>
        </h2>
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {[
            { n: "1", icon: Layers, t: "Savol turlari", d: "Har bir turni strategiyasi bilan alohida mashq qilasiz. Qaysi turda oqsayotganingiz darhol ko'rinadi.", orb: "bg-brand-500/40" },
            { n: "2", icon: BookOpen, t: "Bo'lim va modullar", d: "Bitta passage, bitta listening bo'limi yoki bitta SAT moduli. Har bir javobning izohi bilan.", orb: "bg-amber-500/45" },
            { n: "3", icon: Trophy, t: "To'liq mock", d: "Taymer, qat'iy qoidalar, to'liq ekran. Oxirida taxminiy ball va zaif joylar ro'yxati.", orb: "bg-red-500/35" },
          ].map((s) => (
            <div key={s.n} className="card relative flex min-h-72 flex-col justify-between overflow-hidden p-7">
              <div className={`pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full blur-3xl ${s.orb}`} />
              <div className="relative flex items-start justify-between">
                <span className="font-display text-8xl leading-none">{s.n}</span>
                <s.icon className="h-6 w-6 text-ink-500" />
              </div>
              <div className="relative">
                <h3 className="text-3xl">{s.t}</h3>
                <p className="mt-2 leading-relaxed text-ink-600">{s.d}</p>
              </div>
            </div>
          ))}
        </div>
        <p className="mt-5 text-sm text-ink-500">Istalgan bosqichdan boshlash mumkin — platforma faqat tavsiya beradi.</p>
      </section>

      {/* ---------- AI ustoz va imtihon rejimi ---------- */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid gap-5 lg:grid-cols-5">
          <div className="glass-dark relative overflow-hidden rounded-[2rem] p-8 sm:p-10 lg:col-span-3">
            <div className="pointer-events-none absolute -bottom-24 -right-16 h-72 w-72 rounded-full bg-brand-500/40 blur-3xl" />
            <div className="pointer-events-none absolute -top-20 right-40 h-56 w-56 rounded-full bg-amber-500/25 blur-3xl" />
            <div className="relative">
              <div className="eyebrow flex items-center gap-2 text-amber-300"><MessageSquareText className="h-3.5 w-3.5" /> AI ustoz</div>
              <h2 className="mt-4 max-w-md text-4xl leading-[1.05] sm:text-5xl">
                &quot;Nega meniki xato?&quot; — <span className="italic">har doim</span> javob bor
              </h2>
              <ul className="mt-8 grid gap-3 text-[15px] text-white/80 sm:grid-cols-2">
                {["Matndagi dalilni ko'rsatadi", "Paraphrase va tuzoqlarni ochadi", "Math'ni qadamma-qadam yechadi", "Essengizni 4 mezon bo'yicha baholaydi", "Notanish so'zni kontekstda tarjima qiladi", "Shaxsiy o'quv reja tuzadi"].map((x) => (
                  <li key={x} className="flex gap-2.5"><Check className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" /> {x}</li>
                ))}
              </ul>
            </div>
          </div>
          <div className="card flex flex-col justify-between p-8 lg:col-span-2">
            <div>
              <div className="eyebrow flex items-center gap-2 text-ink-500"><Lock className="h-3.5 w-3.5" /> Imtihon rejimi</div>
              <h2 className="mt-4 text-4xl leading-[1.05]">Imtihon kuni hech narsa <span className="italic">yangilik</span> bo&apos;lmasin</h2>
            </div>
            <ul className="mt-8 space-y-2.5 text-[15px] text-ink-700">
              {["Taymer, vaqt tugasa avtomatik topshiriladi", "To'liq ekran, boshqa oynaga o'tish qayd etiladi", "Javoblar faqat oxirida", "Lug'at va AI yordami o'chirilgan"].map((x) => (
                <li key={x} className="flex gap-2.5"><Check className="mt-0.5 h-4 w-4 shrink-0 text-ink-900" /> {x}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <Results />

      {/* ---------- Tariflar ---------- */}
      <section id="pricing" className="mx-auto max-w-4xl scroll-mt-24 px-4 pb-28 sm:px-6">
        <div className="text-center">
          <div className="eyebrow text-ink-500">Tariflar</div>
          <h2 className="mt-3 text-5xl sm:text-6xl">Bepul boshlang</h2>
        </div>
        <div className="mt-10 grid gap-5 md:grid-cols-2">
          <div className="card p-8">
            <div className="eyebrow text-ink-500">Bepul</div>
            <div className="mt-3 font-display text-6xl">0 so&apos;m</div>
            <ul className="mt-7 space-y-3 text-[15px] text-ink-700">
              {["IELTS va SAT savol turlari mashqlari", "Har imtihondan 1 ta to'liq mock", "Kuniga cheklangan AI izohlar", "Lug'at va flashcard"].map((x) => (
                <li key={x} className="flex gap-2.5"><Check className="mt-0.5 h-4 w-4 shrink-0" /> {x}</li>
              ))}
            </ul>
            <Link href="/dashboard" className="btn-secondary mt-8 w-full py-3">Boshlash</Link>
          </div>
          <div className="glass-dark relative overflow-hidden rounded-3xl p-8">
            <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-red-500/45 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-20 -left-10 h-48 w-48 rounded-full bg-brand-500/35 blur-3xl" />
            <div className="relative">
              <div className="eyebrow text-amber-300">Premium</div>
              <div className="mt-3 font-display text-6xl">Tez orada</div>
              <ul className="mt-7 space-y-3 text-[15px] text-white/85">
                {["Barcha mock testlar, passage va modullar", "Cheksiz AI ustoz va izohlar", "Writing tekshiruvi va Band 8 namunasi", "Video tushuntirishlar", "Speaking mock va shadowing to'liq"].map((x) => (
                  <li key={x} className="flex gap-2.5"><Check className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" /> {x}</li>
                ))}
              </ul>
              <Link href="/dashboard" className="btn mt-8 w-full bg-white py-3 text-ink-900 hover:bg-white/90">Sinab ko&apos;rish</Link>
            </div>
          </div>
        </div>
      </section>

      <footer className="px-3 pb-3 sm:px-5">
        <div className="glass mx-auto flex max-w-6xl flex-col gap-5 rounded-[2rem] px-7 py-8 md:flex-row md:items-end md:justify-between">
          <div>
            <Logo />
            <p className="mt-3 max-w-sm text-sm text-ink-600">{BRAND.tagline}</p>
          </div>
          <p className="max-w-md text-xs leading-relaxed text-ink-500">
            IELTS — British Council, IDP va Cambridge&apos;ning; SAT — College Board&apos;ning ro&apos;yxatdan o&apos;tgan savdo belgisi. Platforma ular bilan bog&apos;liq emas.
          </p>
        </div>
      </footer>
    </div>
  );
}

function ExamPanel({
  name, sub, href, orb, items,
}: {
  name: string;
  sub: string;
  href: string;
  orb: string;
  items: [React.ComponentType<{ className?: string }>, string, string][];
}) {
  return (
    <div className="card relative overflow-hidden p-8">
      <div className={`pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full blur-3xl ${orb}`} />
      <div className="relative flex items-end justify-between">
        <div>
          <div className="font-display text-7xl leading-none">{name}</div>
          <div className="mt-2 text-sm text-ink-500">{sub}</div>
        </div>
        <Link href={href} className="grid h-12 w-12 place-items-center rounded-full bg-ink-900 text-white transition hover:scale-105" aria-label={`${name} bo'limiga o'tish`}>
          <ArrowUpRight className="h-5 w-5" />
        </Link>
      </div>
      <div className="relative mt-8 divide-y divide-ink-900/10">
        {items.map(([Icon, title, desc]) => (
          <div key={title} className="flex items-center gap-4 py-3.5">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white/80 shadow-sm">
              <Icon className="h-4 w-4" />
            </span>
            <div>
              <div className="font-semibold">{title}</div>
              <div className="text-sm text-ink-600">{desc}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
