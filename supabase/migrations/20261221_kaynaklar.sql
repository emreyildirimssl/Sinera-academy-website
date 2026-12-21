-- Kaynaklar: e-posta karşılığı verilen araçlar (onaylı abonelik).
-- Akış: site formu kaynak_aboneleri'ne ekler -> tetikleyici kaynak-eposta fonksiyonunu çağırır ->
-- kişiye kendine özel bağlantı gider -> /kaynaklar/araclar/?t=<token> sayfası kaynak_onayla() ile
-- adresi doğrular ve araç listesini alır -> indirme kaynak-indir fonksiyonundan yapılır.

create table public.kaynak_aboneleri (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  ad text not null check (char_length(ad) between 2 and 120),
  email text not null check (char_length(email) between 5 and 200 and email ~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'),
  sirket text check (char_length(sirket) <= 160),
  onay_iletisim boolean not null default false,
  onay_iletisim_at timestamptz,
  kaynak text check (char_length(kaynak) <= 40),
  token uuid not null default gen_random_uuid() unique,
  eposta_gonderildi_at timestamptz,
  dogrulandi_at timestamptz,
  geri_cekildi_at timestamptz,
  silinecek date
);
alter table public.kaynak_aboneleri enable row level security;
create policy "anon insert only" on public.kaynak_aboneleri for insert to anon with check (true);
revoke all on public.kaynak_aboneleri from anon, authenticated;
grant insert (ad, email, sirket, onay_iletisim, kaynak) on public.kaynak_aboneleri to anon;

create table public.kaynak_araclari (
  slug text primary key,
  baslik text not null,
  aciklama text,
  dosya_adi text not null,
  mime text not null,
  icerik bytea not null,
  aktif boolean not null default true,
  sira int not null default 100,
  updated_at timestamptz not null default now()
);
alter table public.kaynak_araclari enable row level security;
revoke all on public.kaynak_araclari from anon, authenticated;

create table public.kaynak_indirmeler (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  abone_id uuid not null references public.kaynak_aboneleri(id) on delete cascade,
  arac text not null
);
alter table public.kaynak_indirmeler enable row level security;
revoke all on public.kaynak_indirmeler from anon, authenticated;

-- Sunucu tarafı alanları istemciye bırakmaz; aynı adrese 10 dakikada bir, toplamda saatte 40 kayıt.
create or replace function public.kaynak_aboneleri_stamp() returns trigger
language plpgsql security definer set search_path to '' as $$
begin
  new.email := lower(trim(new.email));
  new.ad := trim(new.ad);
  if exists (select 1 from public.kaynak_aboneleri a
             where a.email = new.email and a.created_at > now() - interval '10 minutes')
     or (select count(*) from public.kaynak_aboneleri a where a.created_at > now() - interval '1 hour') >= 40 then
    return null;
  end if;
  new.id := gen_random_uuid();
  new.created_at := now();
  new.token := gen_random_uuid();
  new.eposta_gonderildi_at := null;
  new.dogrulandi_at := null;
  new.geri_cekildi_at := null;
  new.onay_iletisim_at := case when new.onay_iletisim then now() else null end;
  new.silinecek := (now() + interval '30 days')::date;
  return new;
end $$;
create trigger kaynak_aboneleri_stamp before insert on public.kaynak_aboneleri
  for each row execute function public.kaynak_aboneleri_stamp();

create or replace function public.kaynak_aboneleri_notify() returns trigger
language plpgsql security definer set search_path to '' as $$
begin
  perform net.http_post(
    url := 'https://lznuccgxjjonbjbhdzup.supabase.co/functions/v1/kaynak-eposta',
    body := '{}'::jsonb,
    headers := '{"Content-Type":"application/json"}'::jsonb
  );
  return null;
end $$;
create trigger kaynak_aboneleri_notify after insert on public.kaynak_aboneleri
  for each row execute function public.kaynak_aboneleri_notify();

-- Bağlantıyı açan kişinin adresini doğrular, adını ve açık araçları döner.
create or replace function public.kaynak_onayla(t uuid) returns jsonb
language plpgsql security definer set search_path to '' as $$
declare v_ad text;
begin
  update public.kaynak_aboneleri
     set dogrulandi_at = coalesce(dogrulandi_at, now()),
         silinecek = (now() + interval '24 months')::date
   where token = t and geri_cekildi_at is null
  returning ad into v_ad;
  if v_ad is null then return null; end if;
  return jsonb_build_object(
    'ad', split_part(v_ad, ' ', 1),
    'araclar', coalesce((select jsonb_agg(jsonb_build_object('slug', slug, 'baslik', baslik, 'aciklama', aciklama, 'dosya', dosya_adi) order by sira, slug)
                         from public.kaynak_araclari where aktif), '[]'::jsonb));
end $$;
revoke all on function public.kaynak_onayla(uuid) from public;
grant execute on function public.kaynak_onayla(uuid) to anon;

-- Günlük temizlik: süresi dolan kayıtlar (doğrulanmayanlar 30 gün, doğrulananlar son kullanımdan 24 ay sonra).
create extension if not exists pg_cron;
select cron.schedule('kaynak-aboneleri-temizlik', '15 3 * * *',
  $$delete from public.kaynak_aboneleri where silinecek < current_date$$);
