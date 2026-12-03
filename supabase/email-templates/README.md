# Supabase email shablonlari (o'zbekcha)

Supabase → **Authentication → Emails → Templates** bo'limida har bir shablon uchun:
1. **Subject** maydoniga pastdagi sarlavhani yozing;
2. **Message body** (Source) ga tegishli `.html` faylning butun matnini qo'ying;
3. **Save** bosing.

| Supabase'dagi nomi | Fayl | Subject |
|---|---|---|
| Confirm signup | `confirm-signup.html` | Hisobingizni tasdiqlang — Xorazmiy |
| Reset password | `reset-password.html` | Parolni tiklash — Xorazmiy |
| Magic link | `magic-link.html` | Kirish havolasi — Xorazmiy |
| Change email address | `change-email.html` | Yangi emailni tasdiqlang — Xorazmiy |
| Invite user | `invite-user.html` | Xorazmiy'ga taklif — hisobingiz tayyor |

Shablonlar `{{ .ConfirmationURL }}`, `{{ .Email }}`, `{{ .NewEmail }}` va ro'yxatdan o'tishda saqlangan ism (`{{ .Data.first_name }}`) dan foydalanadi.
Logotip `https://ielts-platformm.vercel.app/icon.png` dan olinadi — domen o'zgarsa, fayllardagi manzilni ham almashtiring.
