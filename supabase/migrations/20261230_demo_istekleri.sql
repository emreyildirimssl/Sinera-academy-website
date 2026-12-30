-- /demo/ sonundaki isim ve e-posta formu. HENÜZ KURULMADI: demo yayımlanırken uygulanır.
-- Ziyaretçi yalnız ekleyebilir, okuyamaz. Zaman ve silinme tarihi sunucuda yazılır.
create table public.demo_istekleri (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  ad text not null check (char_length(ad) between 2 and 120),
  email text not null check (char_length(email) <= 200 and email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  bildirim_at timestamptz,
  silinecek date not null default (now() + interval '6 months')::date
);
comment on table public.demo_istekleri is 'Demo sayfasından gelen iletişim istekleri. Çalışma başlamazsa 6 ay sonra silinir.';
alter table public.demo_istekleri enable row level security;
revoke all on public.demo_istekleri from anon, authenticated;
grant insert (ad, email) on public.demo_istekleri to anon;
create policy "anon istek birakabilir" on public.demo_istekleri for insert to anon with check (true);

create or replace function public.demo_istek_bildir() returns trigger
language plpgsql security definer set search_path to '' as $$
begin
  perform net.http_post(
    url := 'https://lznuccgxjjonbjbhdzup.supabase.co/functions/v1/demo-istek-bildir',
    body := '{}'::jsonb,
    headers := '{"Content-Type":"application/json"}'::jsonb
  );
  return null;
end $$;
revoke execute on function public.demo_istek_bildir() from public, anon, authenticated;
create trigger demo_istekleri_bildir after insert on public.demo_istekleri
  for each statement execute function public.demo_istek_bildir();
