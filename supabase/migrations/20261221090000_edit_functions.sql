-- Editing actas (#39, part 3). Deleting needs no function: the admin's delete policies already
-- cover it, sets go with their acta (on delete cascade), and a draw with an acta can't be
-- deleted (the foreign key from matches.draw_id refuses it).

-- Replaces an acta's details and sets in one transaction. Number, author and creation time stay.
-- The 2-3 sets rule (deferred trigger) and the draw's pairs (row trigger) still apply.
create function public.update_match(id text, match jsonb) returns jsonb
language plpgsql
set search_path = ''
as $$
declare
  saved_number integer;
begin
  if not public.is_admin() then
    raise exception 'only the admin edits actas' using errcode = '42501';
  end if;

  update public.matches m set
    played_at = (match ->> 'playedAt')::timestamp,
    place_id = match ->> 'placeId',
    format = match ->> 'format',
    draw_id = match ->> 'drawId',
    team_a_1 = match -> 'teamA' ->> 0,
    team_a_2 = match -> 'teamA' ->> 1,
    team_b_1 = match -> 'teamB' ->> 0,
    team_b_2 = match -> 'teamB' ->> 1,
    clause_id = match ->> 'clauseId',
    note = match ->> 'note'
  where m.id = update_match.id
  returning m.number into saved_number;

  if not found then
    raise exception 'acta % not found', update_match.id using errcode = 'P0002';
  end if;

  delete from public.match_sets s where s.match_id = update_match.id;
  insert into public.match_sets (match_id, set_no, games_a, games_b, tiebreak_a, tiebreak_b)
  select
    update_match.id,
    s.ord,
    (s.value ->> 'gamesA')::smallint,
    (s.value ->> 'gamesB')::smallint,
    (s.value -> 'tiebreak' ->> 'pointsA')::smallint,
    (s.value -> 'tiebreak' ->> 'pointsB')::smallint
  from jsonb_array_elements(match -> 'sets') with ordinality as s(value, ord);

  return jsonb_build_object('id', update_match.id, 'number', saved_number);
end;
$$;

revoke execute on function public.update_match(text, jsonb) from public, anon;
grant execute on function public.update_match(text, jsonb) to authenticated;
