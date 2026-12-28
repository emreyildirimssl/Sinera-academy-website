-- Bazı dosyalar yalnızca hediye bağlantısıyla verilir (ör. yetkinlik pilotu örnek raporu):
-- abonelere=false olan dosya, abonelerin açtığı araç listesinde görünmez ve abone bağlantısıyla indirilemez.
alter table public.kaynak_araclari add column abonelere boolean not null default true;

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
                         from public.kaynak_araclari where aktif and abonelere), '[]'::jsonb));
end $$;
revoke all on function public.kaynak_onayla(uuid) from public;
grant execute on function public.kaynak_onayla(uuid) to anon;

insert into public.kaynak_araclari (slug, baslik, aciklama, dosya_adi, mime, icerik, aktif, abonelere, sira)
values ('pilot-raporu', 'Örnek Pilot Sonuç Raporu', 'Yetkinlik pilotu davetiyle verilir; kurgusal örnek.', 'Ornek_Pilot_Sonuc_Raporu.pdf', 'application/pdf', '\x'::bytea, false, false, 900);
insert into public.kaynak_davetleri (kod, arac, aciklama)
values ('pilot-raporu-4817', 'pilot-raporu', 'Yetkinlik pilotu daveti (20 firma, ortak kod): örnek sonuç raporu');
