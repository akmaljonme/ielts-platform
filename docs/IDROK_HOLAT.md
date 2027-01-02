# IDROK · IELTS Website Developer Guide · 2026-12-30

**Yakuniy qabul ochiq.** Tarmoq `feature/idrok-guide`, asos `6e30d15`. Quyida PDFning 13-betidagi tartib ishlatildi. Oldingi shartnoma bo‘yicha jadval pastda tarix sifatida saqlandi. [Topshirish va 5 o‘quvchi rejasi](IDROK_TOPSHIRISH.md).

Chromium 390 × 900 va 1440 × 900. Mahalliy production build, sun’iy kirish seansi va Supabase javoblari. O‘TDI mahalliy tekshiruv doirasida. To‘liq zanjiri tekshirilmagan band SINALMADI deb belgilandi. Jonli bazaga, rollarga, narxlarga va tasdiqlash sozlamalariga bu bosqichda tegilmadi.

| № | Band | Natija | Dalil |
|---|---|---|---|
|1|Hisob|SINALMADI|Telegram maydoni chiqdi. Haqiqiy pochta, parolni tiklash va qayta kirish tekshirilmadi.|
|2|Darajani aniqlash|O‘TDI|40 so‘z, 2 matn va 2 audio yo‘li, kuchli Reading 3 va zaif Listening 1. Band bilan 7 va 4 kiritilganda 3 va 1 chiqdi. Matn tanlanganda ikkala daraja 1 bo‘ldi. Namuna materiallari ishlatildi.|
|3|Kunlik reja|O‘TDI|30, 60, 120 daqiqa tanlovlari 1, 2, 4 mashq berdi. 60 daqiqada birinchi havola /reading/passages/rp-1 ni ochdi. Mashqni yangilaganda tanlov va ishonch tiklandi.|
|4|Ishonch|O‘TDI|rd-tfng da javob berilgach tugma bloklandi. Ishonchdan so‘ng ochildi. Server testida belgisiz javob HTTP 400.|
|5|Daftar|O‘TDI|Ikkala o‘lchamda food → vegetables va garden → bog‘ saqlandi. Mobil qatlam xatosi tuzatilib qayta sinaldi. Mockda daftar ko‘rinmadi.|
|6|Tahlil|O‘TDI|Brauzerda fikr, tuzoq va qoida yozilib natija ochildi. Grade kodi alohida sinovda ishonchli xatoni oldinga qo‘ydi. Tahlildan oldin faqat pending va score, keyin dalil va skript qaytdi.|
|7|Takrorlash|SINALMADI|Lokal Postgresda muddat, 10 ta cheklov, ishonchsizlik, xatodan keyin qayta tahlil va bir xil tur hamda sababli muqobil savol sinovlari o‘tdi. Yangi oqim jonli o‘quvchida tekshirilmadi.|
|8|Daraja oshishi|O‘TDI|Ikki ekranda uchta 9/10 mashq tarixidan keyin 17/40 da 1-daraja saqlandi, 18/40 da 2-daraja bo‘ldi. Turli mocklar va 7 kunlik kutish avtomatik testdan o‘tdi.|
|9|Haftalik hisobot|SINALMADI|6 kunlik sun’iy tarixda Reading va Listening ochildi. Sinov natijalari bilan kun yakunlandi, 1-hafta hisoboti chiqdi. Haqiqiy xatolar bilan solishtirish qoldi.|
|10|Mock|O‘TDI|Vaqti o‘tgan qoralama ochildi. 3600 va 1800 soniya, 40 tadan savol avtomatik yuborildi. 5 bo‘sh javob bilan 35/40 va 8.0, zaiflik statistikasida 35 ta. Hammasi bo‘sh bo‘lganda tur statistikasi bo‘sh. Audio ijrosining to‘liq 30 daqiqasi kuzatilmadi.|
|11|Qurilmalar|SINALMADI|Ikkita ekran bir xil jonli hisob bilan tekshirilmadi. Tugallanmagan test qoralamasi shu brauzerda saqlanadi.|
|12|Admin|SINALMADI|Admin formasida 18 → 19 so‘rovi ikkala ekranda tekshirildi. Mahalliy 0025 testida o‘quvchiga yozish va boshqa profilni o‘qish yopiq, adminga ochiq. Haqiqiy test qo‘shish, narx va Pro bilan to‘liq qabul qoldi.|

## Texnik holat

- Build, TypeScript, lint va Node 24 dagi oltita test o‘tdi. CSS optimizatori mavjud `::highlight(user-hl)` bo‘yicha ogohlantirdi.
- PGlite da 0020, 0021, 0023, 0025 va tegishli SQL sinovlari o‘tdi. Bu soddalashtirilgan bo‘sh sxema. Jonli loyiha nusxasida 0025 va grade funksiyasini birga tekshirish kerak.
- AI kunlik standart 60. 0–10 uchun avvalgi shkala saqlandi. PDFdagi 11–40 chegaralari admin sozlamalariga qo‘shildi.
- Mijozning yakuniy materiallari kutilmoqda. O‘rnatilgan katalogda Reading va Listening uchun bittadan mock bor. 3-darajaga o‘tish uchun yana bittadan turli mock kerak. Haftalik savollar mavjud standart mashqlardan olinadi. Mos tur topilmasa namuna ishlatiladi.
- Beshta haqiqiy o‘quvchining uch kunlik sinovi o‘tkazilmadi. Main, Vercel va jonli Supabase yangilanmadi.

---

# IDROK · IELTS qabul sinovi · 2026-12-29

**Imzolashga tayyor emas.** 7 band o‘tdi, 1 band o‘tmadi, 4 band to‘liq sinalmadi.

Asos — main 50bb87f. 8fc5eae dan keyingi c391fd6, f88738f va 50bb87f ko‘rib chiqildi. Tarmoq — qa/idrok-ielts. [Sinov rejasi, mijozga xabar va topshirish qo‘llanmasi](IDROK_TOPSHIRISH.md).

## Dalillar

Chromium 390 × 844 va 1440 × 900. Dastlab lokal javoblar ishlatildi. Keyin yangi QA hisobining ikki mustaqil seansi orqali mahalliy Next.js va jonli Supabase tekshirildi. Admin interfeysi sun’iy API javoblari bilan sinovdan o‘tdi. Jonli admin seansi tasdiqlanmadi. SINALMADI to‘liq zanjir tekshirilmaganini anglatadi.

| № | Band | Holat | Dalil va qolgan sinov |
|---|---|---|---|
| 1 | Hisob ochish, kirish, tiklash | SINALMADI | Ikkala ekranda formalar ochildi. Supabase signup va qayta kirish HTTP 200. QA hisobi uchun email tasdig‘i vaqtincha o‘chirildi va qayta yoqildi. Alohida pochta qutisida tiklash havolasi tekshirilmagan. |
| 2 | Mijoz materiali | SINALMADI | 3 Reading va 4 Listening nusxasi ikki ekranda 14 marta ochildi. Y/N/NG, qisqa javob, moslashtirish, variant, xulosa, shakl va qayd to‘ldirish turlari bor. To‘rt alohida audioning manzili bo‘sh, ikki mockda umumiy audio manzili bor. Ovoz va asl nusxaga moslik tekshirilmadi. |
| 3 | Start | O'TDI | Ikkala ekranda Listening Part 1 va The Green Revolution in China uchun karta, ochilgan /custom?id va sarlavha mos. Ichki ld-form va rd-tfng havolalari ham mos. |
| 4 | Mock | SINALMADI | Telefon o‘lchamida rm-1 ni bir javob bilan yopdim. Chromium qayta ishga tushganda saqlangan brauzer holatidan javob tiklandi. Qoralama vaqtini 3601 soniya orqaga surdim. Server bitta 1/40, 3600 soniya yozuvini saqladi. Ekranda band 1. Kompyuterda taymer sinovi lokal. Listening va mijozning ball jadvali qolgan. |
| 5 | Bo‘sh javob | O'TDI | Jonli rd-tfng urinishida 7 savol, 4 javob, 2 to‘g‘ri. Ikkala seansda tfng.total=4, correct=2. Uchta bo‘sh javob uchun xato yozuvi yo‘q. |
| 6 | Ishonch belgisi | O'TDI | Mashqning bo‘sh holatida tekshirish yopildi. Javob tanlanganda belgisiz tekshirish va yakuniy tasdiq bloklandi. “Komil emas” tanlangach ochildi. Ikkala o‘lchamda qayta sinaldi. |
| 7 | Sabablar | O'TDI | Telefon seansida 2 xato va 2 ishonchsiz to‘g‘ri javob. Kompyuterda 4 sabab saqlandi. save_mistake_review to‘rt marta HTTP 200. Bazada vocabulary, time, misread va trap qayta o‘qildi. |
| 8 | 1, 3, 7 kun | O'TDI | Faqat QA hisobidagi rd-tfng-q2 ning due_on sanasi bugunga surildi. 390 → 1440 → 390 da to‘g‘ri va ishonchli javoblar HTTP 200 berdi. Oraliqlar 1, 2, 4 kun, jami 1, 3, 7. Yakunda fixed, due_on bo‘sh. Alohida SQL sinovida ham sanalar mos. |
| 9 | Haftalik hisobot | O'TDI | /progress ikkalasida 1 tuzatilgan, 3 ochiq. Bazada ham 1 fixed, 3 open. |
| 10 | Qurilmalararo natija | O'TDI | Ikki mustaqil Chromium seansida bir xil ID va ball qaytdi. 9f0b93b4… 2/7, 4444ce12… 1/40, band 1. Jismoniy qurilmalar ishlatilmadi. |
| 11 | Pro | O'TMADI | Uch tarifda ham narx --. Admin kiritadi. Ikkala o‘lchamda nusxadagi tarifni qo‘shish, narxni tahrirlash, /pro da ko‘rsatish va sinov Pro holatini yoqish/o‘chirish o‘tdi. Jonli obuna o‘zgarmadi. |
| 12 | Admin | SINALMADI | ielts_admin avvaldan mavjud. Ikkala ekranda lokal sinov ma’lumotlari bilan kalitli testdan nusxa yaratish va nomini o‘zgartirish, havolali video qo‘shish va nomi hamda izohini tahrirlash, tarifni qo‘shish va narxni o‘zgartirish o‘tdi. Haqiqiy admin yozish huquqi va videoni ijro etish tekshirilmagan. |

## Texnik holat

- npm ci, npm run build, tsc --noEmit va npm run lint muvaffaqiyatli. Dastlabki PageProps va LayoutProps xatolari Next tiplari hosil bo‘lgach yo‘qoldi. Ikki lint ogohlantirishi tuzatildi. CSS optimizatori ::highlight uchun ogohlantirish berdi.
- Mahalliy PGlite bazasida 0020_stub, 0020 va 0021, 0020_learning_core_test, rolni tiklash, 0023_recall_test ichidagi 0023 migratsiyasi va ielts_acceptance.sql tekshirildi. Yangi migratsiya kiritilmadi.
- Eski yo‘llar, ikonalar, alohida skrinshotlar, ortiqcha ball tipi va shartlar olib tashlandi. Testlar, natijalar, rollar hamda grade uchun IELTS filtrlari qo‘yildi. Avvalgi migratsiyalar va 0024 ruxsat chegarasi testi tarixiy sxemani saqlaydi.
- Asosiy bazaga yangi QA hisobi va uning sinov yozuvlari qo‘shildi. Mavjud hisoblar, rollar, tariflar va eski imtihon ma’lumotlari o‘zgarmadi. grade funksiyasi joylashtirilmadi. Imtihon qoralamasi faqat shu brauzerda 7 kun saqlanadi. Yopiq paytda yuborilmaydi. Listening qayta ochilganda audio davom etmaydi, tekshirish bosqichiga o‘tadi.

## 2027-01-02 · Uchrashuv rejasi bo‘yicha mahalliy sinov

Birinchi kun yo‘li dashboardda ochiladi. 16 so‘z, har bir ko‘nikmaga o‘rtacha va moslashtirilgan ikkinchi to‘plamdan uchtadan savol beriladi. Oldingi audio va matnlar qayta ishlatildi. Baholash taxminiy. Boshlang‘ich haftada uchta mashqdan so‘ng 85% va undan yuqori yoki 40% dan past natijada bir martalik tuzatish qo‘llanadi.

Birinchi darajada Reading uchun bir xil turdagi 7 savol, Listening uchun 1-bo‘lim va 10 savol kerak. Testlar boshqaruvida nashrdagi mijoz materiallari soni ko‘rinadi. Mos mashq qolmasa, tizim qisqaroq navbat yoki tanqislik xabarini ko‘rsatadi. Aralash matn avtomatik bo‘linmaydi. Mavjud darslar matn ko‘rinishida. Mashq taymeri yo‘naltiruvchi, mock taymeri alohida. Bir kunlik vaqt sozlamasi ertadan kuchga kiradi.

Mahalliy tekshiruvlar — build, TypeScript, lint, 11 JavaScript va 2 Python testi. Chromium 390 va 1366 piksel, taqlid qilingan hisob va server. Birinchi kun natija ekranigacha, taqvim, darsga kirish, tun rejimi, vaqtni almashtirganda mashq saqlanishi, daftar va lug‘at qatlami tekshirildi. Haqiqiy baholash, 5 o‘quvchilik sinov, bir haftalik to‘liq sikl va jonli Telegram tekshirilmadi.

Sarvardan — 60–90 soniyalik intro-level videosi, 5 turdan 3 tadan qisqa matn, 15 ta audio va savollar, 5 dars matnini tasdiqlash, keyinchalik oyiga 9 ta mock. Listening mavzularini va osonlik tartibini nashrdan oldin ko‘rib chiqing. Telegram uchun bot/README.md ga qarang. Mavjud bot obunachilari import qilinmadi. Ishchi jarayon ishga tushirilmadi. Jonli baza va rollar o‘zgarmadi.
