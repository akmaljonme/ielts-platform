-- Admin panel orqali qo'shiladigan testlar va listening audiosi.
-- To'liq matn Supabase loyihasiga `custom_tests_and_media` nomi bilan qo'llangan:
--   public.custom_tests (exam, kind, title, form jsonb, published) — RLS: e'lon qilinganini hamma o'qiydi,
--     faqat o'sha imtihon admini qo'shadi/o'zgartiradi/o'chiradi
--   storage bucket `media` — audio fayllar (50 MB gacha), admin o'z papkasiga yuklaydi

-- Keyin qo'shilgan (`custom_tests_speaking_and_mocks`): kind ro'yxatiga speaking, mock va sat-mock qo'shildi.
