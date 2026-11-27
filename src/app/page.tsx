import Link from "next/link";
import { ArrowRight, BookOpen, Check, Flag, Headphones, Library, Lock, MessageSquareText, Mic, PenLine, Sigma, Timer, TrendingUp } from "lucide-react";
import { Logo } from "@/components/Logo";
import { Results } from "@/components/Results";
import { HeroSlider } from "@/components/HeroSlider";
import { Reveal } from "@/components/ui/Reveal";
import { MathText } from "@/components/sat/MathText";
import { BRAND } from "@/lib/brand";

const FEATURES = [
  { icon: BookOpen, title: "Javobning dalili", text: "Reading va Listening'da har bir javob matnning qayerida ekani belgilab ko'rsatiladi." },
  { icon: MessageSquareText, title: "AI ustoz", text: "Nega to'g'ri, nega xato — o'zbek tilida, matndagi dalil va tuzoqlar bilan tushuntiradi." },
  { icon: Lock, title: "Imtihon rejimi", text: "Taymer, to'liq ekran, javoblar faqat oxirida. Imtihon kuni hech narsa yangilik bo'lmaydi." },
  { icon: PenLine, title: "Writing bahosi", text: "Esse to'rt mezon bo'yicha baholanadi, xatolar belgilanadi, Band 8 namunasi yoziladi." },
  { icon: Library, title: "Lug'at", text: "Notanish so'zni matnning o'zida saqlang va oraliqli takrorlash bilan yodlang." },
  { icon: TrendingUp, title: "O'sish tahlili", text: "Ball grafigi, savol turlari bo'yicha aniqlik va har kuni uchun aniq reja." },
];

const STEPS = [
  { n: "1", t: "Savol turlari", d: "Har bir turni strategiyasi bilan alohida mashq qilasiz.", tone: "border-brand-200 bg-brand-50", dot: "bg-brand-500" },
  { n: "2", t: "Bo'lim va modullar", d: "Bitta passage, bo'lim yoki SAT moduli — har javobning izohi bilan.", tone: "border-amber-200 bg-amber-50", dot: "bg-amber-500" },
  { n: "3", t: "To'liq mock", d: "Taymer va qat'iy qoidalar. Oxirida taxminiy ball va zaif joylar.", tone: "border-red-200 bg-red-50", dot: "bg-red-500" },
];

const FAQ: [string, string][] = [
  ["Platformadan foydalanish uchun ro'yxatdan o'tish kerakmi?", "Hozircha yo'q. Mashqlar va mock testlarni darhol boshlash mumkin; natijalaringiz shu brauzerda saqlanadi. Akkaunt orqali saqlash keyingi bosqichda qo'shiladi."],
  ["Testlar haqiqiy imtihon savollarimi?", "Yo'q. Barcha matn va savollar platforma uchun maxsus yozilgan, lekin formati, savol turlari va vaqt tartibi haqiqiy IELTS va Digital SAT'ga mos."],
  ["Ball qanday hisoblanadi?", "IELTS Reading va Listening'da to'g'ri javoblar soni band'ga aylantiriladi. Writing'da AI to'rt mezon bo'yicha taxminiy band beradi. SAT bali ham taxminiy: rasmiy shkala adaptiv va har bir test uchun alohida."],
  ["AI ustoz nima qila oladi?", "Javob nega to'g'ri yoki xato ekanini matndagi dalil bilan tushuntiradi, Math'ni qadamma-qadam yechadi, esseni baholaydi, notanish so'zni kontekstda tarjima qiladi va o'quv reja tuzadi."],
  ["Imtihon rejimi mashq rejimidan nimasi bilan farq qiladi?", "Imtihon rejimida taymer bor, vaqt tugasa test o'zi topshiriladi, javoblar faqat oxirida ko'rinadi, lug'at va AI yordami o'chirilgan. Mashq rejimida har bir javobni darhol tekshirish mumkin."],
];

export default function Landing() {
  return (
    <div className="bg-ink-50">
      {/* ---------- Navigatsiya ---------- */}
      <header className="sticky top-0 z-40 border-b border-ink-200 bg-white">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Logo />
          <nav className="hidden items-center gap-8 text-sm font-medium text-ink-600 md:flex">
            <a href="#features" className="transition-colors hover:text-ink-900">Imkoniyatlar</a>
            <a href="#exams" className="transition-colors hover:text-ink-900">Imtihonlar</a>
            <a href="#method" className="transition-colors hover:text-ink-900">Metodika</a>
            <a href="#results" className="transition-colors hover:text-ink-900">Natijalar</a>
            <a href="#pricing" className="transition-colors hover:text-ink-900">Tariflar</a>
          </nav>
          <Link href="/dashboard" className="btn-primary">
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
                badge="IELTS va Digital SAT"
                title={<>Yuqori ball — omad emas, <Mark>tizim</Mark>.</>}
                text="Avval savol turlari, keyin bo'limlar, so'ng haqiqiy imtihondek mock. Har bir xatoingizni AI ustoz o'zbekcha tushuntiradi."
                primary={{ href: "/dashboard", label: "IELTS'ni boshlash" }}
                secondary={{ href: "/sat", label: "SAT'ni boshlash" }}
                visual={<MockEvidence />}
              />
            ),
          },
          {
            key: "ielts",
            label: "IELTS",
            node: (
              <Slide
                badge="IELTS Academic · band 1–9"
                title={<>To&apos;rt ko&apos;nikma, bitta <Mark>aniq yo&apos;l</Mark>.</>}
                text="Reading va Listening'da javobning matndagi joyi ko'rsatiladi. Essengizni AI to'rt mezon bo'yicha baholaydi, Speaking javoblaringiz yozib olinadi."
                primary={{ href: "/dashboard", label: "IELTS bo'limi" }}
                secondary={{ href: "/reading/mock/rm-1", label: "Reading mock" }}
                visual={<MockBands />}
              />
            ),
          },
          {
            key: "sat",
            label: "SAT",
            node: (
              <Slide
                badge="Digital SAT · 400–1600 ball"
                title={<>Imtihondagidek <Mark>modullar</Mark>.</>}
                text="Reading & Writing va Math: ko'nikma mashqlari, taymerli modullar va to'liq mock. Har bir savolning yechimi qadamma-qadam."
                primary={{ href: "/sat", label: "SAT bo'limi" }}
                secondary={{ href: "/sat/mock", label: "To'liq mock" }}
                visual={<MockMath />}
              />
            ),
          },
          {
            key: "tutor",
            label: "AI Ustoz",
            node: (
              <Slide
                badge="24/7 · o'zbek tilida"
                title={<>&quot;Nega meniki xato?&quot; — <Mark>javob bor</Mark>.</>}
                text="AI ustoz matndagi dalilni ko'rsatadi, tuzoqlarni ochadi, Math'ni qadamma-qadam yechadi va shaxsiy o'quv reja tuzadi."
                primary={{ href: "/tutor", label: "AI Ustoz bilan suhbat" }}
                secondary={{ href: "/dashboard", label: "Bepul boshlash" }}
                visual={<MockChat />}
              />
            ),
          },
        ]}
      />

      {/* ---------- Imkoniyatlar ---------- */}
      <section id="features" className="scroll-mt-20 border-y border-ink-200 bg-white py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <SectionHead eyebrow="Imkoniyatlar" title="Tayyorgarlik uchun kerak bo'lgan hamma narsa" />
          <div className="mt-10 grid gap-x-10 gap-y-9 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((f) => (
              <div key={f.title} className="flex gap-4">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-ink-100 text-ink-900">
                  <f.icon className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="text-base">{f.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-ink-600">{f.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- Imtihonlar ---------- */}
      <section id="exams" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-20 sm:px-6">
        <SectionHead eyebrow="Ikki imtihon" title="Bitta akkaunt, ikki yo'nalish" />
        <div className="mt-10 grid gap-5 lg:grid-cols-2">
          <ExamCard
            name="IELTS"
            sub="Academic · band 1–9"
            href="/dashboard"
            accent="bg-brand-500"
            items={[
              [BookOpen, "Reading", "Savol turlari, passage'lar, 60 daqiqalik mock"],
              [Headphones, "Listening", "4 bo'lim, skript va har bir javobning joyi"],
              [PenLine, "Writing", "AI bahosi, xatolar va Band 8 namunasi"],
              [Mic, "Speaking", "Shadowing va Part 1–3 mock, ovoz yozuvlari"],
            ]}
          />
          <ExamCard
            name="SAT"
            sub="Digital · 400–1600 ball"
            href="/sat"
            accent="bg-red-500"
            items={[
              [BookOpen, "Reading & Writing", "8 ko'nikma bo'yicha mashq, 27 savolli modullar"],
              [Sigma, "Math", "Algebra'dan trigonometriyagacha, formulalar varag'i"],
              [Timer, "To'liq mock", "4 modul, tanaffus, modul taymerlari"],
              [TrendingUp, "Tahlil", "Taxminiy ball va yo'nalishlar bo'yicha zaif joylar"],
            ]}
          />
        </div>
      </section>

      {/* ---------- Metodika: zinapoya ---------- */}
      <section id="method" className="scroll-mt-20 border-t border-ink-200 bg-white py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <SectionHead eyebrow="Metodika" title="Maqsadga pog'onama-pog'ona" />

          {/* Kompyuter: ko'tarilib boruvchi uch pog'ona */}
          <div className="mt-16 hidden items-end gap-3 md:flex">
            {STEPS.map((s, i) => (
              <Reveal key={s.n} delay={i * 120} className="rise relative flex-1">
                {i === STEPS.length - 1 && (
                  <span className="chip absolute -top-10 left-0 bg-ink-900 py-1.5 font-semibold text-white">
                    <Flag className="h-3.5 w-3.5" /> Maqsad ball
                  </span>
                )}
                <div className={`rounded-2xl border p-6 ${s.tone}`} style={{ height: 190 + i * 70 }}>
                  <span className={`grid h-9 w-9 place-items-center rounded-full text-sm font-bold text-white ${s.dot}`}>{s.n}</span>
                  <h3 className="mt-4 text-xl">{s.t}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-ink-700">{s.d}</p>
                </div>
              </Reveal>
            ))}
          </div>

          {/* Telefon: har pog'ona biroz o'ngga suriladi */}
          <div className="mt-8 space-y-3 md:hidden">
            {STEPS.map((s, i) => (
              <div key={s.n} className={`rounded-2xl border p-5 ${s.tone}`} style={{ marginLeft: i * 14 }}>
                <span className={`grid h-8 w-8 place-items-center rounded-full text-sm font-bold text-white ${s.dot}`}>{s.n}</span>
                <h3 className="mt-3 text-lg">{s.t}</h3>
                <p className="mt-1 text-sm leading-relaxed text-ink-700">{s.d}</p>
              </div>
            ))}
          </div>
          <p className="mt-6 text-sm text-ink-500">Istalgan pog&apos;onadan boshlash mumkin — platforma faqat tavsiya beradi.</p>
        </div>
      </section>

      <Results />

      {/* ---------- Tariflar ---------- */}
      <section id="pricing" className="mx-auto max-w-4xl scroll-mt-20 px-4 py-20 sm:px-6">
        <SectionHead eyebrow="Tariflar" title="Bepul boshlang" center />
        <div className="mt-10 grid gap-5 md:grid-cols-2">
          <div className="card p-7">
            <div className="text-sm font-semibold text-ink-500">Bepul</div>
            <div className="mt-2 text-4xl font-semibold tracking-tight">0 so&apos;m</div>
            <ul className="mt-6 space-y-2.5 text-sm text-ink-700">
              {["IELTS va SAT savol turlari mashqlari", "Har imtihondan 1 ta to'liq mock", "Kuniga cheklangan AI izohlar", "Lug'at va flashcard"].map((x) => (
                <li key={x} className="flex gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-ink-400" /> {x}
                </li>
              ))}
            </ul>
            <Link href="/dashboard" className="btn-secondary mt-7 w-full">
              Boshlash
            </Link>
          </div>
          <div className="rounded-2xl border-2 border-ink-900 bg-white p-7">
            <div className="flex items-center justify-between">
              <div className="text-sm font-semibold text-ink-500">Premium</div>
              <span className="chip bg-amber-300 font-semibold text-ink-900">Tavsiya etiladi</span>
            </div>
            <div className="mt-2 text-4xl font-semibold tracking-tight">Tez orada</div>
            <ul className="mt-6 space-y-2.5 text-sm text-ink-700">
              {["Barcha mock testlar, passage va modullar", "Cheksiz AI ustoz va izohlar", "Writing tekshiruvi va Band 8 namunasi", "Video tushuntirishlar", "Speaking mock va shadowing to'liq"].map((x) => (
                <li key={x} className="flex gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" /> {x}
                </li>
              ))}
            </ul>
            <Link href="/dashboard" className="btn-primary mt-7 w-full">
              Sinab ko&apos;rish
            </Link>
          </div>
        </div>
      </section>

      {/* ---------- Savol-javob ---------- */}
      <section id="faq" className="scroll-mt-20 border-t border-ink-200 bg-white py-20">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <SectionHead eyebrow="Savol-javob" title="Ko'p so'raladigan savollar" center />
          <div className="mt-8 divide-y divide-ink-200 border-y border-ink-200">
            {FAQ.map(([q, a]) => (
              <details key={q} className="group">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 font-medium [&::-webkit-details-marker]:hidden">
                  {q}
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-ink-100 text-lg leading-none transition-transform duration-200 group-open:rotate-45">+</span>
                </summary>
                <p className="pb-5 pr-10 text-[15px] leading-relaxed text-ink-600">{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- Yakuniy chaqiriq ---------- */}
      <section className="bg-ink-900 py-20 text-center text-white">
        <div className="mx-auto max-w-2xl px-4">
          <h2 className="text-3xl sm:text-4xl">Birinchi testni bugun yeching</h2>
          <p className="mx-auto mt-3 max-w-md text-white/70">Darajangizni biling, zaif joylaringizni ko&apos;ring va aniq reja bilan boshlang.</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/reading/mock/rm-1" className="btn bg-white px-6 py-3 text-ink-900 hover:bg-ink-100">
              IELTS mock <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/sat/mock" className="btn border-white/30 px-6 py-3 text-white hover:bg-white/10">
              SAT mock <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-white/10 bg-ink-900 text-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 sm:px-6 md:flex-row md:items-center md:justify-between">
          <div>
            <Logo invert />
            <p className="mt-2 text-sm text-white/60">{BRAND.tagline}</p>
          </div>
          <p className="max-w-md text-xs leading-relaxed text-white/45">
            IELTS — British Council, IDP va Cambridge&apos;ning; SAT — College Board&apos;ning ro&apos;yxatdan o&apos;tgan savdo belgisi. Platforma ular bilan bog&apos;liq emas.
          </p>
        </div>
      </footer>
    </div>
  );
}

/* ================= Yordamchi bloklar ================= */

function SectionHead({ eyebrow, title, center }: { eyebrow: string; title: string; center?: boolean }) {
  return (
    <div className={center ? "text-center" : ""}>
      <div className="eyebrow text-red-600">{eyebrow}</div>
      <h2 className={`mt-2 max-w-2xl text-3xl sm:text-4xl ${center ? "mx-auto" : ""}`}>{title}</h2>
    </div>
  );
}

/** Sariq marker bilan chizilgan so'z. */
function Mark({ children }: { children: React.ReactNode }) {
  return <span className="box-decoration-clone bg-amber-300 px-1.5">{children}</span>;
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
    <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
      <div>
        <div className="anim eyebrow text-red-600" style={i(0)}>{badge}</div>
        <h1 className="anim mt-4 text-4xl leading-[1.08] sm:text-5xl lg:text-[3.5rem]" style={i(1)}>{title}</h1>
        <p className="anim mt-5 max-w-md text-lg leading-relaxed text-ink-600" style={i(2)}>{text}</p>
        <div className="anim mt-7 flex flex-wrap gap-3" style={i(3)}>
          <Link href={primary.href} className="btn-primary px-6 py-3 text-[15px]">
            {primary.label} <ArrowRight className="h-4 w-4" />
          </Link>
          <Link href={secondary.href} className="btn-secondary px-6 py-3 text-[15px]">
            {secondary.label}
          </Link>
        </div>
      </div>
      <div className="anim" style={i(2)}>{visual}</div>
    </div>
  );
}

/** Slayd ko'rgazmasi uchun yagona ramka: brauzer oynasiga o'xshash toza karta. */
function MockWindow({ label, right, children }: { label: string; right?: string; children: React.ReactNode }) {
  return (
    <div className="mx-auto w-full max-w-lg overflow-hidden rounded-2xl border border-ink-200 bg-white shadow-xl">
      <div className="flex items-center justify-between border-b border-ink-200 bg-ink-50 px-4 py-2.5">
        <div className="flex gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-ink-300" />
          <span className="h-2.5 w-2.5 rounded-full bg-ink-300" />
          <span className="h-2.5 w-2.5 rounded-full bg-ink-300" />
        </div>
        <span className="text-xs font-medium text-ink-500">{label}</span>
        <span className="w-12 text-right font-mono text-xs text-ink-500">{right}</span>
      </div>
      <div className="p-5 sm:p-6">{children}</div>
    </div>
  );
}

function MockEvidence() {
  return (
    <MockWindow label="Reading · Passage 1" right="59:42">
      <p className="font-serif text-[15px] leading-[1.75] text-ink-800">
        Over the past two decades, flat roofs in many large cities have been converted into gardens.{" "}
        <mark className="evidence">Some are purely decorative, but a growing number are used to grow vegetables.</mark>
      </p>
      <div className="mt-4 rounded-xl border border-ink-200 p-4">
        <div className="text-sm font-medium">All rooftop gardens are created in order to grow food.</div>
        <div className="mt-3 flex flex-wrap gap-2 text-xs font-semibold">
          <span className="rounded-lg border border-ink-200 px-3 py-1.5 text-ink-400">TRUE</span>
          <span className="flex items-center gap-1 rounded-lg bg-emerald-500 px-3 py-1.5 text-white">
            <Check className="h-3.5 w-3.5" /> FALSE
          </span>
          <span className="rounded-lg border border-ink-200 px-3 py-1.5 text-ink-400">NOT GIVEN</span>
        </div>
      </div>
      <div className="mt-3 flex gap-3 rounded-xl bg-ink-50 p-4 text-sm leading-relaxed text-ink-700">
        <MessageSquareText className="mt-0.5 h-4 w-4 shrink-0 text-ink-900" />
        <span>
          <b className="text-ink-900">AI ustoz:</b> tuzoq so&apos;z — &quot;All&quot;. Matnda ba&apos;zilari faqat bezak uchun deyilgan.
        </span>
      </div>
    </MockWindow>
  );
}

function MockBands() {
  const rows: [string, string, number][] = [["Listening", "7.5", 7.5], ["Reading", "8.0", 8], ["Writing", "6.5", 6.5], ["Speaking", "7.0", 7]];
  return (
    <MockWindow label="IELTS · natija">
      <div className="flex items-end justify-between">
        <div>
          <div className="text-sm text-ink-500">Umumiy band</div>
          <div className="text-6xl font-semibold tracking-tight">7.5</div>
        </div>
        <span className="chip bg-emerald-50 py-1 font-semibold text-emerald-700">Maqsad: 7.5</span>
      </div>
      <div className="mt-6 space-y-3.5">
        {rows.map(([label, v, n]) => (
          <div key={label} className="flex items-center gap-3 text-sm">
            <span className="w-20 text-ink-600">{label}</span>
            <span className="h-2 flex-1 overflow-hidden rounded-full bg-ink-100">
              <span className="block h-full rounded-full bg-brand-500" style={{ width: `${(n / 9) * 100}%` }} />
            </span>
            <span className="w-8 text-right font-mono font-medium">{v}</span>
          </div>
        ))}
      </div>
    </MockWindow>
  );
}

function MockMath() {
  return (
    <MockWindow label="SAT · Math · 14 / 22" right="21:08">
      <div className="text-[17px] leading-relaxed">
        <MathText>{"If $2x^2 - 8x + 6 = 0$, what is the sum of the solutions?"}</MathText>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-2 text-sm">
        {["2", "3", "4", "6"].map((v, k) => (
          <div key={v} className={`flex items-center gap-2.5 rounded-xl border px-3 py-2.5 ${k === 2 ? "border-emerald-500 bg-emerald-50" : "border-ink-200"}`}>
            <span className={`grid h-6 w-6 place-items-center rounded-full text-[11px] font-semibold ${k === 2 ? "bg-emerald-500 text-white" : "border border-ink-300 text-ink-600"}`}>
              {k === 2 ? <Check className="h-3.5 w-3.5" /> : "ABCD"[k]}
            </span>
            {v}
          </div>
        ))}
      </div>
      <div className="mt-3 rounded-xl bg-ink-50 p-4 text-sm leading-relaxed text-ink-700">
        <b className="text-ink-900">Yechim:</b> ildizlar yig&apos;indisi <MathText>{"$-\\frac{b}{a} = \\frac{8}{2} = 4$"}</MathText>.
      </div>
    </MockWindow>
  );
}

function MockChat() {
  return (
    <MockWindow label="AI Ustoz">
      <div className="space-y-3 text-sm">
        <div className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-md bg-ink-900 px-4 py-2.5 text-white">Nega javob NOT GIVEN emas?</div>
        <div className="w-fit max-w-[92%] rounded-2xl rounded-bl-md bg-ink-100 px-4 py-2.5 leading-relaxed text-ink-800">
          Matnda aniq zid ma&apos;lumot bor: <b>&quot;some are purely decorative&quot;</b>. Zid bo&apos;lsa — FALSE. Umuman aytilmagan bo&apos;lsa — NOT GIVEN.
        </div>
        <div className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-md bg-ink-900 px-4 py-2.5 text-white">7.0 uchun 6 haftalik reja tuzib ber</div>
        <div className="w-fit rounded-2xl rounded-bl-md bg-ink-100 px-4 py-3">
          <span className="flex gap-1">
            <span className="h-1.5 w-1.5 rounded-full bg-ink-400" />
            <span className="h-1.5 w-1.5 rounded-full bg-ink-400" />
            <span className="h-1.5 w-1.5 rounded-full bg-ink-400" />
          </span>
        </div>
      </div>
    </MockWindow>
  );
}

function ExamCard({
  name, sub, href, accent, items,
}: {
  name: string;
  sub: string;
  href: string;
  accent: string;
  items: [React.ComponentType<{ className?: string }>, string, string][];
}) {
  return (
    <Link href={href} className="card group block overflow-hidden">
      <div className={`h-1.5 ${accent}`} />
      <div className="p-6 sm:p-8">
        <div className="flex items-start justify-between">
          <div>
            <div className="text-4xl font-semibold tracking-tight">{name}</div>
            <div className="mt-1 text-sm text-ink-500">{sub}</div>
          </div>
          <span className="grid h-10 w-10 place-items-center rounded-full bg-ink-100 text-ink-900 transition-colors group-hover:bg-ink-900 group-hover:text-white">
            <ArrowRight className="h-4 w-4" />
          </span>
        </div>
        <div className="mt-7 grid gap-x-6 gap-y-5 sm:grid-cols-2">
          {items.map(([Icon, title, desc]) => (
            <div key={title} className="flex gap-3">
              <Icon className="mt-0.5 h-[18px] w-[18px] shrink-0 text-ink-400" />
              <div>
                <div className="text-sm font-semibold">{title}</div>
                <div className="mt-0.5 text-sm leading-relaxed text-ink-600">{desc}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </Link>
  );
}
