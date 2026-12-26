-- "Söz Satış Yöneticisinde": konuk sayfası (/soz/?k=<token>).
-- Tabloya anon hiçbir şekilde erişemez; yalnızca kendi bağlantısındaki kodla aşağıdaki fonksiyonları çağırır.
-- İki adım, aynı bağlantı: konuk soruları yanıtlar; soz_hazirla() ile düzenlenen metin yüklenince
-- sayfa bu kez son hali okuyup onaylama ekranıyla açılır.

create table public.soz_konuklari (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  token uuid not null default gen_random_uuid() unique,
  yonetim_token uuid not null default gen_random_uuid() unique,
  ad text not null check (char_length(ad) between 2 and 120),
  hitap text check (char_length(hitap) <= 60),
  unvan text check (char_length(unvan) <= 160),
  hazir jsonb,
  taslak jsonb,
  taslak_at timestamptz,
  cevap jsonb,
  ilk_cevap jsonb,
  soru_surumu text not null default 'v1',
  foto bytea,
  onay_yayin_at timestamptz,
  onay_toplu_at timestamptz,
  onay_metni text not null default 'v1',
  gonderildi_at timestamptz,
  bildirim_at timestamptz,
  kilit_at timestamptz,
  yayin_at timestamptz,
  silinecek date default (now() + interval '90 days')::date
);
comment on table public.soz_konuklari is 'Söz Satış Yöneticisinde konukları. Gönderilmeyen kayıt 90 gün, yayımlanmayan cevap 12 ay sonra silinir; yayımlanınca silinecek alanı boşaltılır.';
alter table public.soz_konuklari enable row level security;
revoke all on public.soz_konuklari from anon, authenticated;

create or replace function public.soz_ac(t uuid) returns jsonb
language sql stable security definer set search_path to '' as $$
  select jsonb_build_object(
    'ad', ad,
    'hitap', coalesce(hitap, split_part(ad, ' ', 1)),
    'unvan', unvan,
    'hazir', hazir is not null,
    'veri', case when gonderildi_at is null then coalesce(taslak, hazir) else coalesce(taslak, cevap) end,
    'degisiklik', taslak is not null,
    'foto', foto is not null,
    'gonderildi', gonderildi_at is not null,
    'toplu', onay_toplu_at is not null,
    'kilitli', kilit_at is not null)
  from public.soz_konuklari where token = t;
$$;

create or replace function public.soz_taslak(t uuid, d jsonb) returns boolean
language plpgsql security definer set search_path to '' as $$
begin
  if d is null or jsonb_typeof(d) <> 'object' or octet_length(d::text) > 40000 then return false; end if;
  update public.soz_konuklari set taslak = d, taslak_at = now()
   where token = t and kilit_at is null;
  return found;
end $$;

-- foto: null = değiştirme, '' = kaldır, aksi hâlde base64 JPEG.
create or replace function public.soz_gonder(t uuid, d jsonb, foto text default null) returns jsonb
language plpgsql security definer set search_path to '' as $$
declare
  k public.soz_konuklari;
  secilen text[];
  sorular constant text[] := array['karar', 'aliskanlik', 'fiyat', 'donus', 'davranis'];
  m text;
  resim bytea;
  temiz jsonb;
begin
  select * into k from public.soz_konuklari where token = t for update;
  if not found then return jsonb_build_object('hata', 'baglanti'); end if;
  if k.kilit_at is not null then return jsonb_build_object('hata', 'kilitli'); end if;
  if d is null or jsonb_typeof(d) <> 'object' or octet_length(d::text) > 40000
     or jsonb_typeof(d->'secim') is distinct from 'array' then
    return jsonb_build_object('hata', 'eksik');
  end if;

  select array_agg(distinct x) into secilen from jsonb_array_elements_text(d->'secim') x;
  if coalesce(cardinality(secilen), 0) <> 2 or not (secilen <@ sorular) then
    return jsonb_build_object('hata', 'secim');
  end if;

  foreach m in array array[d->>'ortak', d->'cevaplar'->>secilen[1], d->'cevaplar'->>secilen[2]] loop
    if coalesce(btrim(m), '') = '' then return jsonb_build_object('hata', 'eksik'); end if;
    if char_length(m) > 3000 then return jsonb_build_object('hata', 'uzun'); end if;
    -- 80 kelime, konuğun ilk cevabında sınır; düzenlenmiş metni onaylarken yalnızca yol gösterici
    if k.hazir is null and cardinality(regexp_split_to_array(btrim(m, E' \t\r\n'), '\s+')) > 80 then
      return jsonb_build_object('hata', 'uzun');
    end if;
  end loop;

  if char_length(btrim(coalesce(d->>'ad', ''))) not between 2 and 120
     or char_length(btrim(coalesce(d->>'unvan', ''))) not between 2 and 160
     or char_length(btrim(coalesce(d->>'sektor', ''))) not between 2 and 120
     or char_length(coalesce(d->>'firma', '')) > 160
     or coalesce(d->>'yil', '') !~ '^[0-9]{1,2}$' then
    return jsonb_build_object('hata', 'profil');
  end if;
  if d->>'onay_yayin' is distinct from 'true' then return jsonb_build_object('hata', 'onay'); end if;

  if foto <> '' then
    if length(foto) > 2000000 then return jsonb_build_object('hata', 'foto'); end if;
    begin resim := decode(foto, 'base64');
    exception when others then return jsonb_build_object('hata', 'foto'); end;
    if substring(resim from 1 for 3) <> '\xffd8ff'::bytea then return jsonb_build_object('hata', 'foto'); end if;
  end if;

  temiz := jsonb_build_object(
    'ad', btrim(d->>'ad'), 'unvan', btrim(d->>'unvan'), 'firma', nullif(btrim(coalesce(d->>'firma', '')), ''),
    'yil', (d->>'yil')::int, 'sektor', btrim(d->>'sektor'),
    'ortak', btrim(d->>'ortak'), 'secim', d->'secim',
    'cevaplar', jsonb_build_object(secilen[1], btrim(d->'cevaplar'->>secilen[1]),
                                   secilen[2], btrim(d->'cevaplar'->>secilen[2])));

  update public.soz_konuklari s set
    cevap = temiz, taslak = null, taslak_at = null,
    foto = case when soz_gonder.foto is null then s.foto when soz_gonder.foto = '' then null else resim end,
    onay_yayin_at = now(),
    onay_toplu_at = case when d->>'onay_toplu' = 'true' then now() end,
    gonderildi_at = now(), bildirim_at = null,
    silinecek = case when s.yayin_at is null then (now() + interval '12 months')::date end
  where s.id = k.id;

  perform net.http_post(
    url := 'https://lznuccgxjjonbjbhdzup.supabase.co/functions/v1/soz-bildir',
    body := '{}'::jsonb, headers := '{"Content-Type":"application/json"}'::jsonb);
  return jsonb_build_object('ok', true);
end $$;

-- Yönetim: düzenlenmiş metni konuğun onayına açar. Örnek:
--   select public.soz_hazirla('<id>', 'ortak cevap', '{"karar": "...", "fiyat": "..."}');
-- Konuğun ilk yazdığı ilk_cevap alanında kalır. Bağlantıyı konuğa yeniden göndermek gerekir.
create or replace function public.soz_hazirla(konuk uuid, ortak text, cevaplar jsonb) returns boolean
language plpgsql set search_path to '' as $$
begin
  update public.soz_konuklari s set
    ilk_cevap = coalesce(s.ilk_cevap, s.cevap),
    hazir = s.cevap || jsonb_build_object('ortak', soz_hazirla.ortak, 'cevaplar', soz_hazirla.cevaplar),
    taslak = null, taslak_at = null, gonderildi_at = null
  where s.id = konuk and s.cevap is not null and s.kilit_at is null
    and (select array_agg(k order by k) from jsonb_object_keys(soz_hazirla.cevaplar) k)
      = (select array_agg(x order by x) from jsonb_array_elements_text(s.cevap->'secim') x);
  return found;
end $$;
revoke all on function public.soz_hazirla(uuid, text, jsonb) from public, anon, authenticated;

-- Fotoğrafı karta almak için: yonetim_token yalnızca veritabanından okunur, konuğa verilmez.
create or replace function public.soz_foto(y uuid) returns text
language sql stable security definer set search_path to '' as $$
  select encode(foto, 'base64') from public.soz_konuklari where yonetim_token = y;
$$;

revoke all on function public.soz_ac(uuid), public.soz_taslak(uuid, jsonb), public.soz_gonder(uuid, jsonb, text), public.soz_foto(uuid) from public, authenticated;
grant execute on function public.soz_ac(uuid), public.soz_taslak(uuid, jsonb), public.soz_gonder(uuid, jsonb, text), public.soz_foto(uuid) to anon;

select cron.schedule('soz-konuklari-temizlik', '25 3 * * *',
  $$delete from public.soz_konuklari where silinecek < current_date$$);
