import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, BookOpen, Check, Flag, Headphones, Lock, MessageSquareText, Mic, PenLine, Sigma, Timer, Trophy } from "lucide-react";
import { Logo } from "@/components/Logo";
import { Results } from "@/components/Results";
import { MathText } from "@/components/sat/MathText";
import { BRAND } from "@/lib/brand";
import { Reveal } from "@/components/ui/Reveal";
import { HeroSlider } from "@/components/HeroSlider";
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

      {/* ---------- Hero: slayder ---------- */}
      <HeroSlider
        slides={[
          {
            key: "main",
            label: "Platforma",
            node: (
              <Slide
                badge="IELTS va Digital SAT — bitta platformada"
                title={
                  <>
                    Yuqori ball —<br />
                    omad emas, <Underlined>tizim.</Underlined>
                  </>
                }
                text="Avval savol turlari, keyin bo'limlar, so'ng haqiqiy imtihondek mock. Har bir xatoingizni AI ustoz o'zbekcha tushuntiradi."
                primary={{ href: "/dashboard", label: "IELTS'ni boshlash" }}
                secondary={{ href: "/sat", label: "SAT'ni boshlash" }}
                visual={<VisualMain />}
              />
            ),
          },
          {
            key: "ielts",
            label: "IELTS",
            node: (
              <Slide
                badge="IELTS Academic · band 1–9"
                title={
                  <>
                    To&apos;rt ko&apos;nikma,<br />
                    bitta <Underlined color="#1098F7">aniq yo&apos;l.</Underlined>
                  </>
                }
                text="Reading va Listening'da javobning matndagi joyi ko'rsatiladi. Essengizni AI to'rt mezon bo'yicha baholaydi, Speaking javoblaringiz yozib olinadi."
                primary={{ href: "/dashboard", label: "IELTS bo'limiga o'tish" }}
                secondary={{ href: "/reading/mock/rm-1", label: "Reading mock" }}
                visual={<VisualIelts />}
              />
            ),
          },
          {
            key: "sat",
            label: "SAT",
            node: (
              <Slide
                badge="Digital SAT · 400–1600 ball"
                title={
                  <>
                    Imtihondagidek<br />
                    <Underlined color="#FE5E41">modullar.</Underlined>
                  </>
                }
                text="Reading & Writing va Math: ko'nikma mashqlari, taymerli modullar va to'liq mock. Har bir savolning yechimi qadamma-qadam."
                primary={{ href: "/sat", label: "SAT bo'limiga o'tish" }}
                secondary={{ href: "/sat/mock", label: "To'liq mock" }}
                visual={<VisualSat />}
              />
            ),
          },
          {
            key: "tutor",
            label: "AI Ustoz",
            node: (
              <Slide
                badge="24/7 · o'zbek tilida"
                title={
                  <>
                    &quot;Nega meniki xato?&quot;<br />
                    <Underlined>Javob bor.</Underlined>
                  </>
                }
                text="AI ustoz matndagi dalilni ko'rsatadi, tuzoqlarni ochadi, Math'ni qadamma-qadam yechadi va shaxsiy o'quv reja tuzadi."
                primary={{ href: "/tutor", label: "AI Ustoz bilan suhbat" }}
                secondary={{ href: "/dashboard", label: "Bepul boshlash" }}
                visual={<VisualTutor />}
              />
            ),
          },
        ]}
      />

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
            <div className="relative mt-5 h-28 overflow-hidden rounded-2xl border border-ink-900/10">
              <Image src="/images/headphones.jpg" alt="Quloqchin" fill sizes="480px" className="object-cover object-[50%_60%]" />
            </div>
            <div className="mt-4 flex h-10 items-end gap-[5px]">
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

      <PhotoStrip />

      {/* ---------- Imtihonlar ---------- */}
      <section id="exams" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-16 sm:px-6">
        <SectionHead eyebrow="Ikki imtihon" title="Bitta akkaunt, ikki yo'nalish" />
        <Reveal delay={80} className="mt-12 grid gap-4 lg:grid-cols-2">
          <ExamPanel
            name="IELTS"
            sub="Academic · band 1–9"
            href="/dashboard"
            orb="bg-brand-500/75"
            photo="/images/library.jpg"
            alt="Kutubxonada birga ishlayotgan talabalar"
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
            photo="/images/writing.jpg"
            alt="Test yozayotgan o'quvchi"
            items={[
              [BookOpen, "Reading & Writing", "8 ko'nikma bo'yicha mashq, 27 savolli modullar"],
              [Sigma, "Math", "Algebra'dan trigonometriyagacha, formulalar varag'i"],
              [Timer, "To'liq mock", "4 modul, tanaffus, modul taymerlari"],
              [Trophy, "Tahlil", "Taxminiy ball va yo'nalishlar bo'yicha zaif joylar"],
            ]}
          />
        </Reveal>
      </section>

      {/* ---------- Metodika: zinapoya ---------- */}
      <section id="method" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-16 sm:px-6">
        <SectionHead eyebrow="Metodika" title="Maqsadga pog'onama-pog'ona" />

        {/* Kompyuter: ko'tarilib boruvchi uch pog'ona */}
        <div className="relative mt-24 hidden items-end md:flex">
          {STEPS.map((s, i) => (
            <Reveal key={s.n} delay={i * 160} className={`rise relative flex-1 ${i ? "-ml-px" : ""}`}>
              {i === STEPS.length - 1 && (
                <div className="absolute -top-14 right-8 flex items-center gap-2">
                  <span className="chip bg-amber-500 py-1.5 font-semibold text-white shadow-[0_0_24px_rgba(242,187,5,0.55)]">
                    <Flag className="h-3.5 w-3.5" /> Maqsad ball
                  </span>
                </div>
              )}
              <div
                className={`glass relative overflow-hidden p-7 ${i === 0 ? "rounded-tl-[28px] rounded-bl-[28px]" : ""} ${i === STEPS.length - 1 ? "rounded-r-[28px]" : ""} rounded-tr-[28px]`}
                style={{ height: 250 + i * 95 }}
              >
                <span className={`orb -left-10 -top-16 h-56 w-56 ${s.orb}`} />
                <div className="relative">
                  <div className="flex items-center gap-3">
                    <span className={`grid h-11 w-11 place-items-center rounded-full font-mono text-sm font-semibold text-white ${s.dot}`}>{s.n}</span>
                    <span className="eyebrow text-ink-500">{i + 1}-pog&apos;ona</span>
                  </div>
                  <h3 className="mt-5 text-3xl">{s.t}</h3>
                  <p className="mt-2 max-w-xs leading-relaxed text-ink-600">{s.d}</p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>

        {/* Telefon: pastga tushuvchi zina (har pog'ona biroz o'ngga suriladi) */}
        <div className="mt-10 space-y-3 md:hidden">
          {STEPS.map((s, i) => (
            <Reveal key={s.n} delay={i * 120} className="rise" >
              <div className="glass relative overflow-hidden rounded-[24px] p-6" style={{ marginLeft: i * 18 }}>
                <span className={`orb -left-10 -top-16 h-44 w-44 ${s.orb}`} />
                <div className="relative">
                  <span className={`grid h-10 w-10 place-items-center rounded-full font-mono text-sm font-semibold text-white ${s.dot}`}>{s.n}</span>
                  <h3 className="mt-4 text-2xl">{s.t}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-ink-600">{s.d}</p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
        <p className="mt-8 text-sm text-ink-500">Istalgan pog&apos;onadan boshlash mumkin — platforma faqat tavsiya beradi.</p>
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

      {/* ---------- Savol-javob ---------- */}
      <section id="faq" className="mx-auto max-w-3xl scroll-mt-24 px-4 py-16 sm:px-6">
        <SectionHead eyebrow="Savol-javob" title="Ko'p so'raladigan savollar" center />
        <Reveal delay={80} className="mt-10 space-y-3">
          {FAQ.map(([q, a]) => (
            <details key={q} className="card group overflow-hidden px-6 [&[open]]:bg-ink-900/[0.04]">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-[17px] font-medium [&::-webkit-details-marker]:hidden">
                {q}
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-ink-900/10 text-lg leading-none transition duration-300 group-open:rotate-45">+</span>
              </summary>
              <p className="pb-6 pr-10 leading-relaxed text-ink-600">{a}</p>
            </details>
          ))}
        </Reveal>
      </section>

      {/* ---------- Yakuniy chaqiriq ---------- */}
      <section className="mx-auto max-w-6xl px-4 pb-6 pt-10 sm:px-6">
        <div className="glass relative overflow-hidden rounded-[36px] px-6 py-16 text-center sm:py-20">
          <Image src="/images/classroom.jpg" alt="" fill sizes="(min-width: 1152px) 1152px, 100vw" className="object-cover opacity-35" />
          <div className="absolute inset-0 bg-linear-to-b from-black/50 via-black/30 to-black/70" />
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
          IELTS — British Council, IDP va Cambridge&apos;ning; SAT — College Board&apos;ning ro&apos;yxatdan o&apos;tgan savdo belgisi. Platforma ular bilan bog&apos;liq emas. Fotolar: Unsplash.
        </p>
      </footer>
    </div>
  );
}

const STEPS = [
  { n: "01", t: "Savol turlari", d: "Har bir turni strategiyasi bilan alohida mashq qilasiz. Qaysi turda oqsayotganingiz darhol ko'rinadi.", dot: "bg-brand-500", orb: "bg-brand-500/55" },
  { n: "02", t: "Bo'lim va modullar", d: "Bitta passage, bitta listening bo'limi yoki bitta SAT moduli — har bir javobning izohi bilan.", dot: "bg-amber-500", orb: "bg-amber-500/50" },
  { n: "03", t: "To'liq mock", d: "Taymer, qat'iy qoidalar, to'liq ekran. Oxirida taxminiy ball va zaif joylar ro'yxati.", dot: "bg-red-500", orb: "bg-red-500/55" },
];

/* ================= Hero slaydlari ================= */

function Underlined({ children, color = "#F2BB05" }: { children: React.ReactNode; color?: string }) {
  return (
    <span className="relative inline-block">
      {children}
      <svg viewBox="0 0 300 20" className="absolute -bottom-2 left-0 w-full" preserveAspectRatio="none" aria-hidden>
        <path d="M3 14 C 60 2, 120 2, 160 9 S 250 18, 297 6" fill="none" stroke={color} strokeWidth="5" strokeLinecap="round" />
      </svg>
    </span>
  );
}

function Slide({
  badge, title, text, primary, secondary, visual,
}: {
  badge: string;
  title: React.ReactNode;
  text: string;
  primary: { href: string; label: string };
  secondary: { href: string; label: string };
  visual: React.ReactNode;
}) {
  const i = (n: number) => ({ "--i": n }) as React.CSSProperties;
  return (
    <div className="grid items-center gap-12 px-1 lg:grid-cols-[1fr_1.05fr]">
      <div>
        <div className="anim glass mb-7 inline-flex items-center gap-2.5 rounded-full px-4 py-1.5 text-xs font-medium text-ink-700" style={i(0)}>
          <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
          {badge}
        </div>
        <h1 className="anim text-[clamp(2.75rem,6.2vw,5rem)] leading-[0.97]" style={i(1)}>{title}</h1>
        <p className="anim mt-9 max-w-md text-lg leading-relaxed text-ink-600" style={i(2)}>{text}</p>
        <div className="anim mt-8 flex flex-wrap items-center gap-3" style={i(3)}>
          <Link href={primary.href} className="btn-primary px-7 py-3.5 text-base">
            {primary.label} <ArrowRight className="h-4 w-4" />
          </Link>
          <Link href={secondary.href} className="btn-secondary px-7 py-3.5 text-base">
            {secondary.label}
          </Link>
        </div>
      </div>
      <div className="relative mx-auto h-[420px] w-full max-w-[560px] sm:h-[480px]">{visual}</div>
    </div>
  );
}

/** Slayd fotosi: yumaloq ramka, ochilish animatsiyasi, pastdan qoraytirish. */
function Photo({ src, alt, priority }: { src: string; alt: string; priority?: boolean }) {
  return (
    <div className="anim anim-clip par absolute inset-0 overflow-hidden rounded-[32px] border border-ink-900/15 shadow-2xl" style={{ "--i": 1, "--depth": "-8px" } as React.CSSProperties}>
      <Image src={src} alt={alt} fill priority={priority} sizes="(min-width: 1024px) 560px, 100vw" className="object-cover" />
      <div className="photo-shade absolute inset-0" />
    </div>
  );
}

/** Foto ustida suzuvchi shisha qatlam. */
function Layer({ children, className, from = "left", order, depth = 18, float }: { children: React.ReactNode; className: string; from?: "left" | "right" | "zoom" | "up"; order: number; depth?: number; float?: boolean }) {
  return (
    <div className={`anim ${from === "up" ? "" : `anim-${from}`} par absolute ${className}`} style={{ "--i": order, "--depth": `${depth}px` } as React.CSSProperties}>
      <div className={float ? "animate-float" : ""}>{children}</div>
    </div>
  );
}

function WindowBar({ label, time }: { label: string; time: string }) {
  return (
    <div className="flex items-center justify-between">
      <div className="flex gap-1.5">
        <span className="h-2.5 w-2.5 rounded-full bg-red-500" />
        <span className="h-2.5 w-2.5 rounded-full bg-amber-500" />
        <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
      </div>
      <span className="font-mono text-xs text-ink-600">{label}</span>
      <span className="rounded-full bg-black/40 px-2.5 py-1 font-mono text-xs">{time}</span>
    </div>
  );
}

function MathQuestion() {
  return (
    <>
      <div className="mt-4 text-base leading-relaxed">
        <MathText>{"If $2x^2 - 8x + 6 = 0$, what is the sum of the solutions?"}</MathText>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2 text-sm">
        {["2", "3", "4", "6"].map((v, i) => (
          <div key={v} className={`flex items-center gap-2.5 rounded-2xl border px-3 py-2 ${i === 2 ? "border-emerald-500/70 bg-emerald-500/25" : "border-ink-900/10 bg-black/30"}`}>
            <span className={`grid h-6 w-6 place-items-center rounded-full text-[11px] font-semibold ${i === 2 ? "bg-emerald-500 text-white" : "border border-ink-900/25"}`}>
              {i === 2 ? <Check className="h-3.5 w-3.5" /> : "ABCD"[i]}
            </span>
            {v}
          </div>
        ))}
      </div>
    </>
  );
}

function VisualMain() {
  return (
    <>
      <span className="orb -left-10 top-10 h-60 w-60 bg-brand-500/70" />
      <span className="orb -right-8 bottom-0 h-60 w-60 bg-red-500/65" />
      <Photo src="/images/group.jpg" alt="Birga dars qilayotgan o'quvchilar" priority />
      <Layer className="-left-3 bottom-8 w-[62%] sm:-left-10" from="left" order={3} float>
        <div className="glass rounded-[24px] p-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-amber-600">
            <span className="grid h-6 w-6 place-items-center rounded-full bg-amber-500 text-white">
              <MessageSquareText className="h-3.5 w-3.5" />
            </span>
            AI Ustoz
          </div>
          <p className="mt-2 text-sm leading-relaxed text-ink-800">Zid ma&apos;lumot bo&apos;lsa — FALSE, umuman aytilmagan bo&apos;lsa — NOT GIVEN.</p>
        </div>
      </Layer>
      <Layer className="-right-3 top-8 sm:-right-6" from="right" order={4} depth={26}>
        <div className="glass rounded-[22px] px-5 py-4 text-center">
          <div className="eyebrow text-ink-600">IELTS band</div>
          <div className="mt-1 text-5xl font-semibold tracking-tighter">7.5</div>
        </div>
      </Layer>
      <Layer className="-right-2 bottom-24 sm:-right-8" from="zoom" order={5} depth={32}>
        <div className="glass rounded-[22px] px-5 py-3 text-center">
          <div className="eyebrow text-ink-600">SAT</div>
          <div className="text-3xl font-semibold tracking-tighter">1480</div>
        </div>
      </Layer>
    </>
  );
}

function VisualIelts() {
  return (
    <>
      <span className="orb -left-8 top-0 h-72 w-72 bg-brand-500/75" />
      <Photo src="/images/reading.jpg" alt="Ochiq kitoblar" />
      <Layer className="-left-3 top-8 w-[86%] sm:-left-10" from="left" order={3}>
        <div className="glass rounded-[24px] p-5">
          <WindowBar label="IELTS · Reading" time="59:42" />
          <p className="mt-4 font-serif text-[15px] leading-[1.75] text-ink-800">
            Flat roofs in many large cities have been converted into gardens.{" "}
            <mark className="evidence">
              <sup className="mr-1 rounded bg-amber-500 px-1 font-sans text-[10px] font-bold">1</sup>
              Some are purely decorative, but a growing number are used to grow vegetables.
            </mark>
          </p>
          <div className="mt-3 flex items-center gap-2 border-t border-ink-900/10 pt-3 text-sm">
            <span className="text-ink-700">All rooftop gardens are created to grow food.</span>
            <span className="chip ml-auto shrink-0 bg-emerald-500 py-1 text-white">
              <Check className="h-3 w-3" /> FALSE
            </span>
          </div>
        </div>
      </Layer>
      <Layer className="-right-2 bottom-6 left-8 sm:-right-6 sm:left-24" from="right" order={4} depth={26} float>
        <div className="glass grid grid-cols-4 gap-2 rounded-[22px] p-4 text-center">
          {[["L", "7.5"], ["R", "8.0"], ["W", "6.5"], ["S", "7.0"]].map(([k, v]) => (
            <div key={k}>
              <div className="text-[11px] text-ink-600">{k}</div>
              <div className="text-2xl font-semibold tracking-tighter">{v}</div>
            </div>
          ))}
        </div>
      </Layer>
    </>
  );
}

function VisualSat() {
  return (
    <>
      <span className="orb -right-8 top-0 h-72 w-72 bg-red-500/75" />
      <Photo src="/images/math.jpg" alt="Matematik tenglamalar" />
      <Layer className="-right-3 top-8 w-[84%] sm:-right-8" from="right" order={3}>
        <div className="glass rounded-[24px] p-5">
          <WindowBar label="SAT · Math · Module 1" time="21:08" />
          <MathQuestion />
        </div>
      </Layer>
      <Layer className="-left-3 bottom-6 right-10 sm:-left-8 sm:right-24" from="left" order={4} depth={26} float>
        <div className="glass flex items-center justify-between rounded-[22px] px-5 py-4">
          <div>
            <div className="eyebrow text-ink-600">Taxminiy ball</div>
            <div className="text-4xl font-semibold tracking-tighter">1480</div>
          </div>
          <div className="flex gap-5 text-center">
            <div>
              <div className="text-[11px] text-ink-600">R&amp;W</div>
              <div className="text-xl font-semibold">700</div>
            </div>
            <div>
              <div className="text-[11px] text-ink-600">Math</div>
              <div className="text-xl font-semibold">780</div>
            </div>
          </div>
        </div>
      </Layer>
    </>
  );
}

function VisualTutor() {
  return (
    <>
      <span className="orb left-0 top-6 h-64 w-64 bg-amber-500/65" />
      <span className="orb -right-6 bottom-0 h-64 w-64 bg-brand-500/65" />
      <Photo src="/images/focus.jpg" alt="Noutbuk oldida o'qiyotgan o'quvchi" />
      <Layer className="-right-3 top-10 max-w-[70%] sm:-right-8" from="right" order={3}>
        <div className="rounded-2xl rounded-br-md bg-ink-900 px-4 py-2.5 text-sm font-medium text-white shadow-xl">Nega javob NOT GIVEN emas?</div>
      </Layer>
      <Layer className="-left-3 top-28 w-[80%] sm:-left-10" from="left" order={4} depth={24}>
        <div className="glass rounded-[22px] rounded-bl-md p-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-amber-600">
            <span className="grid h-6 w-6 place-items-center rounded-full bg-amber-500 text-white">
              <MessageSquareText className="h-3.5 w-3.5" />
            </span>
            AI Ustoz
          </div>
          <p className="mt-2 text-sm leading-relaxed text-ink-800">
            Matnda aniq zid ma&apos;lumot bor: <b>&quot;some are purely decorative&quot;</b>. Zid bo&apos;lsa — FALSE. Umuman aytilmagan bo&apos;lsa — NOT GIVEN.
          </p>
        </div>
      </Layer>
      <Layer className="-right-3 bottom-24 max-w-[72%] sm:-right-8" from="right" order={5}>
        <div className="rounded-2xl rounded-br-md bg-ink-900 px-4 py-2.5 text-sm font-medium text-white shadow-xl">7.0 uchun 6 haftalik reja tuzib ber</div>
      </Layer>
      <Layer className="-left-3 bottom-8 sm:-left-10" from="left" order={6}>
        <div className="glass rounded-2xl rounded-bl-md px-4 py-3">
          <span className="inline-flex gap-1">
            <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-ink-700" />
            <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-ink-700 [animation-delay:120ms]" />
            <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-ink-700 [animation-delay:240ms]" />
          </span>
        </div>
      </Layer>
    </>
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
  name, sub, href, orb, photo, alt, items,
}: {
  name: string;
  sub: string;
  href: string;
  orb: string;
  photo: string;
  alt: string;
  items: [React.ComponentType<{ className?: string }>, string, string][];
}) {
  return (
    <Link href={href} className="card group relative block overflow-hidden transition duration-300 hover:-translate-y-1">
      <div className="relative h-56 overflow-hidden">
        <Image src={photo} alt={alt} fill sizes="(min-width: 1024px) 560px, 100vw" className="object-cover transition duration-700 group-hover:scale-105" />
        <div className="photo-shade absolute inset-0" />
        <span className={`orb -right-20 -top-24 h-72 w-72 opacity-70 ${orb}`} />
        <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-8 pb-5">
          <div>
            <div className="text-[5rem] font-semibold leading-none tracking-tighter">{name}</div>
            <div className="mt-2 text-sm text-ink-700">{sub}</div>
          </div>
          <span className="grid h-12 w-12 place-items-center rounded-full bg-ink-900 text-white transition group-hover:rotate-45">
            <ArrowUpRight className="h-5 w-5" />
          </span>
        </div>
      </div>
      <div className="relative grid gap-x-6 gap-y-5 p-8 pt-6 sm:grid-cols-2">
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

/** Fotolar lentasi: sekin, to'xtovsiz gorizontal harakat. */
function PhotoStrip() {
  const photos: [string, string][] = [
    ["/images/library.jpg", "Kutubxonada birga ishlayotgan talabalar"],
    ["/images/writing.jpg", "Qog'ozga yozayotgan qo'l"],
    ["/images/headphones.jpg", "Sariq fondagi quloqchin"],
    ["/images/classroom.jpg", "Auditoriyadagi dars"],
    ["/images/desk.jpg", "Ish stoli: daftar va noutbuk"],
    ["/images/laptop.jpg", "Noutbukda birga ishlash"],
  ];
  return (
    <div className="photo-marquee relative overflow-hidden py-6" aria-hidden>
      <div className="photo-track flex w-max gap-4">
        {[...photos, ...photos].map(([src, alt], i) => (
          <div key={i} className={`relative h-48 w-72 shrink-0 overflow-hidden rounded-[24px] border border-ink-900/15 sm:h-56 sm:w-80 ${i % 2 ? "translate-y-4" : ""}`}>
            <Image src={src} alt={alt} fill sizes="320px" className="object-cover" />
            <div className="absolute inset-0 bg-linear-to-t from-black/40 to-transparent" />
          </div>
        ))}
      </div>
    </div>
  );
}

const FAQ: [string, string][] = [
  ["Platformadan foydalanish uchun ro'yxatdan o'tish kerakmi?", "Hozircha yo'q. Mashqlar va mock testlarni darhol boshlash mumkin; natijalaringiz shu brauzerda saqlanadi. Akkaunt orqali saqlash keyingi bosqichda qo'shiladi."],
  ["Testlar haqiqiy imtihon savollarimi?", "Yo'q. Barcha matn va savollar platforma uchun maxsus yozilgan, lekin formati, savol turlari va vaqt tartibi haqiqiy IELTS va Digital SAT'ga mos."],
  ["Ball qanday hisoblanadi?", "IELTS Reading va Listening'da to'g'ri javoblar soni band'ga aylantiriladi. Writing'da AI to'rt mezon bo'yicha taxminiy band beradi. SAT bali ham taxminiy: rasmiy shkala adaptiv va har bir test uchun alohida."],
  ["AI ustoz nima qila oladi?", "Javob nega to'g'ri yoki xato ekanini matndagi dalil bilan tushuntiradi, Math'ni qadamma-qadam yechadi, esseni baholaydi, notanish so'zni kontekstda tarjima qiladi va o'quv reja tuzadi."],
  ["Imtihon rejimi mashq rejimidan nimasi bilan farq qiladi?", "Imtihon rejimida taymer bor, vaqt tugasa test o'zi topshiriladi, javoblar faqat oxirida ko'rinadi, lug'at va AI yordami o'chirilgan. Mashq rejimida har bir javobni darhol tekshirish mumkin."],
];

