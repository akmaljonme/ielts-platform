# IDROK · IELTS platformasini topshirish

## Buyurtmachiga yuboriladigan xabar

Assalomu alaykum! IDROK platformasidagi 12 bandni tekshirish uchun quyidagi materiallarni yuborishingizni so‘raymiz.

- Daraja sinovi uchun 28 ta haqiqiy va 12 ta o‘ylab topilgan so‘z, uch xil qiyinlikdagi 3 ta matn va 3 ta audio, har biriga 4 tadan savol kerak.
- Beshta asosiy Reading turiga 5 tadan, jami 25 ta mashq so‘raymiz. Listening 1-bo‘limiga 8 ta, 2–4-bo‘limlarga 2 tadan, jami 14 ta mashq kerak.
- Reading va Listening uchun 40 savollik 2 tadan turli mock, 3 ta kirish videosi va 5 ta strategiya videosini yuboring.
- Har savol uchun dalil jumlasi yoki audiodagi vaqti, o‘zbekcha izoh va mavjud bo‘lsa tuzoqni belgilang.
- Reading uchun matnlar, raqamlangan savollar, savol turlari, rasmlar va javob kalitlari kerak. Saytda e’lon qilingan uchta matnning qaysi nashri yakuniy ekanini belgilang.
- Listening uchun to‘rtta bo‘limning savollari, har biriga mos MP3, umumiy imtihon audiosi, transkript, xarita va jadvallarni yuboring. Umumiy faylda bo‘limlar qachon boshlanishini ham ko‘rsating.
- Har ikki fan uchun qabul qilinadigan muqobil javoblar, so‘z chegaralari, vaqt, xom balldan IELTS bandiga o‘tish jadvali va kutilgan natijali bittadan namuna yuboring. 0–10 to‘g‘ri javob oralig‘ini ham kiriting.
- Video darslarga nom, bo‘lim, tartib, fayl yoki ochiladigan havola va bepul yoki Pro ekanini qo‘shing.
- Har bir Pro tarifining nomi, muddati, narxi, valyutasi, imtiyozlari va qaysi sanadan amal qilishini tasdiqlang.

Materiallarni topshiriq raqami bo‘yicha bittadan papkaga joylab, foydalanishga ruxsat berilgan nusxalarini ulashing. Parol yoki maxfiy kalit yubormang. Rahmat!

## Besh o‘quvchi uchun uch kunlik reja

Har bir qatorda alohida sinov hisobi ishlatiladi. T — 390 × 844 telefon, K — 1440 × 900 kompyuter. Har kuni 30–45 daqiqa, to‘liq imtihon uchun qo‘shimcha vaqt ajrating.

| O‘quvchi | 1-kun | 2-kun | 3-kun |
|---|---|---|---|
| A | T da ro‘yxatdan o‘tsin, chiqib qayta kirsin | K da parolni tiklasin va yangi parol bilan kirsin | T va K da bitta urinishning sanasi va ballini solishtirsin |
| B | K da Reading rejasidagi nomni yozib, Start ni bossin | T da har turdan savol ishlasin, bittasini bo‘sh qoldirsin | Bo‘sh savol zaiflikka kirmaganini va xatolar ikki qurilmada mosligini tekshirsin |
| C | T da Listening bo‘limlari, xarita va ovozni tekshirsin | K da to‘liq Listening imtihonini topshirsin | Kalit bilan savolma-savol solishtirsin, audio uzilgan joyni vaqt bilan qayd etsin |
| D | K da Reading imtihonida javob yozib, brauzerni yopsin | Shu brauzerda qayta ochsin, muddat tugagach bitta natija saqlanganini tekshirsin | T da yangi nazorat urinishini tugatib, xom ball va bandni solishtirsin |
| E | T da 4 xato qilsin, ishonchsiz tekshirishga urinsin va har xil sabab bilan saqlasin | Bir kunlik takrorlashni bajarsin, bittasini ataylab xato qilsin | K da ochiq va tuzatilganlarni sanasin, admin bilan Pro yoqilishi va yopilishini tekshirsin |

Admin nusxa muhitida sinov testi, video va narxni yaratadi, qayta ochib tahrirlaydi. E hisobida ko‘rinishini tekshiradi. Rol o‘zgartirilmaydi. 3 va 7 kunlik bosqichlar uch kalendar kunga sig‘maydi. Nusxa bazadagi sinov hisobida 0, +1, +3, +7 sanalarini alohida tekshiring. Jonli tasdiq uchun boshlang‘ich sanadan 3 va 7 kun o‘tib qayta kiring.

Har sinovga sana, hisob kodi, ekran, mashq ID, amal, kutilgan va olingan natija, shaxsiy ma’lumotsiz skrinshot va yakuniy bahoni yozing. Xatoni tuzatgach ayni sharoitda takrorlang.

## Joylashtirish

1. Sinov tarmog‘idan alohida Vercel Preview oching. Next.js, Node 24 va npm bilan tekshirildi. Avval nusxa Supabase manzili va ochiq kalitini aniq belgilang. Ular berilmasa, kod asosiy loyihaga ulanadi.
2. Loyiha ildizida quyidagilarni bajaring.

```sh
npm ci
npx next typegen
npx tsc --noEmit
npm run lint
npm run build
npm start -- -H 127.0.0.1 -p 3000
```

3. Supabase Auth ichidagi Site URL va ruxsat etilgan qaytish manzillariga to‘g‘ri domenni, jumladan /profile ni kiriting. Tasdiqlash va parol tiklash xatlari uchun supabase/email-templates shablonlarini tekshiring.
4. Avval alohida loyiha nusxasida 0024 gacha bo‘lgan sxemani tekshiring. 0025_learning_rules.sql ni nusxaga qo‘llang. profiles.telegram, premium_users.expires_at, user_state, learning_settings va 0023 RPC funksiyalari kerak. Oddiy hisob va admin bilan ruxsatlarni tekshiring. Test SQL fayllarini asosiy bazada ishga tushirmang. Nusxada mavjud grade versiyasini saqlang, so‘ng `supabase functions deploy grade --project-ref <nusxa-id>` buyrug‘ini haqiqiy nusxa ID bilan bajaring. O‘quvchi seansida kalitlar topilishi, xatolar va ballni tekshiring. Vercel joylashtirishi Edge Function kodini yangilamaydi.
5. 12 band tasdiqlangach va egasi “push” degach main ga qo‘shing. Asosiy muhit uchun grade ni tekshirilgan versiyadan alohida joylashtiring. Xato chiqsa avvalgi Vercel va grade versiyalariga qayting. Bazadan yozuv o‘chirmang.

| O‘zgaruvchi | Vazifasi |
|---|---|
| NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY | Muhitga mos loyiha manzili va brauzer uchun ochiq kalit |
| NEXT_PUBLIC_SITE_URL | Saytning HTTPS manzili |
| GEMINI_API_KEY yoki ANTHROPIC_API_KEY | Faqat serverdagi AI xizmatlari uchun |
| AI_MODEL, AI_DAILY_LIMIT | Ixtiyoriy model va kunlik limit |
| SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, SUPABASE_ANON_KEY | grade funksiyasining server muhiti. Brauzerga, Git tarixiga va logga yozilmaydi |

## Admin uchun

Hisob egasi /login orqali kiradi. Parol tiklash havolasini email orqali o‘zi oladi. /admin/ielts sahifasini ochadi.

- **Mening testlarim** bo‘limida Reading yoki Listening tanlang. Matn, audio, savol turi va kalitni kiriting. Qoralamani qayta oching, bitta savolni tahrirlang, so‘ng e’lon qilib o‘quvchi ko‘rinishida tekshiring.
- **Video darslar** bo‘limida dars nomi, bo‘lim, manba va kirish turini tanlang. Saqlab, qalam belgisi orqali nom va izohni yangilang va o‘quvchi hisobida ijro eting.
- **Pro tariflari** bo‘limida tasdiqlangan narx va muddatni kiriting. E’lon qiling va /pro da solishtiring.
- **O‘quvchilar** bo‘limida sinovchining /pro dagi raqamini qidiring. Hisobni tekshirib, tarifni bir marta tanlang. Takror bosish muddatni uzaytirishi mumkin. Sahifani yangilab darsni oching. “Pro’ni o‘chirish”dan so‘ng dars yana yopilganini tekshiring.


## PDF talablari uchun yangilash tartibi

1. Node 24 muhitida `node --test tests/*.mjs`, `npx tsc --noEmit`, `npm run lint`, `npm run build` bajaring. Brauzerda `/dashboard` sahifasini oching.
2. Ajratilgan bo‘sh PostgreSQL muhitida 0020_stub, 0020 migratsiya, 0021 migratsiya va 0020_learning_core_test ketma-ket bajariladi. Rolni `RESET ROLE` bilan qaytaring. 0023_recall_test ichidagi import uchun migratsiyalar papkasini ishchi papka qiling. So‘ng 0025_stub, 0025 migratsiya va 0025_rules_test bajariladi. Stub fayllar faqat bo‘sh lokal sinov uchun. Sinovdagi vaqtni `apply_recall` ning oxirgi sana parametri orqali suring.
3. Baza nusxasida avval migratsiya, keyin grade, keyin veb ilovani chiqaring. Oldingi grade yangi to‘rt bosqichni bilmaydi. Versiyalarni birgalikda sinang. Ortga qaytishda veb va grade ni avvalgi mos juftlikka qaytaring. Mavjud ma’lumotlar saqlanadi.
4. Admin → Sayt sozlamalarida o‘tish mezonlari, takrorlash va band chegaralarini kiriting. AI nazoratida 60 ni saqlang. Testlar bo‘limida daraja va bo‘limni belgilang. Listening 1-bo‘lim uchun 10 savol qo‘ying. Alohida Reading mashqi uchun bo‘lim tanlamang.
5. Video darslarda Reading mavzularidan Darajadan keyin, Birinchi mashq va Birinchi tahlilni tanlang. Ularni barcha o‘quvchilar uchun ochiq va e’lon qilingan qilib qo‘ying. Strategiyalar savol turiga bog‘lanadi.
6. Pro tariflari bo‘limida narxlarni admin belgilaydi. O‘quvchilar bo‘limida ID orqali muddatli tarifni ochish yoki yopish mumkin. Sinov uchun alohida hisob ishlating.
