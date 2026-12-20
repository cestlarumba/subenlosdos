-- Saving actas and draws (#39). One call each, so a match and its sets land together and the
-- next number is taken safely. SECURITY INVOKER: the caller's RLS applies (only the admin may
-- insert); the database, not the client, records who saved it.
-- Payloads use the app's field names (src/data/repositories.ts NewMatch / NewDraw).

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

create function public.record_match(match jsonb) returns jsonb
language plpgsql
set search_path = ''
as $$
declare
  saved_id text;
  saved_number integer;
begin
  -- Serialise numbering (two saves at once can't both take the same acta nº).
  perform pg_advisory_xact_lock(hashtext('public.matches.number'));
  select coalesce(max(number), 0) + 1 into saved_number from public.matches;

  insert into public.matches (
    number, played_at, place_id, format, draw_id,
    team_a_1, team_a_2, team_b_1, team_b_2, clause_id, note, created_by
  ) values (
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

create function public.accept_draw(draw jsonb) returns jsonb
language plpgsql
set search_path = ''
as $$
declare
  saved_id text;
  saved_number integer;
begin
  perform pg_advisory_xact_lock(hashtext('public.draws.number'));
  select coalesce(max(number), 0) + 1 into saved_number from public.draws;

  insert into public.draws (
    number, mode, team_a_1, team_a_2, team_b_1, team_b_2,
    drive_a, drive_b, server, clause_id, created_by
  ) values (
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
revoke execute on function public.record_match(jsonb) from public, anon;
revoke execute on function public.accept_draw(jsonb) from public, anon;
grant execute on function public.current_player() to authenticated;
grant execute on function public.record_match(jsonb) to authenticated;
grant execute on function public.accept_draw(jsonb) to authenticated;
