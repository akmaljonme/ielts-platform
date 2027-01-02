# IDROK eslatmalari

Bot faqat shaxsiy suhbatda foydalanuvchi obuna bo‘lgandan so‘ng xabar yuboradi. Barcha vaqtlar Toshkent bo‘yicha. Bot IELTS natijalari, sayt paroli yoki Telegram profilini so‘ramaydi.

1. BotFather orqali alohida bot yarating. Saytning build muhitiga NEXT_PUBLIC_TELEGRAM_BOT_USERNAME qiymatini @ belgisiz kiriting.
2. Doimiy diskka ega Python 3.10+ serverida TELEGRAM_BOT_TOKEN qiymatini maxfiy muhit o‘zgaruvchisi sifatida saqlang. BOT_DB uchun faqat xizmatga yozish ruxsati berilgan SQLite fayli yo‘lini tanlang. Tokenni saytga, Git yoki logga joylamang.
3. Vebhuk ulanmagan bot uchun bitta doimiy jarayonni ishga tushiring. Buyruq `python3 bot/reminder.py`. Jarayon qayta ishga tushganda ayni disk ulanishi kerak. Vercel so‘rov funksiyasi bu jarayonni doimiy ishlatmaydi.
4. Dashboarddan eslatma vaqtini tanlang, Telegram tugmasiga bosing va Start bilan tasdiqlang. /time 18:30 vaqtni yangilaydi. /stop eslatmalarni to‘xtatadi. Faol bo‘lmagan yozuv SQLite ichida saqlanadi. Server belgilangan vaqtdan 10 daqiqadan ortiq uzilgan bo‘lsa, o‘sha kunning eslatmasi yuborilmaydi.

Lokal test uchun `python3 -m unittest discover bot`. Sinov haqiqiy Telegram xabarini yubormaydi.

## Sayt bilan bog‘lash

Mavjud botni saqlang. Uni almashtirishdan avval SQLite nusxasini oling. Eski bot boshqa bazada bo‘lsa, import alohida kelishiladi. Avvalgi obunachilarga bir martalik ulash taklifi ketishi mumkin. Roziliksiz mavjud ro‘yxatni ko‘chirmang.

Ishga tushirishdan oldin server va saytning server muhitiga bir xil tasodifiy REMINDER_WORKER_SECRET qiymatini kiriting (kamida 32 belgi). Ishchi xizmat faqat 127.0.0.1:8765 da tinglaydi. HTTPS reverse proxy orqali faqat POST yo‘lini oching. Sayt serverida REMINDER_WORKER_URL ni o‘sha HTTPS manzilga sozlang. So‘rov tanasi va Authorization sarlavhasini loglamang. Telegram tokeni faqat Python jarayonida bo‘ladi.

Sayt Supabase seansini tekshiradi, o‘quvchi ID si va vazifa holatini uzatadi. Start kodi 15 daqiqadan keyin eskiradi. Kun yakuni sayt ochilganda yoki dars holati yangilanganda uzatiladi. Internet uzilib qolsa, oxirgi muvaffaqiyatli sinxronlangan holat ishlatiladi. Botning o‘zida sayt ma’lumotlari bazasiga kirish huquqi yo‘q. Sana almashganda yangi reja sayt ochilguncha avvalgi sinxronlashga bog‘liq.

Bitta ishchi jarayon ishlating. Yangi xabarni testlar boshqaruvidagi Telegram bo‘limida tasdiqlash kerak. Bir kunda ikkita avtomatik xabargacha yuboriladi. /stop va bloklash obunani to‘xtatadi.
