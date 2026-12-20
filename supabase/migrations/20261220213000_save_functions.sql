-- Saving actas and draws (#39). One call each, so a match and its sets land together and the
-- next number is taken safely. SECURITY INVOKER: the caller's RLS applies (only the admin may
-- insert); the database, not the client, records who saved it.
-- Payloads use the app's field names (src/data/repositories.ts NewMatch / NewDraw).
-- Retries are safe: the client sends one key per draft/decree, used as the record's id; a
-- second call with the same key returns the record already saved instead of a duplicate.

-- Every acta has 2 or 3 sets, however it is written (checked at commit, so a match and its
-- sets can be inserted in either order within one transaction).
create function public.match_has_sets() returns trigger
language plpgsql
set search_path = ''
as $$
declare
  checked text;
  sets integer;
begin
  if tg_table_name = 'matches' then
    checked := new.id;
  else
    checked := old.match_id;
  end if;
  if not exists (select 1 from public.matches where id = checked) then
    return null; -- the match itself was deleted
  end if;
  select count(*) into sets from public.match_sets where match_id = checked;
  if sets not between 2 and 3 then
    raise exception 'acta % has % sets; it needs 2 or 3', checked, sets
      using errcode = 'check_violation';
  end if;
  return null;
end;
$$;

create constraint trigger matches_need_sets
after insert on public.matches
deferrable initially deferred
for each row execute function public.match_has_sets();

create constraint trigger match_sets_keep_count
after delete on public.match_sets
deferrable initially deferred
for each row execute function public.match_has_sets();

-- The signed-in user's player id, or an error if they aren't a member.
create function public.current_player() returns text
language plpgsql
stable
set search_path = ''
as $$
declare
  player text;
begin
  select id into player from public.players where user_id = (select auth.uid());
  if player is null then
    raise exception 'not a club member' using errcode = '42501';
  end if;
  return player;
end;
$$;

create function public.record_match(key text, match jsonb) returns jsonb
language plpgsql
set search_path = ''
as $$
declare
  saved_id text;
  saved_number integer;
begin
  -- Admins only, before anything else (the retry shortcut below must not answer members).
  if not public.is_admin() then
    raise exception 'only the admin records actas' using errcode = '42501';
  end if;
  -- Serialise numbering (two saves at once can't both take the same acta nº).
  perform pg_advisory_xact_lock(hashtext('public.matches.number'));

  -- A retry of a save that already went through: return it, don't save twice.
  select id, number into saved_id, saved_number from public.matches where id = key;
  if found then
    return jsonb_build_object('id', saved_id, 'number', saved_number);
  end if;

  select coalesce(max(number), 0) + 1 into saved_number from public.matches;

  insert into public.matches (
    id, number, played_at, place_id, format, draw_id,
    team_a_1, team_a_2, team_b_1, team_b_2, clause_id, note, created_by
  ) values (
    key,
    saved_number,
    (match ->> 'playedAt')::timestamp,
    match ->> 'placeId',
    match ->> 'format',
    match ->> 'drawId',
    match -> 'teamA' ->> 0,
    match -> 'teamA' ->> 1,
    match -> 'teamB' ->> 0,
    match -> 'teamB' ->> 1,
    match ->> 'clauseId',
    match ->> 'note',
    public.current_player()
  )
  returning id into saved_id;

  insert into public.match_sets (match_id, set_no, games_a, games_b, tiebreak_a, tiebreak_b)
  select
    saved_id,
    s.ord,
    (s.value ->> 'gamesA')::smallint,
    (s.value ->> 'gamesB')::smallint,
    (s.value -> 'tiebreak' ->> 'pointsA')::smallint,
    (s.value -> 'tiebreak' ->> 'pointsB')::smallint
  from jsonb_array_elements(match -> 'sets') with ordinality as s(value, ord);

  return jsonb_build_object('id', saved_id, 'number', saved_number);
end;
$$;

create function public.accept_draw(key text, draw jsonb) returns jsonb
language plpgsql
set search_path = ''
as $$
declare
  saved_id text;
  saved_number integer;
begin
  if not public.is_admin() then
    raise exception 'only the admin accepts draws' using errcode = '42501';
  end if;
  perform pg_advisory_xact_lock(hashtext('public.draws.number'));

  select id, number into saved_id, saved_number from public.draws where id = key;
  if found then
    return jsonb_build_object('id', saved_id, 'number', saved_number);
  end if;

  select coalesce(max(number), 0) + 1 into saved_number from public.draws;

  insert into public.draws (
    id, number, mode, team_a_1, team_a_2, team_b_1, team_b_2,
    drive_a, drive_b, server, clause_id, created_by
  ) values (
    key,
    saved_number,
    draw ->> 'mode',
    draw -> 'teamA' ->> 0,
    draw -> 'teamA' ->> 1,
    draw -> 'teamB' ->> 0,
    draw -> 'teamB' ->> 1,
    draw -> 'extras' ->> 'driveA',
    draw -> 'extras' ->> 'driveB',
    draw -> 'extras' ->> 'server',
    draw -> 'extras' ->> 'clauseId',
    public.current_player()
  )
  returning id into saved_id;

  return jsonb_build_object('id', saved_id, 'number', saved_number);
end;
$$;

revoke execute on function public.current_player() from public, anon;
revoke execute on function public.record_match(text, jsonb) from public, anon;
revoke execute on function public.accept_draw(text, jsonb) from public, anon;
grant execute on function public.current_player() to authenticated;
grant execute on function public.record_match(text, jsonb) to authenticated;
grant execute on function public.accept_draw(text, jsonb) to authenticated;
