# IDROK: talablar holati (2026-12-28)

Holat "tayyor" deyilishi uchun saytda qabul testidan o'tishi kerak. Hozircha hech bir band qabul testidan o'tmagan.

## Shartnoma (12 band)
| # | Band | Holat | Qolgan ish |
|---|---|---|---|
|1|Ro'yxat, kirish, parol|Kod bor|Saytda sinash|
|2|Mashqlar mijoz materiali bilan|Qisman|Admin testlari Start ro'yxatida; materiallar va sinov kerak|
|3|Start aniq mashqni ochadi|Kod bor|Saytda sinash|
|4|Mock, taymer, ball|Kod bor|Brauzer yopilganda saqlanish va ballni sinash|
|5|Bo'sh javob zaiflik emas|Kod bor|Eski urinishlar statistikasi o'zgarmaydi; saytda sinash|
|6|Ishonch belgisi|Kod bor|Saytda sinash|
|7|Xato sababi saqlanadi|Kod bor|Saytda sinash|
|8|1-3-7 takrorlash|Kod bor|Saytda 1, 3, 7 kunlik sinov|
|9|Haftalik hisobot|Kod bor (sodda)|Saytda sinash; 7-o'quv kuni tekshiruvi va tarix yo'q|
|10|Barcha qurilmada bir xil|Qisman|localStorage asosiy manba bo'lmasin|
|11|Pro narx va boshqaruv|Kod bor (server mantig'i ko'rib chiqildi)|Admin panelda sinash, narxlarni kiritish|
|12|Admin test, video, narx|Qisman|Saytda sinash|

## Qo'llanma (shartnomadan tashqari qo'shimcha talablar)
Daraja testi, kunlik dars, darajalar, keyword jadvali, so'zlarni takrorlash, sozlamalar ekrani: yo'q.
Telegram username: profilda bor, admin panelda hali ko'rinmaydi.
4 bosqichli tahlil: 3 ta savol bor; to'g'ri javob tahlilgacha yashirilmaydi (grade funksiyasi darhol qaytaradi).

## Aniqlashtirish kerak
- Shartnomada xato sababi 4 ta, qo'llanmada 5 ta.
- Testni o'tkazib yuborgan o'quvchining Listening darajasi qanday aniqlanadi.
- 0-10 to'g'ri javob uchun band.
- 5 turning har birida 20 javob to'planmagan holat.
- Kunlik AI limiti.

## 2026-12-29: adminlarni birlashtirish va SAT'ni olib tashlash
- Super Admin bo'limlari /admin/ielts ga o'tdi; /admin/super, /admin/sat manzillari /admin/ielts ga, /sat/* bosh sahifaga yo'naltiriladi.
- Migration 0024: is_super() endi ielts_admin'ni ham taniydi. Rollar berilmadi va olinmadi. Lokal Postgres'da sinaldi va asosiy bazaga qo'llandi.
- SAT sahifalari, API va admin bo'limlari olib tashlandi. Bazadagi SAT ma'lumotlari o'chirilmadi.
- Qolgan SAT kodi: umumiy fayllardagi tiplar va shartli tarmoqlar (custom, grade, decompile, PdfImport, TestsAdmin, content/sat).
- Sinalmagan: brauzerda admin panel va yo'naltirishlar.
- Bajarilmagan: shartnomaning 4, 10, 12-bandlari.
- Ochiq masala: sa-sinov@sinov.invalid sinov hisobida super_admin roli bor.

## 2026-12-29 (davomi)
- Tuzatish: oldingi commit'da SAT komponentlari to'liq o'chmay qolgan edi (skript xatosi). Endi o'chirildi.
- 4-band: test qoralamasi brauzer yopilsa ham saqlanadi (7 kun, shu qurilmada). Vaqt tugagan bo'lsa, qayta ochilganda topshiriladi. Listening imtihonida javoblar tiklanib, 2 daqiqa tekshirish beriladi.
  Cheklov: sahifa qayta ochilmaguncha topshirilmaydi; boshqa qurilmada davom ettirib bo'lmaydi.
- 10-band: sahifaga qaytilganda ma'lumot bulutdan qayta olinadi.
- 12-band: ielts_admin test, video va narx qo'shishi/o'zgartirishi bazada sinaldi (bekor qilingan tranzaksiya). Admin paneli brauzerda sinalmagan.
- Brauzerda sinalmagan: 4 va 10-bandlar.

## 2026-12-29: SAT kodini to'liq olib tashlash (branch `idrok/sat-olib-tashlash`)
- Olib tashlandi: SAT kontenti, tiplar, admin import va tahrirlagich tarmoqlari, AI yo'nalishlari, SAT rollari interfeysdan, email shablonlari va README'dagi yozuvlar.
- Qoldirildi (ataylab): bazadagi ma'lumotlar va migratsiyalar; eski `/sat` havolalarini yo'naltirish; eski SAT urinishlari va natijalarini yashiradigan filtrlar.
- Tekshirilmagan: build, lint, to'liq TypeScript (paketlar o'rnatilmagan), brauzer. Faqat paketlarsiz `tsc` bilan oldin/keyin solishtirildi.
- Qo'lda qilinadi: `grade` Edge Function'ni deploy qilish; email shablonlarini Supabase'ga qayta qo'yish.
