# IELTS platformasi — reja, arxitektura va biznes model

> Holat: **MVP prototip tayyor** (IELTS). SAT — keyingi bosqich.

## 1. Mahsulot g'oyasi

O'zbekistonlik o'quvchilar uchun IELTS'ga **tizimli** tayyorlaydigan platforma. Asosiy farqi:

1. **3 bosqichli metodika** — savol turlari → alohida passage/bo'lim → to'liq mock. Platforma keyingi qadamni tavsiya qiladi, lekin majburlamaydi.
2. **Har bir xatoga izoh** — matndagi dalil belgilanadi, AI ustoz o'zbek tilida paraphrase va tuzoqlarni tushuntiradi.
3. **Haqiqiy imtihon tajribasi** — qat'iy Exam rejimi.
4. **Bog'langan lug'at** — testda uchragan so'z bir bosishda saqlanadi va oraliqli takrorlash bilan o'rganiladi.

## 2. Funksiyalar (talablar hujjati bo'yicha)

| Modul | Talab | Holat |
|---|---|---|
| Reading | Savol turlari bo'yicha alohida mashq + strategiya | ✅ 5 tur |
| | Alohida passage'lar (1, 2, 3), AI izoh | ✅ 3 passage |
| | Video tushuntirish (hammasida emas) | ✅ `videoUrl` maydoni, videolar keyin yuklanadi |
| | Mock: Exam va Practice rejimi | ✅ 1 ta to'liq 40 savolli test |
| | Bosqichli tavsiya, istalgan bosqichdan boshlash | ✅ |
| Listening | Savol turlari → bo'limlar → mock (2 rejim) | ✅ 4 tur, 4 bo'lim, 1 mock |
| | Skript va har bir javobning joyi | ✅ |
| | Audio | ⚠️ Hozircha brauzer TTS; haqiqiy audio `audioUrl` orqali |
| Reading/Listening | So'z ma'nosini ko'rish va lug'atga saqlash | ✅ (matnni belgilash → "Lug'at") |
| Writing | Task 1 va Task 2, tur bo'yicha filtr | ✅ 7 + 10 savol |
| | AI: xatolar, feedback, taxminiy band | ✅ 4 mezon, xatolar essada belgilanadi |
| | Band 8 versiyasi (o'quvchi g'oyalari bilan) | ✅ |
| | Video darslar | ⏳ keyin |
| Speaking | Shadowing: American/British, skript, yozish, solishtirish | ✅ 6 klip (hozircha AI ovoz) |
| | Aktyor videolari | ⚠️ `videoUrl` tayyor, kontent kerak (7-bo'limga qarang) |
| | "Shadowing qanday qilinadi" videosi | ✅ joy tayyor (`brand.ts`) |
| | Speaking mock: yozib olish va saqlash | ✅ 3 mock, "Yozuvlarim" |
| Lug'at | Saqlangan so'zlar + takrorlash | ✅ |
| | Mavzular: so'z → maqola → speaking → esse | ✅ 6 mavzu × 14 so'z |
| AI Ustoz | Har qanday savolga javob beradigan chat | ✅ har sahifada |
| Dashboard | Maqsad band, imtihon sanasi, statistika, tavsiyalar | ✅ |

### Exam rejimi qoidalari
- Reading: 60 daqiqa, vaqt tugasa avtomatik topshiriladi. Listening: audio bir marta, to'xtatib bo'lmaydi, har bo'lim oldidan 30 soniya, oxirida 2 daqiqa tekshirish.
- To'liq ekran; boshqa oynaga o'tish sanaladi va natijada ko'rsatiladi.
- Nusxa olish/qo'yish, o'ng tugma, Ctrl+F bloklangan. Lug'at, AI va tekshirish o'chirilgan.
- Javoblar va izohlar faqat topshirgandan keyin.

## 3. UI/UX tamoyillari

- **Test ekrani kompyuterdagi IELTS'ga yaqin:** chapda matn, o'ngda savollar, pastda savollar navigatori, tepada taymer. O'quvchi imtihon kuni interfeysga ko'nikkan bo'ladi.
- **Har bir ko'nikmaning o'z rangi** (Reading — ko'k, Listening — binafsha, Writing — sariq, Speaking — yashil, Lug'at — pushti).
- **Matn uchun serif shrift** (o'qish qulay), interfeys uchun Inter.
- **Mobil:** pastki navigatsiya; test ekranida matn tepada, savollar pastda.
- **Bo'sh holatlar** har doim keyingi qadamni ko'rsatadi.

## 4. Texnik arxitektura

| Qatlam | Hozir (MVP) | Keyingi bosqich |
|---|---|---|
| Frontend | Next.js 16 (App Router), React 19, TypeScript, Tailwind 4 | o'zgarmaydi |
| AI | Anthropic Claude API (`@anthropic-ai/sdk`), server route'lar orqali | limitlar, kesh |
| Kontent | TypeScript fayllar (`src/content`) | Postgres + admin panel |
| Foydalanuvchi ma'lumoti | Brauzer: localStorage + IndexedDB (ovoz) | Postgres + fayl saqlash (S3/R2) |
| Auth | yo'q (demo) | Telefon/Google/Telegram orqali kirish |
| To'lov | yo'q | Payme / Click |
| Hosting | lokal | Vercel yoki VPS |

AI endpoint'lari (`src/app/api/ai/`): `explain` (savol izohi, oqim), `define` (so'z tarjimasi, JSON),
`writing/assess` (band + xatolar, JSON), `writing/band8` (oqim), `tutor` (chat, oqim).
API kaliti faqat serverda turadi.

## 5. Yo'l xaritasi

**1-bosqich — Prototip (bajarildi).** Barcha modullar, namuna kontent, AI integratsiyasi.

**2-bosqich — Ishga tushirishga tayyorlash**
1. Akkauntlar va ma'lumotlar bazasi (natijalar qurilmalar orasida saqlanadi).
2. Admin panel: test, passage, video, audio yuklash (kod yozmasdan).
3. Haqiqiy listening audiolari va video tushuntirishlar.
4. AI limitlari (bepul foydalanuvchiga kunlik limit) va xarajat nazorati.
5. To'lov (Payme/Click) va tariflar.
6. Kontentni ko'paytirish: kamida 5–10 mock, har savol turiga 5+ mashq.

**3-bosqich — O'sish**
- Speaking uchun AI baho (nutqni matnga o'girish + band).
- Shaxsiy o'quv reja, eslatmalar (Telegram bot).
- O'qituvchilar/o'quv markazlari uchun kabinet (guruh natijalari).
- **SAT moduli** (Digital SAT: adaptiv Math + Reading & Writing).

## 6. Biznes model (taklif — bozorda tekshirish kerak)

**Freemium obuna:**
- **Bepul:** savol turi mashqlari, 1 mock, lug'at, kuniga cheklangan AI izoh. Maqsad — foydalanuvchini jalb qilish.
- **Premium (oylik/3 oylik):** barcha mock'lar, cheksiz AI, writing tekshiruvi, videolar.
- **Qo'shimcha daromad:** o'quv markazlari uchun B2B litsenziya; jonli o'qituvchi tekshiruvi (writing/speaking) alohida to'lov bilan.

Narxni men aniq ayta olmayman — bu raqobatchilar narxi va auditoriyangizning to'lov qobiliyatiga bog'liq. Tavsiya: 20–30 o'quvchi bilan 2–3 narx variantini sinab ko'ring.

**AI xarajati (taxminiy hisob, Claude Opus 5.5: kirish $4, chiqish $20 / 1M token):**

| Amal | Taxminiy xarajat |
|---|---|
| Bitta esse tekshiruvi | ~$0.10–0.15 |
| Band 8 versiyasi | ~$0.03–0.05 |
| Bitta savol izohi | ~$0.02–0.04 |
| So'z tarjimasi | ~$0.005–0.01 |

Bular token hajmiga asoslangan taxmin, haqiqiy o'lchov emas. Faol o'quvchi oyiga 20 esse + 200 izoh so'rasa, bu taxminan $7–12. Shuning uchun:
bepul tarifda AI limiti shart; `AI_MODEL` orqali arzonroq modelga (masalan, lug'at uchun Haiku) o'tish xarajatni bir necha o'n baravar kamaytiradi — sifat/narx muvozanatini siz tanlaysiz.

**Asosiy ko'rsatkichlar:** ro'yxatdan o'tgan → faol (haftalik) → pullik konversiya, oylik ushlab qolish, bir foydalanuvchiga AI xarajati.

## 7. Muhim eslatmalar

- **Mualliflik huquqi — testlar.** Hozirgi barcha matn va savollar original yozilgan. Cambridge IELTS kitoblaridagi testlarni saytga qo'yish mumkin emas (mualliflik huquqi).
- **Mualliflik huquqi — aktyor videolari.** Film/intervyu parchalarini saytga yuklash huquqiy xavf tug'diradi. Xavfsizroq yo'l: rasmiy YouTube videosini embed qilish (klip `videoUrl`) yoki o'z spikerlaringiz bilan yozish.
- **AI bahosi rasmiy emas.** Writing band'i — taxmin; interfeysda shunday yozilgan. Ishga tushirishdan oldin 20–30 ta haqiqiy baholangan esse bilan solishtirib tekshirish kerak.
- **Band jadvali** rasmiy jadvallarga yaqin, lekin har bir test uchun biroz farq qilishi mumkin.
- **Ma'lumotlar hozir faqat brauzerda** — brauzer tozalansa yo'qoladi. Bu 2-bosqichda hal qilinadi.
