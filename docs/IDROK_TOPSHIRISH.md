# IDROK · IELTS platformasini topshirish

## Buyurtmachiga yuboriladigan xabar

Assalomu alaykum! IDROK platformasidagi 12 bandni tekshirish uchun quyidagi materiallarni yuborishingizni so‘raymiz.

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
4. Bu tarmoqda yangi migratsiya yo‘q. Test SQL fayllarini asosiy bazada ishga tushirmang. Nusxada mavjud grade versiyasini saqlang, so‘ng `supabase functions deploy grade --project-ref <nusxa-id>` buyrug‘ini haqiqiy nusxa ID bilan bajaring. O‘quvchi seansida kalitlar topilishi, xatolar va ballni tekshiring. Vercel joylashtirishi Edge Function kodini yangilamaydi.
5. 12 band tasdiqlangach va egasi “push” degach main ga qo‘shing. Asosiy muhit uchun grade ni tekshirilgan versiyadan alohida joylashtiring. Xato chiqsa avvalgi Vercel va grade versiyalariga qayting. Bazadan yozuv o‘chirmang.

| O‘zgaruvchi | Vazifasi |
|---|---|
| NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY | Muhitga mos loyiha manzili va brauzer uchun ochiq kalit |
| NEXT_PUBLIC_SITE_URL | Saytning HTTPS manzili |
| GEMINI_API_KEY yoki ANTHROPIC_API_KEY | Faqat serverdagi AI xizmatlari uchun |
| AI_MODEL, AI_DAILY_LIMIT | Ixtiyoriy model va kunlik limit |
| SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY | grade funksiyasining server muhiti. Brauzerga, Git tarixiga va logga yozilmaydi |

## Admin uchun

Hisob egasi /login orqali kiradi. Parol tiklash havolasini email orqali o‘zi oladi. /admin/ielts sahifasini ochadi.

- **Mening testlarim** bo‘limida Reading yoki Listening tanlang. Matn, audio, savol turi va kalitni kiriting. Qoralamani qayta oching, bitta savolni tahrirlang, so‘ng e’lon qilib o‘quvchi ko‘rinishida tekshiring.
- **Video darslar** bo‘limida dars nomi, bo‘lim, manba va kirish turini tanlang. Saqlab, qalam belgisi orqali nom va izohni yangilang va o‘quvchi hisobida ijro eting.
- **Pro tariflari** bo‘limida tasdiqlangan narx va muddatni kiriting. E’lon qiling va /pro da solishtiring.
- **O‘quvchilar** bo‘limida sinovchining /pro dagi raqamini qidiring. Hisobni tekshirib, tarifni bir marta tanlang. Takror bosish muddatni uzaytirishi mumkin. Sahifani yangilab darsni oching. “Pro’ni o‘chirish”dan so‘ng dars yana yopilganini tekshiring.
