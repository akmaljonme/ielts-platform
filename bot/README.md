# IDROK eslatmalari

Bot faqat shaxsiy suhbatda foydalanuvchi obuna bo‘lgandan so‘ng xabar yuboradi. Barcha vaqtlar Toshkent bo‘yicha. Bot IELTS natijalari, sayt paroli yoki Telegram profilini so‘ramaydi.

1. BotFather orqali alohida bot yarating. Saytning build muhitiga NEXT_PUBLIC_TELEGRAM_BOT_USERNAME qiymatini @ belgisiz kiriting.
2. Doimiy diskka ega Python 3.10+ serverida TELEGRAM_BOT_TOKEN qiymatini maxfiy muhit o‘zgaruvchisi sifatida saqlang. BOT_DB uchun faqat xizmatga yozish ruxsati berilgan SQLite fayli yo‘lini tanlang. Tokenni saytga, Git yoki logga joylamang.
3. Vebhuk ulanmagan bot uchun bitta doimiy jarayonni ishga tushiring. Buyruq `python3 bot/reminder.py`. Jarayon qayta ishga tushganda ayni disk ulanishi kerak. Vercel so‘rov funksiyasi bu jarayonni doimiy ishlatmaydi.
4. Dashboarddan eslatma vaqtini tanlang, Telegram tugmasiga bosing va Start bilan tasdiqlang. /time 18:30 vaqtni yangilaydi. /stop eslatmalarni to‘xtatadi. Faol bo‘lmagan yozuv SQLite ichida saqlanadi. Server belgilangan vaqtdan 10 daqiqadan ortiq uzilgan bo‘lsa, o‘sha kunning eslatmasi yuborilmaydi.

Lokal test uchun `python3 -m unittest discover bot`. Sinov haqiqiy Telegram xabarini yubormaydi.
