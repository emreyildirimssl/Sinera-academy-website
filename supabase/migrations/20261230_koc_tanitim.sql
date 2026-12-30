-- Sinera Koç on the home page: switch, daily cost cap, per-visitor limit.
-- Conversation text is never stored. Only the koc-tanitim edge function (service role) uses these.
create table public.koc_tanitim_ayar (
  id boolean primary key default true check (id),
  acik boolean not null default false,            -- open to every visitor
  deneme_kodu text not null default encode(extensions.gen_random_bytes(12), 'hex'), -- works while acik = false
  model text not null default 'claude-sonnet-5-5',
  gunluk_tavan_usd numeric not null default 3,
  ziyaretci_siniri int not null default 12
);
insert into public.koc_tanitim_ayar default values;

create table public.koc_tanitim_gun (
  gun date primary key,
  mesaj int not null default 0,
  maliyet_usd numeric not null default 0
);
-- iz = daily hash of the address; rows of earlier days are deleted on the next message.
create table public.koc_tanitim_ziyaretci (
  gun date not null,
  iz text not null,
  mesaj int not null default 0,
  primary key (gun, iz)
);
alter table public.koc_tanitim_ayar enable row level security;
alter table public.koc_tanitim_gun enable row level security;
alter table public.koc_tanitim_ziyaretci enable row level security;
revoke all on public.koc_tanitim_ayar, public.koc_tanitim_gun, public.koc_tanitim_ziyaretci from anon, authenticated;

grant select on public.koc_tanitim_ayar to service_role;

-- Reserves the worst-case cost before the model is called, so parallel requests
-- cannot pass the cap. Returns 'tamam', 'ziyaretci' or 'gun'.
create function public.koc_tanitim_ayir(p_iz text, p_tahmin numeric)
returns text language plpgsql security definer set search_path = '' as $$
declare
  a public.koc_tanitim_ayar;
  bugun date := (now() at time zone 'Europe/Istanbul')::date;
  n int;
begin
  select * into strict a from public.koc_tanitim_ayar;
  delete from public.koc_tanitim_ziyaretci where gun < bugun;
  insert into public.koc_tanitim_gun (gun) values (bugun) on conflict do nothing;
  perform 1 from public.koc_tanitim_gun where gun = bugun for update;
  select mesaj into n from public.koc_tanitim_ziyaretci where gun = bugun and iz = p_iz;
  if coalesce(n, 0) >= a.ziyaretci_siniri then return 'ziyaretci'; end if;
  update public.koc_tanitim_gun set mesaj = mesaj + 1, maliyet_usd = maliyet_usd + p_tahmin
    where gun = bugun and maliyet_usd + p_tahmin <= a.gunluk_tavan_usd;
  if not found then return 'gun'; end if;
  insert into public.koc_tanitim_ziyaretci (gun, iz, mesaj) values (bugun, p_iz, 1)
    on conflict (gun, iz) do update set mesaj = public.koc_tanitim_ziyaretci.mesaj + 1;
  return 'tamam';
end $$;

-- Replaces the reservation with the real cost.
create function public.koc_tanitim_kapat(p_fark numeric)
returns void language sql security definer set search_path = '' as $$
  update public.koc_tanitim_gun set maliyet_usd = greatest(0, maliyet_usd + p_fark)
  where gun = (now() at time zone 'Europe/Istanbul')::date;
$$;
revoke all on function public.koc_tanitim_ayir(text, numeric), public.koc_tanitim_kapat(numeric) from public, anon, authenticated;
grant execute on function public.koc_tanitim_ayir(text, numeric), public.koc_tanitim_kapat(numeric) to service_role;
