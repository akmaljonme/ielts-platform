# IDROK · IELTS qabul sinovi · 2026-12-29

**Imzolashga tayyor emas.** 12 banddan 3 tasi lokal brauzer sinovidan o‘tdi, 1 tasi o‘tmadi, 8 tasi to‘liq sinalmadi. Jonli qabul alohida talab qilinadi.

Asos — main 50bb87f. 8fc5eae dan keyingi c391fd6, f88738f va 50bb87f ko‘rib chiqildi. Tarmoq — qa/idrok-ielts. [Sinov rejasi, mijozga xabar va topshirish qo‘llanmasi](IDROK_TOPSHIRISH.md).

## Dalillar

Chromium 390 × 844 va 1440 × 900. Mahalliy Next.js yig‘ilmasida tarmoq javoblari ajratildi. Haqiqiy seans o‘rnida sun’iy o‘quvchi ma’lumoti, testlar va tariflar uchun Supabase’dagi e’lon qilingan yozuvlarning nusxalari ishlatildi. Baholash javobi va hisobot satrlari sun’iy. O‘TDI faqat jadvalda ko‘rsatilgan tekshiruvga tegishli. SINALMADI to‘liq zanjir tekshirilmaganini anglatadi.

| № | Band | Holat | Dalil va qolgan sinov |
|---|---|---|---|
| 1 | Hisob ochish, kirish, tiklash | SINALMADI | Ikkala ekranda uchala forma ochildi. Yangi jonli hisob, email va tiklash havolasi bilan yakunlanmadi. |
| 2 | Mijoz materiali | SINALMADI | 3 Reading va 4 Listening nusxasi ikki ekranda 14 marta ochildi. Y/N/NG, qisqa javob, moslashtirish, variant, xulosa, shakl va qayd to‘ldirish turlari bor. To‘rt alohida audioning manzili bo‘sh, ikki mockda umumiy audio manzili bor. Ovoz va asl nusxaga moslik tekshirilmadi. |
| 3 | Start | O'TDI | Ikkala ekranda Listening Part 1 va The Green Revolution in China uchun karta, ochilgan /custom?id va sarlavha mos. Ichki ld-form va rd-tfng havolalari ham mos. |
| 4 | Mock | SINALMADI | Ikkala ekranda rm-1, 40 savol, 60 daqiqa. Varaq yopilib qayta ochilganda taymer tiklandi. Lokal qoralamaning boshlanish vaqtini 3601 soniya orqaga surishda 40 savol yuborildi va “Vaqt tugadi” chiqdi. To‘liq brauzer qayta ishga tushishi, haqiqiy kalit va Listening tekshirilmagan. |
| 5 | Bo‘sh javob | O'TDI | 7 savoldan 1 javob, 6 bo‘sh. Har ikki ekranda byType.tfng.total=1. Lokal SQL sinovida bo‘sh javob xato yozuvini yaratmadi. |
| 6 | Ishonch belgisi | O'TDI | Mashqning bo‘sh holatida tekshirish yopildi. Javob tanlanganda belgisiz tekshirish va yakuniy tasdiq bloklandi. “Komil emas” tanlangach ochildi. Ikkala o‘lchamda qayta sinaldi. |
| 7 | Xato sababini saqlash | SINALMADI | Lokal PostgreSQL nusxasida vocabulary, time, misread, trap saqlandi va qayta o‘qildi. Jonli brauzerda saqlash qolgan. |
| 8 | 1, 3, 7 kun | SINALMADI | Lokal sinov foydalanuvchisida to‘rt sabab uchun +1 → +3 → +7 → fixed tasdiqlandi. Asosiy bazada jadval [1,3,7]. Jonli o‘quvchi ekranida takrorlash sinalmagan. |
| 9 | Haftalik hisobot | SINALMADI | /progress sahifasida ikkala ekranda sun’iy ikki satrdan 1 tuzatilgan va 1 ochiq ko‘rindi. Haqiqiy haftalik tarix bilan solishtirish kerak. |
| 10 | Qurilmalararo natija | SINALMADI | Ikki o‘lcham bitta hisobning ikki mustaqil jonli seansi o‘rnini bosa olmaydi. Bir xil urinish ID, ball, vaqt va xatolarni tekshirish kerak. |
| 11 | Pro narxi va boshqaruv | O'TMADI | Uchala e’lon qilingan tarifda price qiymati “--”. Ikkala ekranda /pro uch marta “Narx tez orada” ko‘rsatdi. Tasdiqlangan narxlarni kiritish va Pro yoqish/o‘chirishni sinash kerak. |
| 12 | Admin kontent boshqaruvi | SINALMADI | Hisob tasdiqlangan va ielts_admin mavjud. Admin seansida test, video va tarif yaratish, qayta ochish, tahrirlash sinalmagan. |

## Texnik holat

- npm ci, npm run build, tsc --noEmit va npm run lint muvaffaqiyatli. Dastlabki PageProps va LayoutProps xatolari Next tiplari hosil bo‘lgach yo‘qoldi. Ikki lint ogohlantirishi tuzatildi. CSS optimizatori ::highlight uchun ogohlantirish berdi.
- Mahalliy PGlite bazasida 0020_stub, 0020 va 0021, 0020_learning_core_test, rolni tiklash, 0023_recall_test ichidagi 0023 migratsiyasi va ielts_acceptance.sql tekshirildi. Yangi migratsiya kiritilmadi.
- Eski yo‘llar, ikonalar, alohida skrinshotlar, ortiqcha ball tipi va shartlar olib tashlandi. Testlar, natijalar, rollar hamda grade uchun IELTS filtrlari qo‘yildi. Avvalgi migratsiyalar va 0024 ruxsat chegarasi testi tarixiy sxemani saqlaydi.
- Asosiy bazadagi yozuvlar va rollar o‘zgarmadi. grade funksiyasi joylashtirilmadi. Imtihon qoralamasi faqat shu brauzerda 7 kun saqlanadi. Yopiq paytda yuborilmaydi. Listening qayta ochilganda audio davom etmaydi, tekshirish bosqichiga o‘tadi.
