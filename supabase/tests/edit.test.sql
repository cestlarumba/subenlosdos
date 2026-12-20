-- update_match and deletions (migration edit_functions). `npm run db:test`.
begin;
select plan(11);

-- A pending draw of our own to delete (the owner's data may have settled the seed's).
insert into public.draws (id, number, mode, team_a_1, team_a_2, team_b_1, team_b_2, created_by)
values ('k-pending', 9999, 'random', 'p-miguel', 'p-maxi', 'p-nete', 'p-alvaro', 'p-miguel');

create temporary table payload (match jsonb);
grant select on payload to authenticated;
-- m-0004 edited: new place, a third set, a note.
insert into payload values (
  '{"playedAt": "2026-12-10T20:00", "placeId": "pl-club-norte", "format": "superTiebreak",
    "drawId": null, "teamA": ["p-miguel", "p-nete"], "teamB": ["p-alvaro", "p-maxi"],
    "sets": [{"gamesA": 6, "gamesB": 4, "tiebreak": null},
             {"gamesA": 3, "gamesB": 6, "tiebreak": null},
             {"gamesA": 1, "gamesB": 0, "tiebreak": {"pointsA": 10, "pointsB": 8}}],
    "clauseId": "c-loser-pays", "note": "Corregida"}'
);

-- Member: Maxi
select set_config('request.jwt.claims', json_build_object(
  'sub', (select user_id from public.players where id = 'p-maxi')::text,
  'role', 'authenticated')::text, true);
set local role authenticated;
select throws_ok(
  $$select public.update_match('m-0004', match) from payload$$, '42501', null,
  'member: cannot edit an acta');
delete from public.matches where id = 'm-0004';
delete from public.draws where id = 'k-pending';
reset role;
select is((select count(*)::int from public.matches where id = 'm-0004'), 1,
  'member: delete of an acta changes nothing');
select is((select count(*)::int from public.draws where id = 'k-pending'), 1,
  'member: delete of a draw changes nothing');

-- Admin: Miguel
select set_config('request.jwt.claims', json_build_object(
  'sub', (select user_id from public.players where id = 'p-miguel')::text,
  'role', 'authenticated')::text, true);
set local role authenticated;
select is(
  (select public.update_match('m-0004', match) from payload),
  '{"id": "m-0004", "number": 4}'::jsonb,
  'admin: edit keeps the acta nº');
select is(
  (select row(place_id, format, note, created_by)::text from public.matches where id = 'm-0004'),
  row('pl-club-norte', 'superTiebreak', 'Corregida', 'p-miguel')::text,
  'admin: details replaced, author kept');
select is((select count(*)::int from public.match_sets where match_id = 'm-0004'), 3,
  'admin: sets replaced');
select throws_ok(
  $$select public.update_match('m-0005', jsonb_set(match, '{drawId}', '"d-0001"')) from payload$$,
  '23514', null, 'admin: an edit must keep the draw''s pairs');
select throws_ok(
  $$select public.update_match('m-nope', match) from payload$$, 'P0002', null,
  'admin: editing a missing acta fails');
select throws_ok(
  $$delete from public.draws where id = 'd-0001'$$, '23503', null,
  'admin: a draw with an acta cannot be deleted');
delete from public.draws where id = 'k-pending';
select is((select count(*)::int from public.draws where id = 'k-pending'), 0,
  'admin: a pending draw can be deleted');
delete from public.matches where id = 'm-0004';
reset role;
select is((select count(*)::int from public.match_sets where match_id = 'm-0004'), 0,
  'admin: deleting an acta removes its sets');

select * from finish();
rollback;
