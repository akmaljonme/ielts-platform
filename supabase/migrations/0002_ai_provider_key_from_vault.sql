-- AI provayder kaliti Vault'da (shifrlangan) saqlanadi; uni faqat server roli o'qiy oladi.
-- Kalitning o'zi bu faylda yo'q: u Vault'ga alohida, 'gemini_api_key' nomi bilan kiritilgan.
create function public.ai_provider_key() returns text
language sql security definer set search_path = '' as $$
  select decrypted_secret from vault.decrypted_secrets where name = 'gemini_api_key' limit 1
$$;
revoke execute on function public.ai_provider_key() from public, anon, authenticated;
grant execute on function public.ai_provider_key() to service_role;
