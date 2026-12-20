-- Access rules and integrity checks (CLAUDE.md "Permissions", migration club_schema).
-- Runs against the seeded local database: `npm run db:test`.
begin;
select plan(11);

-- Signed out
set local role anon;
select throws_ok('select * from public.matches', '42501', null, 'signed out: cannot read');
reset role;

-- Member: Maxi
select set_config('request.jwt.claims', json_build_object(
  'sub', (select user_id from public.players where id = 'p-maxi')::text,
  'role', 'authenticated')::text, true);
set local role authenticated;
select ok((select count(*) from public.matches) > 0, 'member: reads actas');
select ok(not public.is_admin(), 'member: is not admin');
select throws_ok(
  $$insert into public.places (name) values ('Pista pirata')$$, '42501', null,
  'member: cannot add a place');
-- RLS hides rows from updates and deletes instead of raising: nothing is touched.
select is_empty(
  $$update public.places set name = 'Hackeado' returning id$$, 'member: cannot rename places');
select is_empty($$delete from public.matches returning id$$, 'member: cannot delete actas');
select is_empty(
  $$update public.players set role = 'admin' where id = 'p-maxi' returning id$$,
  'member: cannot make themselves admin');
reset role;

-- Admin: Miguel
select set_config('request.jwt.claims', json_build_object(
  'sub', (select user_id from public.players where id = 'p-miguel')::text,
  'role', 'authenticated')::text, true);
set local role authenticated;
select ok(public.is_admin(), 'admin: is admin');
select lives_ok(
  $$insert into public.places (id, name) values ('pl-test', 'Prueba')$$, 'admin: adds a place');

-- Integrity holds even for the admin
select throws_ok(
  $$insert into public.matches (number, played_at, place_id, format, draw_id,
      team_a_1, team_a_2, team_b_1, team_b_2, created_by)
    values (99, '2026-12-20T19:00', 'pl-club-norte', 'full', 'd-0003',
      'p-miguel', 'p-maxi', 'p-nete', 'p-alvaro', 'p-miguel')$$,
  '23514', null, 'a match must have the pairs of the draw it settles');
select throws_ok(
  $$insert into public.matches (number, played_at, place_id, format,
      team_a_1, team_a_2, team_b_1, team_b_2, created_by)
    values (98, '2026-12-20T19:00', 'pl-club-norte', 'full',
      'p-miguel', 'p-miguel', 'p-nete', 'p-alvaro', 'p-miguel')$$,
  '23514', null, 'a match needs four different players');
reset role;

select * from finish();
rollback;
