# IELTS va SAT platformasi — reja, arxitektura va biznes model

> Holat: **MVP prototip tayyor** — IELTS va Digital SAT.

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
| Dashboard | Ball halqasi, maqsad, imtihon sanasi, faollik xaritasi, kunlik reja, zaif joylar | ✅ |
| Natijalar | O'sish grafigi, savol turlari bo'yicha aniqlik, barcha urinishlar tarixi | ✅ |
| Yutuqlar | 10 ta nishon (ketma-ket kunlar, birinchi mock, Band 7.0+, SAT 1400+ ...) | ✅ |
| Profil | Ism, IELTS va SAT maqsadlari, imtihon sanalari, ma'lumotni tozalash | ✅ (brauzerda saqlanadi) |

### SAT moduli

| Qism | Holat |
|---|---|
| Reading & Writing: 8 ko'nikma × 5 savol, strategiya bilan | ✅ |
| Math: 8 ko'nikma × 5 savol (LaTeX formulalar) | ✅ |
| Modullar: R&W 2 × 27 savol (32 daqiqa), Math 2 × 22 savol (35 daqiqa) | ✅ |
| To'liq mock: 4 modul, 10 daqiqa tanaffus, taxminiy 400–1600 ball | ✅ 1 ta |
| Test ekrani: bitta savol bir ekranda, belgilash, variantni chizib tashlash, savollar paneli | ✅ |
| Math: formulalar varag'i, Desmos kalkulyator (iframe) | ✅ / ⚠️ Desmos shu muhitda tekshirilmagan |
| Izoh + AI ustoz, yo'nalishlar bo'yicha tahlil | ✅ |
| Adaptiv ikkinchi modul (haqiqiy SAT'dagi kabi) | ⏳ keyin — har bo'limga 3 ta modul kerak |
| Grafik va chizmali savollar | ⏳ keyin |

### Natijalarimiz

Landing'da "Natijalarimiz" bo'limi bor; har bir natijaga sertifikat rasmi biriktirish mumkin (bosilganda kattalashadi). Ma'lumot `src/content/results.ts` da; hozir namuna kartalar turibdi va saytda "Namuna" deb belgilangan.

### Exam rejimi qoidalari
- Reading: 60 daqiqa, vaqt tugasa avtomatik topshiriladi. Listening: audio bir marta, to'xtatib bo'lmaydi, har bo'lim oldidan 30 soniya, oxirida 2 daqiqa tekshirish.
- To'liq ekran; boshqa oynaga o'tish sanaladi va natijada ko'rsatiladi.
- Nusxa olish/qo'yish, o'ng tugma, Ctrl+F bloklangan. Lug'at, AI va tekshirish o'chirilgan.
- Javoblar va izohlar faqat topshirgandan keyin.

## 3. UI/UX va dizayn tizimi

**Palitra:** qizil `#FE5E41` · ko'k `#1098F7` · sariq `#F2BB05` · `#EBEBEB` (yorug' matn) · `#253031` (to'q asos). To'g'ri javob uchun yagona qo'shimcha rang — yashil.

**Uslub — to'q liquid glass:** to'q fon ustida palitraning uch rangi yorqin nur dog'lari ko'rinishida; ustida shaffof shisha panellar (kuchli blur, yuqori chetda yorug'lik aksi, nozik oq hoshiya, mayin don). Uzoq matn o'qiladigan panellar qalinroq "tutunli" shishadan.

**Test ekranlari och mavzuda** (`.theme-light`): haqiqiy IELTS va SAT oq fonda o'tadi, uzoq matn o'qish ham shunda qulay. Qolgan sayt to'q.

**Harakat:** fon nurlari sekin suzadi, kartalarda kursor ortidan yuradigan yorug'lik, sahifa ochilishida ketma-ket paydo bo'lish, aylantirganda bo'limlar ochilishi. `prefers-reduced-motion` hisobga olingan.

**Tuzilma:** ichki sahifalarda chap yon panel (logo, IELTS/SAT almashtirgich, menyu, AI Ustoz); mobil qurilmada yuqorida almashtirgich, pastda suzuvchi menyu. Bosh sahifa: tepada avtomatik almashadigan slayder (Platforma, IELTS, SAT, AI Ustoz), "bento" bloklar, metodika — ko'tarilib boruvchi zinapoya, natijalar — yuqoriga va pastga yuradigan "lift" ustunlari.

**Shriftlar:** interfeys va sarlavhalar — Geist, raqam va taymerlar — Geist Mono, passage matni — Source Serif 4.

**Texnik eslatma:** to'q mavzu rang shkalalarini teskari qilish orqali qurilgan (`ink-900` = eng yorug', `white` = to'q asos). Tushuntirish `src/app/globals.css` boshida.

**Tamoyillar:**
- IELTS test ekrani kompyuterdagi IELTS'ga, SAT test ekrani Bluebook'ga yaqin. Matn panellari deyarli shaffof emas — o'qish qulay bo'lishi uchun.
- Rang ma'no bildiradi: yashil — to'g'ri, qizil — xato, sariq — matndagi dalil.
- Mobil: pastda suzuvchi navigatsiya; test ekranida matn tepada, savollar pastda.
- Bo'sh holatlar har doim keyingi qadamni ko'rsatadi.

Barcha tokenlar `src/app/globals.css` da.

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
- SAT: adaptiv ikkinchi modul, grafik/chizmali savollar, ko'proq mock.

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

- **Mualliflik huquqi — testlar.** Hozirgi barcha matn va savollar original yozilgan. Cambridge IELTS kitoblari yoki College Board/Bluebook testlarini saytga qo'yish mumkin emas.
- **SAT bali taxminiy.** Rasmiy shkala har bir test uchun alohida va adaptiv; bu yerda chiziqli taxmin ishlatilgan.
- **Natijalar bo'limi.** Faqat haqiqiy o'quvchilar natijalarini (ularning roziligi bilan) joylang. Sertifikat rasmlarida shaxsiy ma'lumotlarni yoping.
- **Fotolar** Unsplash'dan olingan stok rasmlar — ulardagi odamlar o'quv markazingizga aloqador emas. Imkon bo'lsa o'z o'quvchilaringiz va darslaringiz rasmlari bilan almashtiring.
- **Mualliflik huquqi — aktyor videolari.** Film/intervyu parchalarini saytga yuklash huquqiy xavf tug'diradi. Xavfsizroq yo'l: rasmiy YouTube videosini embed qilish (klip `videoUrl`) yoki o'z spikerlaringiz bilan yozish.
- **AI bahosi rasmiy emas.** Writing band'i — taxmin; interfeysda shunday yozilgan. Ishga tushirishdan oldin 20–30 ta haqiqiy baholangan esse bilan solishtirib tekshirish kerak.
- **Band jadvali** rasmiy jadvallarga yaqin, lekin har bir test uchun biroz farq qilishi mumkin.
- **Ma'lumotlar hozir faqat brauzerda** — brauzer tozalansa yo'qoladi. Bu 2-bosqichda hal qilinadi.
