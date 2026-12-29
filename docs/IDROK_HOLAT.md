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
