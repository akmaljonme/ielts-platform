-- O'quvchining Telegram username'i. profiles jadvalidagi mavjud RLS: har kim faqat o'zinikini ko'radi va o'zgartiradi.
alter table public.profiles add column if not exists telegram text check (telegram ~ '^[A-Za-z0-9_]{5,32}$');
