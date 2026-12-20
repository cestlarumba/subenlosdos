-- record_match / accept_draw (migration save_functions). `npm run db:test`.
begin;
select plan(9);

create temporary table payload (match jsonb, draw jsonb);
grant select on payload to authenticated;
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
  'select public.record_match(match) from payload', '42501', null,
  'member: cannot record an acta');
select throws_ok(
  'select public.accept_draw(draw) from payload', '42501', null,
  'member: cannot accept a draw');
reset role;

-- Admin: Miguel
select set_config('request.jwt.claims', json_build_object(
  'sub', (select user_id from public.players where id = 'p-miguel')::text,
  'role', 'authenticated')::text, true);
set local role authenticated;
select is(
  (select (public.record_match(match) ->> 'number')::int from payload), 7,
  'admin: the acta gets the next number');
select is(
  (select count(*)::int from public.match_sets s join public.matches m on m.id = s.match_id
    where m.number = 7), 2,
  'the sets are saved with the acta');
select is(
  (select tiebreak_b from public.match_sets s join public.matches m on m.id = s.match_id
    where m.number = 7 and s.set_no = 2), 5::smallint,
  'tie-break points are kept');
select is(
  (select created_by from public.matches where number = 7), 'p-miguel',
  'the database records who saved it');
select is(
  (select (public.accept_draw(draw) ->> 'number')::int from payload), 4,
  'admin: the draw gets the next number');
select is(
  (select clause_id from public.draws where number = 4), 'c-golden-point',
  'the draw keeps its extras');
select throws_ok(
  $$select public.record_match(jsonb_set(match, '{teamB}', '["p-miguel", "p-alvaro"]'))
    from payload$$,
  '23514', null, 'integrity checks still apply');
reset role;

select * from finish();
rollback;
