import Link from "next/link";
import { ArrowRight, ArrowUpRight, BookOpen, Check, Headphones, Lock, MessageSquareText, Mic, PenLine, Sigma, Timer, Trophy } from "lucide-react";
import { Logo } from "@/components/Logo";
import { Results } from "@/components/Results";
import { MathText } from "@/components/sat/MathText";
import { BRAND } from "@/lib/brand";
import { Reveal } from "@/components/ui/Reveal";
import { Spotlight } from "@/components/ui/Spotlight";

export default function Landing() {
  return (
    <div className="overflow-x-clip">
      <Spotlight />
      {/* ---------- Navigatsiya ---------- */}
      <header className="sticky top-0 z-40 px-3 pt-3 sm:px-5">
        <div className="glass mx-auto flex h-14 max-w-6xl items-center justify-between rounded-full pl-5 pr-2">
          <Logo />
          <nav className="hidden items-center gap-8 text-sm font-medium text-ink-600 md:flex">
            <a href="#platform" className="transition hover:text-ink-900">Platforma</a>
            <a href="#exams" className="transition hover:text-ink-900">Imtihonlar</a>
            <a href="#method" className="transition hover:text-ink-900">Metodika</a>
            <a href="#results" className="transition hover:text-ink-900">Natijalarimiz</a>
            <a href="#pricing" className="transition hover:text-ink-900">Tariflar</a>
          </nav>
          <Link href="/dashboard" className="btn-primary btn-sm !px-5 !py-2.5">
            Kirish
          </Link>
        </div>
      </header>

      {/* ---------- Hero ---------- */}
      <section className="relative mx-auto grid max-w-6xl items-center gap-14 px-4 pb-24 pt-16 sm:px-6 lg:grid-cols-[1.05fr_1fr] lg:pt-24">
        <div className="stagger">
          <div className="glass mb-8 inline-flex items-center gap-2.5 rounded-full py-1.5 pl-2 pr-4 text-xs font-medium text-ink-700">
            <span className="rounded-full bg-amber-500 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">Yangi</span>
            IELTS va Digital SAT — bitta platformada
          </div>
          <h1 className="text-[clamp(3rem,7.4vw,5.75rem)] leading-[0.95]">
            Yuqori ball —
            <br />
            omad emas,
            <br />
            <span className="relative inline-block">
              tizim.
              <svg viewBox="0 0 300 20" className="absolute -bottom-2 left-0 w-full" preserveAspectRatio="none" aria-hidden>
                <path d="M3 14 C 60 2, 120 2, 160 9 S 250 18, 297 6" fill="none" stroke="#F2BB05" strokeWidth="5" strokeLinecap="round" />
              </svg>
            </span>
          </h1>
          <p className="mt-9 max-w-md text-lg leading-relaxed text-ink-600">
            Avval savol turlari, keyin bo&apos;limlar, so&apos;ng haqiqiy imtihondek mock. Har bir xatoingizni AI ustoz o&apos;zbekcha tushuntiradi.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-3">
            <Link href="/dashboard" className="btn-primary px-7 py-3.5 text-base">
              IELTS&apos;ni boshlash <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/sat" className="btn-secondary px-7 py-3.5 text-base">
              SAT&apos;ni boshlash
            </Link>
          </div>
          <div className="mt-10 flex flex-wrap gap-x-7 gap-y-2 text-sm text-ink-500">
            {["Ro'yxatdan o'tmasdan sinab ko'ring", "O'zbek tilida izohlar", "Haqiqiy imtihon formati"].map((x) => (
              <span key={x} className="flex items-center gap-2">
                <Check className="h-4 w-4 text-emerald-600" /> {x}
              </span>
            ))}
          </div>
        </div>

        {/* Mahsulot: qatlam-qatlam shisha oynalar */}
        <div className="animate-fade-up relative mx-auto h-[520px] w-full max-w-[520px]" style={{ animationDelay: "200ms", animationDuration: "0.8s" }}>
          <span className="orb left-0 top-10 h-64 w-64 bg-brand-500/80" />
          <span className="orb bottom-4 right-0 h-64 w-64 bg-red-500/75" />
          <span className="orb left-1/3 top-1/2 h-44 w-44 bg-amber-500/70" />

          {/* Asosiy oyna — SAT Math savoli */}
          <div className="glass absolute inset-x-0 top-6 rounded-[28px] p-5 sm:inset-x-4">
            <div className="flex items-center justify-between">
              <div className="flex gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-red-500" />
                <span className="h-2.5 w-2.5 rounded-full bg-amber-500" />
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
              </div>
              <span className="font-mono text-xs text-ink-600">SAT · Math · 14 / 22</span>
              <span className="rounded-full bg-black/30 px-2.5 py-1 font-mono text-xs">21:08</span>
            </div>
            <div className="mt-5 text-[17px] leading-relaxed">
              <MathText>{"If $2x^2 - 8x + 6 = 0$, what is the sum of the solutions?"}</MathText>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-2 text-sm">
              {["2", "3", "4", "6"].map((v, i) => (
                <div key={v} className={`flex items-center gap-2.5 rounded-2xl border px-3 py-2.5 ${i === 2 ? "border-emerald-500/70 bg-emerald-500/20" : "border-ink-900/10 bg-black/20"}`}>
                  <span className={`grid h-6 w-6 place-items-center rounded-full text-[11px] font-semibold ${i === 2 ? "bg-emerald-500 text-white" : "border border-ink-900/25"}`}>
                    {i === 2 ? <Check className="h-3.5 w-3.5" /> : "ABCD"[i]}
                  </span>
                  {v}
                </div>
              ))}
            </div>
          </div>

          {/* AI ustoz pufagi */}
          <div className="glass animate-float absolute bottom-16 left-0 w-[78%] rounded-[24px] p-4 sm:-left-6">
            <div className="flex items-center gap-2 text-xs font-semibold text-amber-600">
              <span className="grid h-6 w-6 place-items-center rounded-full bg-amber-500 text-white">
                <MessageSquareText className="h-3.5 w-3.5" />
              </span>
              AI Ustoz
            </div>
            <p className="mt-2 text-sm leading-relaxed text-ink-800">
              Viyet teoremasi: ildizlar yig&apos;indisi <MathText>{"$-\\frac{b}{a} = \\frac{8}{2} = 4$"}</MathText>. Tenglamani yechish shart emas.
            </p>
          </div>

          {/* Band kartochkasi */}
          <div className="glass absolute bottom-0 right-0 rounded-[24px] px-5 py-4 text-center sm:-right-4" style={{ animationDelay: "1.5s" }}>
            <div className="eyebrow text-ink-500">IELTS band</div>
            <div className="mt-1 text-5xl font-semibold tracking-tighter">7.5</div>
            <div className="mt-2 flex gap-1">
              {[1, 1, 1, 1, 0.5].map((f, i) => (
                <span key={i} className="h-1 w-5 overflow-hidden rounded-full bg-ink-900/15">
                  <span className="block h-full rounded-full bg-amber-500" style={{ width: `${f * 100}%` }} />
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ---------- Platforma: bento ---------- */}
      <section id="platform" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-16 sm:px-6">
        <SectionHead eyebrow="Platforma" title="Tayyorgarlik uchun kerak bo'lgan hamma narsa" />
        <Reveal delay={80} className="mt-12 grid auto-rows-[minmax(200px,auto)] gap-4 md:grid-cols-6">
          {/* Reading — katta */}
          <Bento className="md:col-span-4 md:row-span-2" orb="bg-brand-500/70" orbPos="-left-16 -top-20 h-72 w-72">
            <BentoHead icon={BookOpen} title="Javob matnning qayerida — ko'rsatib beradi" sub="Reading va Listening'da har bir javobning dalili belgilanadi." />
            <div className="mt-6 rounded-2xl border border-ink-900/10 bg-black/25 p-5">
              <p className="font-serif text-[15px] leading-[1.8] text-ink-800">
                Over the past two decades, flat roofs in many large cities have been converted into gardens.{" "}
                <mark className="evidence">
                  <sup className="mr-1 rounded bg-amber-500 px-1 font-sans text-[10px] font-bold">1</sup>
                  Some are purely decorative, but a growing number are used to grow vegetables.
                </mark>{" "}
                Supporters argue that rooftop gardens make cities greener without taking up valuable land.
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-ink-900/10 pt-4 text-sm">
                <span className="grid h-6 w-6 place-items-center rounded-full bg-ink-900 text-xs font-semibold text-white">1</span>
                <span className="text-ink-700">All rooftop gardens are created in order to grow food.</span>
                <span className="chip ml-auto bg-emerald-500 py-1 text-white">
                  <Check className="h-3 w-3" /> FALSE
                </span>
              </div>
            </div>
          </Bento>

          {/* Exam rejimi */}
          <Bento className="md:col-span-2" orb="bg-red-500/70" orbPos="-right-10 -top-12 h-44 w-44">
            <div className="eyebrow flex items-center gap-2 text-red-600">
              <Lock className="h-3.5 w-3.5" /> Imtihon rejimi
            </div>
            <div className="mt-4 font-mono text-6xl font-medium tracking-tighter">59:42</div>
            <p className="mt-3 text-sm leading-relaxed text-ink-600">Taymer, to&apos;liq ekran, javoblar faqat oxirida. Imtihon kuni hech narsa yangilik bo&apos;lmaydi.</p>
          </Bento>

          {/* Writing band */}
          <Bento className="md:col-span-2" orb="bg-amber-500/70" orbPos="-bottom-14 -right-8 h-44 w-44">
            <BentoHead icon={PenLine} title="Essengizga band" sub="4 mezon, xatolar va Band 8 namunasi." />
            <div className="mt-5 space-y-2.5">
              {[
                ["Task Response", 7],
                ["Coherence", 6.5],
                ["Lexical", 7],
                ["Grammar", 6],
              ].map(([l, v]) => (
                <div key={l} className="flex items-center gap-3 text-xs">
                  <span className="w-24 text-ink-600">{l}</span>
                  <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-ink-900/10">
                    <span className="block h-full rounded-full bg-amber-500" style={{ width: `${(Number(v) / 9) * 100}%` }} />
                  </span>
                  <span className="w-6 text-right font-mono font-medium">{v}</span>
                </div>
              ))}
            </div>
          </Bento>

          {/* AI ustoz */}
          <Bento className="md:col-span-3" orb="bg-brand-500/60" orbPos="-bottom-16 -left-10 h-52 w-52">
            <BentoHead icon={MessageSquareText} title="AI Ustoz — 24/7" sub="Nega to'g'ri, nega xato, qanday tuzoq — o'zbek tilida." />
            <div className="mt-5 space-y-2">
              <div className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-md bg-ink-900 px-3.5 py-2 text-sm text-white">Nega NOT GIVEN emas?</div>
              <div className="w-fit max-w-[90%] rounded-2xl rounded-bl-md border border-ink-900/10 bg-black/25 px-3.5 py-2 text-sm text-ink-800">
                Matnda aniq zid ma&apos;lumot bor: &quot;some are purely decorative&quot;. Zid bo&apos;lsa — FALSE, umuman aytilmagan bo&apos;lsa — NOT GIVEN.
              </div>
            </div>
          </Bento>

          {/* Speaking + lug'at */}
          <Bento className="md:col-span-3" orb="bg-red-500/55" orbPos="-right-12 -top-16 h-52 w-52">
            <BentoHead icon={Mic} title="Speaking va lug'at" sub="Shadowing, mock yozuvlari va bir bosishda saqlanadigan so'zlar." />
            <div className="mt-6 flex h-14 items-end gap-[5px]">
              {[30, 55, 80, 45, 95, 60, 35, 70, 100, 50, 75, 40, 88, 58, 32, 66, 92, 48, 72, 38, 84, 54, 28, 62].map((h, i) => (
                <span key={i} className="flex-1 rounded-full bg-ink-900/70" style={{ height: `${h}%`, opacity: 0.35 + (h / 100) * 0.65 }} />
              ))}
            </div>
            <div className="mt-4 flex flex-wrap gap-1.5">
              {["resilient", "curriculum", "mitigate", "sustainable"].map((w) => (
                <span key={w} className="chip border border-ink-900/15 bg-black/20 py-1 text-ink-800">{w}</span>
              ))}
            </div>
          </Bento>
        </Reveal>
      </section>

      {/* ---------- Imtihonlar ---------- */}
      <section id="exams" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-16 sm:px-6">
        <SectionHead eyebrow="Ikki imtihon" title="Bitta akkaunt, ikki yo'nalish" />
        <Reveal delay={80} className="mt-12 grid gap-4 lg:grid-cols-2">
          <ExamPanel
            name="IELTS"
            sub="Academic · band 1–9"
            href="/dashboard"
            orb="bg-brand-500/75"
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
            orb="bg-red-500/70"
            items={[
              [BookOpen, "Reading & Writing", "8 ko'nikma bo'yicha mashq, 27 savolli modullar"],
              [Sigma, "Math", "Algebra'dan trigonometriyagacha, formulalar varag'i"],
              [Timer, "To'liq mock", "4 modul, tanaffus, modul taymerlari"],
              [Trophy, "Tahlil", "Taxminiy ball va yo'nalishlar bo'yicha zaif joylar"],
            ]}
          />
        </Reveal>
      </section>

      {/* ---------- Metodika: vaqt chizig'i ---------- */}
      <section id="method" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-16 sm:px-6">
        <SectionHead eyebrow="Metodika" title="Tasodifiy test emas — uch bosqich" />
        <div className="relative mt-14 grid gap-10 md:grid-cols-3 md:gap-6">
          <div className="absolute left-0 right-0 top-6 hidden h-px bg-linear-to-r from-brand-500 via-amber-500 to-red-500 md:block" />
          {[
            { n: "01", t: "Savol turlari", d: "Har bir turni strategiyasi bilan alohida mashq qilasiz. Qaysi turda oqsayotganingiz darhol ko'rinadi.", c: "bg-brand-500" },
            { n: "02", t: "Bo'lim va modullar", d: "Bitta passage, bitta listening bo'limi yoki bitta SAT moduli — har bir javobning izohi bilan.", c: "bg-amber-500" },
            { n: "03", t: "To'liq mock", d: "Taymer, qat'iy qoidalar, to'liq ekran. Oxirida taxminiy ball va zaif joylar ro'yxati.", c: "bg-red-500" },
          ].map((s) => (
            <div key={s.n} className="relative">
              <div className={`relative grid h-12 w-12 place-items-center rounded-full font-mono text-sm font-semibold text-white shadow-[0_0_0_6px_#141a1b,0_0_30px_rgba(255,255,255,0.15)] ${s.c}`}>{s.n}</div>
              <h3 className="mt-6 text-2xl">{s.t}</h3>
              <p className="mt-2 max-w-xs leading-relaxed text-ink-600">{s.d}</p>
            </div>
          ))}
        </div>
        <p className="mt-10 text-sm text-ink-500">Istalgan bosqichdan boshlash mumkin — platforma faqat tavsiya beradi.</p>
      </section>

      <Results />

      {/* ---------- Tariflar ---------- */}
      <section id="pricing" className="mx-auto max-w-4xl scroll-mt-24 px-4 py-16 sm:px-6">
        <SectionHead eyebrow="Tariflar" title="Bepul boshlang" center />
        <div className="mt-12 grid gap-4 md:grid-cols-2">
          <div className="card p-8">
            <div className="eyebrow text-ink-500">Bepul</div>
            <div className="mt-3 text-6xl font-semibold tracking-tighter">0 so&apos;m</div>
            <ul className="mt-7 space-y-3 text-[15px] text-ink-700">
              {["IELTS va SAT savol turlari mashqlari", "Har imtihondan 1 ta to'liq mock", "Kuniga cheklangan AI izohlar", "Lug'at va flashcard"].map((x) => (
                <li key={x} className="flex gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-ink-500" /> {x}
                </li>
              ))}
            </ul>
            <Link href="/dashboard" className="btn-secondary mt-8 w-full py-3">
              Boshlash
            </Link>
          </div>
          <div className="card relative overflow-hidden p-8">
            <span className="orb -right-16 -top-16 h-60 w-60 bg-amber-500/70" />
            <span className="orb -bottom-24 -left-10 h-56 w-56 bg-red-500/60" />
            <div className="relative">
              <div className="flex items-center justify-between">
                <div className="eyebrow text-amber-600">Premium</div>
                <span className="chip bg-amber-500 py-1 font-semibold text-white">Ko&apos;pchilik tanlovi</span>
              </div>
              <div className="mt-3 text-6xl font-semibold tracking-tighter">Tez orada</div>
              <ul className="mt-7 space-y-3 text-[15px] text-ink-800">
                {["Barcha mock testlar, passage va modullar", "Cheksiz AI ustoz va izohlar", "Writing tekshiruvi va Band 8 namunasi", "Video tushuntirishlar", "Speaking mock va shadowing to'liq"].map((x) => (
                  <li key={x} className="flex gap-2.5">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" /> {x}
                  </li>
                ))}
              </ul>
              <Link href="/dashboard" className="btn-primary mt-8 w-full py-3">
                Sinab ko&apos;rish
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- Yakuniy chaqiriq ---------- */}
      <section className="mx-auto max-w-6xl px-4 pb-6 pt-10 sm:px-6">
        <div className="glass relative overflow-hidden rounded-[36px] px-6 py-16 text-center sm:py-20">
          <span className="orb -left-20 top-0 h-80 w-80 bg-brand-500/70" />
          <span className="orb -right-16 bottom-0 h-80 w-80 bg-red-500/65" />
          <span className="orb left-1/2 top-1/2 h-56 w-56 -translate-x-1/2 bg-amber-500/45" />
          <div className="relative">
            <h2 className="mx-auto max-w-2xl text-5xl leading-[0.98] sm:text-6xl">Birinchi testni bugun yeching</h2>
            <p className="mx-auto mt-5 max-w-md text-ink-700">Darajangizni biling, zaif joylaringizni ko&apos;ring va aniq reja bilan boshlang.</p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link href="/reading/mock/rm-1" className="btn-primary px-7 py-3.5 text-base">
                IELTS mock <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/sat/mock" className="btn-secondary px-7 py-3.5 text-base">
                SAT mock <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <footer className="mx-auto flex max-w-6xl flex-col gap-5 px-6 py-10 md:flex-row md:items-end md:justify-between">
        <div>
          <Logo />
          <p className="mt-3 max-w-sm text-sm text-ink-500">{BRAND.tagline}</p>
        </div>
        <p className="max-w-md text-xs leading-relaxed text-ink-400">
          IELTS — British Council, IDP va Cambridge&apos;ning; SAT — College Board&apos;ning ro&apos;yxatdan o&apos;tgan savdo belgisi. Platforma ular bilan bog&apos;liq emas.
        </p>
      </footer>
    </div>
  );
}

function SectionHead({ eyebrow, title, center }: { eyebrow: string; title: string; center?: boolean }) {
  return (
    <Reveal className={center ? "text-center" : ""}>
      <div className={`eyebrow flex items-center gap-2 text-ink-500 ${center ? "justify-center" : ""}`}>
        <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
        {eyebrow}
      </div>
      <h2 className={`mt-4 text-4xl leading-[1.02] sm:text-6xl ${center ? "mx-auto" : ""} max-w-3xl`}>{title}</h2>
    </Reveal>
  );
}

function Bento({ className, orb, orbPos, children }: { className?: string; orb: string; orbPos: string; children: React.ReactNode }) {
  return (
    <div className={`card relative overflow-hidden p-6 sm:p-7 ${className ?? ""}`}>
      <span className={`orb ${orbPos} ${orb}`} />
      <div className="relative">{children}</div>
    </div>
  );
}

function BentoHead({ icon: Icon, title, sub }: { icon: React.ComponentType<{ className?: string }>; title: string; sub: string }) {
  return (
    <div className="flex items-start gap-3.5">
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl border border-ink-900/15 bg-ink-900/10 shadow-[inset_0_1px_0_rgba(255,255,255,0.25)]">
        <Icon className="h-[18px] w-[18px]" />
      </span>
      <div>
        <h3 className="text-xl leading-tight">{title}</h3>
        <p className="mt-1 text-sm leading-relaxed text-ink-600">{sub}</p>
      </div>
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
    <Link href={href} className="card group relative block overflow-hidden p-8 transition duration-300 hover:-translate-y-1">
      <span className={`orb -right-20 -top-24 h-80 w-80 transition duration-500 group-hover:scale-110 ${orb}`} />
      <div className="relative flex items-start justify-between">
        <div>
          <div className="text-[5.5rem] font-semibold leading-none tracking-tighter">{name}</div>
          <div className="mt-3 text-sm text-ink-600">{sub}</div>
        </div>
        <span className="grid h-12 w-12 place-items-center rounded-full bg-ink-900 text-white transition group-hover:rotate-45">
          <ArrowUpRight className="h-5 w-5" />
        </span>
      </div>
      <div className="relative mt-10 grid gap-x-6 gap-y-5 sm:grid-cols-2">
        {items.map(([Icon, title, desc]) => (
          <div key={title} className="flex gap-3">
            <Icon className="mt-0.5 h-[18px] w-[18px] shrink-0 text-ink-600" />
            <div>
              <div className="text-[15px] font-semibold">{title}</div>
              <div className="mt-0.5 text-sm leading-relaxed text-ink-600">{desc}</div>
            </div>
          </div>
        ))}
      </div>
    </Link>
  );
}
