-- record_match / accept_draw (migration save_functions). `npm run db:test`.
begin;
select plan(14);

create temporary table payload (match jsonb, draw jsonb);
grant select on payload to authenticated;
-- Next numbers from whatever the database holds (seed or the owner's own data).
create temporary table base as select
  (select coalesce(max(number), 0) + 1 from public.matches)::int as acta,
  (select coalesce(max(number), 0) + 1 from public.draws)::int as draw;
grant select on base to authenticated;
insert into payload values (
  '{"playedAt": "2026-12-20T19:30", "placeId": "pl-club-norte", "format": "full",
    "drawId": null, "teamA": ["p-miguel", "p-maxi"], "teamB": ["p-nete", "p-alvaro"],
    "sets": [{"gamesA": 6, "gamesB": 4, "tiebreak": null},
             {"gamesA": 7, "gamesB": 6, "tiebreak": {"pointsA": 7, "pointsB": 5}}],
    "clauseId": null, "note": "Prueba"}',
  '{"mode": "random", "teamA": ["p-miguel", "p-maxi"], "teamB": ["p-nete", "p-alvaro"],
    "extras": {"driveA": "p-maxi", "driveB": "p-nete", "server": "p-miguel",
               "clauseId": "c-golden-point"}}'
);

-- Member: Maxi
select set_config('request.jwt.claims', json_build_object(
  'sub', (select user_id from public.players where id = 'p-maxi')::text,
  'role', 'authenticated')::text, true);
set local role authenticated;
select throws_ok(
  $$select public.record_match('k-member', match) from payload$$, '42501', null,
  'member: cannot record an acta');
select throws_ok(
  $$select public.accept_draw('k-member', draw) from payload$$, '42501', null,
  'member: cannot accept a draw');
select throws_ok(
  $$select public.record_match('m-0005', match) from payload$$, '42501', null,
  'member: no "already saved" answer for an existing id');
reset role;

-- Admin: Miguel
select set_config('request.jwt.claims', json_build_object(
  'sub', (select user_id from public.players where id = 'p-miguel')::text,
  'role', 'authenticated')::text, true);
set local role authenticated;
select is(
  (select (public.record_match('k-acta', match) ->> 'number')::int from payload),
  (select acta from base),
  'admin: the acta gets the next number');
select is(
  (select count(*)::int from public.match_sets s join public.matches m on m.id = s.match_id
    where m.id = 'k-acta'), 2,
  'the sets are saved with the acta');
select is(
  (select tiebreak_b from public.match_sets s join public.matches m on m.id = s.match_id
    where m.id = 'k-acta' and s.set_no = 2), 5::smallint,
  'tie-break points are kept');
select is(
  (select created_by from public.matches where id = 'k-acta'), 'p-miguel',
  'the database records who saved it');
select is(
  (select (public.accept_draw('k-draw', draw) ->> 'number')::int from payload),
  (select draw from base),
  'admin: the draw gets the next number');
select is(
  (select clause_id from public.draws where id = 'k-draw'), 'c-golden-point',
  'the draw keeps its extras');
select throws_ok(
  $$select public.record_match('k-bad', jsonb_set(match, '{teamB}', '["p-miguel", "p-alvaro"]'))
    from payload$$,
  '23514', null, 'integrity checks still apply');

-- Retrying with the same key returns what was saved, without a duplicate.
select is(
  (select public.record_match('k-acta', match) from payload),
  (select jsonb_build_object('id', 'k-acta', 'number', acta) from base),
  'a retried acta returns the one already saved');
select is(
  (select (public.accept_draw('k-draw', draw) ->> 'number')::int from payload),
  (select draw from base),
  'a retried draw returns the one already saved');
select is((select count(*)::int from public.matches where number > (select acta from base)), 0,
  'no duplicate acta');

-- An acta without its sets is refused (checked at commit: forced here).
select throws_ok(
  $$select public.record_match('k-empty', jsonb_set(match, '{sets}', '[]')) from payload;
    set constraints all immediate$$,
  '23514', null, 'an acta needs 2 or 3 sets');
reset role;

select * from finish();
rollback;
