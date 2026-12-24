-- E-posta istemeyen hediye bağlantıları (ör. ocak davetini alan yöneticiler).
-- Bağlantı: https://sinerasaleslab.academy/hediye/<kod>  → kaynak-indir?d=<kod>
-- Her kod tek bir araca bağlıdır; aktif=false ya da bitis geçince kapanır.
create table public.kaynak_davetleri (
  kod text primary key check (kod ~ '^[a-z0-9-]{6,40}$'),
  arac text not null references public.kaynak_araclari(slug) on update cascade,
  aciklama text,
  aktif boolean not null default true,
  bitis date,
  created_at timestamptz not null default now()
);
alter table public.kaynak_davetleri enable row level security;
revoke all on public.kaynak_davetleri from anon, authenticated;

alter table public.kaynak_indirmeler alter column abone_id drop not null;
alter table public.kaynak_indirmeler add column davet text references public.kaynak_davetleri(kod) on update cascade on delete set null;

insert into public.kaynak_davetleri (kod, arac, aciklama)
values ('ocak-806270', 'firsat-toplantisi', 'Ocak 2027 satış yöneticisi daveti: Fırsat Toplantısı Defteri');
