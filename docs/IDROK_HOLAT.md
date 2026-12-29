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
