-- Aggregate-only view of the yonetici-2027 survey for the GM comparison page.
-- Anon cannot read survey_responses; this function returns counts and averages only,
-- over sales-management roles (gmy, direktor, mudur, bolge), excluding GM-channel rows
-- and Emre's 14 Dec test row. Returns n only when n >= 5.
create or replace function public.survey_compare()
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  with base as (
    select answers
    from survey_responses
    where survey = 'yonetici-2027'
      and id <> '85341777-3f3f-41bd-a4f3-6960be780c6b'
      and answers->'q9'->>'rol' in ('gmy', 'direktor', 'mudur', 'bolge')
      and coalesce(answers->>'kanal', 'genel') <> 'gm'
  ), n as (select count(*)::int as n from base)
  select case when (select n from n) < 5 then jsonb_build_object('n', (select n from n)) else
    jsonb_build_object(
      'n', (select n from n),
      'q1', (select coalesce(jsonb_object_agg(k, c), '{}') from (select answers->>'q1_sorun' k, count(*) c from base where answers->>'q1_sorun' is not null group by 1) t),
      'q6', (select coalesce(jsonb_object_agg(k, c), '{}') from (select answers->>'q6_egitim_etkisi' k, count(*) c from base where answers->>'q6_egitim_etkisi' is not null group by 1) t),
      'q8', (select coalesce(jsonb_object_agg(k, c), '{}') from (select answers->>'q8_olgunluk' k, count(*) c from base where answers->>'q8_olgunluk' is not null group by 1) t),
      'puan', (select jsonb_build_object(
          'yetkinlik', round(avg((answers->'q3_puan'->>'yetkinlik')::numeric)),
          'kocluk', round(avg((answers->'q3_puan'->>'kocluk')::numeric)),
          'sistem', round(avg((answers->'q3_puan'->>'sistem')::numeric))) from base)
    ) end;
$$;

revoke all on function public.survey_compare() from public;
grant execute on function public.survey_compare() to anon, authenticated;
