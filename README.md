# BandUp — IELTS va SAT tayyorgarlik platformasi

IELTS (Reading, Listening, Writing, Speaking) va Digital SAT (Reading & Writing, Math) —
bosqichma-bosqich mashqlar, haqiqiy imtihonga o'xshash mock testlar va o'zbek tilida tushuntiradigan AI ustoz.

To'liq reja, arxitektura va biznes model: [`docs/PLAN.md`](docs/PLAN.md)

## Ishga tushirish

```bash
npm install
cp .env.example .env.local   # ichiga ANTHROPIC_API_KEY yozing
npm run dev                  # http://localhost:3000
```

AI kaliti bo'lmasa ham sayt ishlaydi: testlar, tekshirish, oldindan yozilgan izohlar, lug'at, speaking yozuvlari.
Faqat AI funksiyalari ("AI ustoz tushuntirsin", writing bahosi, so'z tarjimasi, chat) kalit talab qiladi.

## Kontent qo'shish

Barcha kontent `src/content/` papkasida, sxemasi `src/content/types.ts` da:

| Fayl | Nima |
|---|---|
| `reading.ts` | passage'lar, mock testlar, savol turi mashqlari |
| `listening.ts` | bo'limlar (skript + savollar), mock, mashqlar |
| `writing.ts` | Task 1 (grafik ma'lumoti bilan) va Task 2 savollari |
| `speaking.ts` | shadowing kliplari, speaking mock'lar |
| `vocab.ts` | mavzuli lug'at (so'zlar, maqola, speaking savollari, esse) |
| `sat/rw-drills.ts`, `sat/math-drills.ts` | SAT ko'nikma mashqlari |
| `sat/rw-mock.ts`, `sat/math-mock.ts` | SAT modullari (mock shulardan yig'iladi: `sat/index.ts`) |
| `results.ts` | "Natijalarimiz" bo'limi |

### Natijalarimiz

`src/content/results.ts` faylida hozir **namuna** kartalar turibdi. Haqiqiy o'quvchilar natijalarini
shu ro'yxatga yozing (ism, imtihon, ball, bo'limlar, fikr, rasm), so'ng `RESULTS_ARE_SAMPLE = false` qiling —
saytdagi "Namuna" yozuvi yo'qoladi. Umumiy raqamlar (masalan "120+ o'quvchi 7.0+ oldi") uchun `resultStats` bor;
u yerga faqat haqiqiy raqam yozing.

Sertifikat rasmi qo'shish: faylni `public/results/` papkasiga qo'ying va natijaga
`certificate: "/results/fayl-nomi.jpg"` deb yozing. Kartada kichik ko'rinadi, bosilganda kattalashadi.
Rasmdagi shaxsiy ma'lumotlarni (pasport raqami, tug'ilgan sana, kandidat raqami) oldindan yoping.

### Fotolar

Saytdagi fotolar `public/images/` papkasida (manba: Unsplash, bepul litsenziya). O'z rasmlaringiz bilan
almashtirish uchun shu nomdagi faylni ustidan yozing: `group.jpg` (bosh slayd), `reading.jpg`, `math.jpg`,
`focus.jpg`, `library.jpg`, `writing.jpg`, `headphones.jpg`, `classroom.jpg`, `desk.jpg`, `laptop.jpg`.

### SAT savollari

Sxema: `src/content/sat/types.ts`. Matematik ifodalar LaTeX'da `$...$` ichida yoziladi
(TypeScript satrida teskari chiziq ikkilanadi: `"$\\frac{1}{2}$"`). Bo'sh joy — `______`, tagiga chizish — `[[matn]]`.

- **Video tushuntirish:** passage obyektiga `videoUrl: "https://youtu.be/..."` qo'shing.
- **Haqiqiy audio:** listening bo'limiga `audioUrl: "/audio/ls-1.mp3"` qo'shing (fayl `public/audio/` da). Bo'lmasa brauzer TTS o'qiydi.
- **Shadowing videosi:** klipga `videoUrl` qo'shing. Kirish videosi: `src/lib/brand.ts` → `shadowingIntroVideo`.
- **Brend nomi:** `src/lib/brand.ts`.

Muhim: `evidence` maydoni matndagi iqtibosning **aynan nusxasi** bo'lishi kerak — u matnda sariq bilan belgilanadi.

## Tuzilma

```
src/
  app/(main)/        navigatsiyali sahifalar (dashboard, hub'lar, writing, speaking, vocab, tutor)
  app/(test)/        to'liq ekranli test sahifalari (IELTS reading/listening, SAT practice/module/test)
  app/api/ai/        AI endpoint'lari (explain, define, tutor, writing/assess, writing/band8)
  components/runner/ IELTS test dvigateli (TestRunner, savollar, pleyer, exam qo'riqchisi)
  components/sat/    SAT test dvigateli (SatRunner), hub, dashboard, formulalar
  content/           kontent va sxema
  lib/               baholash, saqlash, TTS, AI klient, promptlar
```
