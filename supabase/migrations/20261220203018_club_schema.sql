-- Club schema (docs/spec.md §2). Mirrors src/domain/types.ts.
-- Winners and "pending draw" are derived in the app, never stored.
-- Ids are text so the hand-written seed ids ("p-miguel") and generated ones coexist.

-- ---------------------------------------------------------------------------
-- Players: the four members. user_id links a player to their login.
-- ---------------------------------------------------------------------------
create table public.players (
  id text primary key default gen_random_uuid()::text,
  name text not null unique check (length(trim(name)) > 0),
  user_id uuid unique references auth.users (id) on delete set null,
  role text not null default 'member' check (role in ('admin', 'member'))
);

-- ---------------------------------------------------------------------------
-- Admin-managed lists. Never deleted, only deactivated (old matches keep labels).
-- ---------------------------------------------------------------------------
create table public.places (
  id text primary key default gen_random_uuid()::text,
  name text not null unique check (length(trim(name)) > 0),
  active boolean not null default true
);

create table public.clauses (
  id text primary key default gen_random_uuid()::text,
  name text not null unique check (length(trim(name)) > 0),
  active boolean not null default true
);

-- ---------------------------------------------------------------------------
-- Accepted draws (El Sorteo). Re-rolls are never stored.
-- ---------------------------------------------------------------------------
create table public.draws (
  id text primary key default gen_random_uuid()::text,
  number integer not null unique check (number > 0),
  mode text not null check (mode in ('leastPlayed', 'random', 'manual')),
  team_a_1 text not null references public.players (id),
  team_a_2 text not null references public.players (id),
  team_b_1 text not null references public.players (id),
  team_b_2 text not null references public.players (id),
  -- Extras: the three players all set (extras rolled) or all null. The clause needs extras.
  drive_a text references public.players (id),
  drive_b text references public.players (id),
  server text references public.players (id),
  clause_id text references public.clauses (id),
  created_by text not null references public.players (id),
  created_at timestamptz not null default now(),
  constraint draws_four_players check (
    team_a_1 not in (team_a_2, team_b_1, team_b_2)
    and team_a_2 not in (team_b_1, team_b_2)
    and team_b_1 <> team_b_2
  ),
  constraint draws_extras_all_or_none check (
    (drive_a is null and drive_b is null and server is null and clause_id is null)
    or (drive_a is not null and drive_b is not null and server is not null)
  ),
  constraint draws_extras_players check (
    drive_a is null
    or (
      drive_a in (team_a_1, team_a_2)
      and drive_b in (team_b_1, team_b_2)
      and server in (team_a_1, team_a_2, team_b_1, team_b_2)
    )
  )
);

-- ---------------------------------------------------------------------------
-- Matches (actas) and their sets.
-- ---------------------------------------------------------------------------
create table public.matches (
  id text primary key default gen_random_uuid()::text,
  number integer not null unique check (number > 0),
  -- Local wall-clock time, no time zone: everyone plays in one place.
  played_at timestamp without time zone not null,
  place_id text not null references public.places (id),
  format text not null check (format in ('full', 'superTiebreak')),
  -- A draw settles at most one match.
  draw_id text unique references public.draws (id),
  team_a_1 text not null references public.players (id),
  team_a_2 text not null references public.players (id),
  team_b_1 text not null references public.players (id),
  team_b_2 text not null references public.players (id),
  clause_id text references public.clauses (id),
  note text check (note is null or length(trim(note)) > 0),
  created_by text not null references public.players (id),
  created_at timestamptz not null default now(),
  constraint matches_four_players check (
    team_a_1 not in (team_a_2, team_b_1, team_b_2)
    and team_a_2 not in (team_b_1, team_b_2)
    and team_b_1 <> team_b_2
  )
);

-- Ranges only: full scoring validity (6–4, 7–6 with tie-break, super tie-break) is the
-- domain's job (src/domain/scoring.ts), checked before every write.
create table public.match_sets (
  match_id text not null references public.matches (id) on delete cascade,
  set_no smallint not null check (set_no between 1 and 3),
  games_a smallint not null check (games_a between 0 and 7),
  games_b smallint not null check (games_b between 0 and 7),
  tiebreak_a smallint check (tiebreak_a >= 0),
  tiebreak_b smallint check (tiebreak_b >= 0),
  primary key (match_id, set_no),
  constraint match_sets_tiebreak_pair check ((tiebreak_a is null) = (tiebreak_b is null))
);

-- A match that settles a draw must have the draw's pairs (either order).
create function public.match_matches_draw() returns trigger
language plpgsql
set search_path = ''
as $$
declare
  d public.draws;
begin
  if new.draw_id is null then
    return new;
  end if;
  select * into d from public.draws where id = new.draw_id;
  if not (
    (array[new.team_a_1, new.team_a_2] @> array[d.team_a_1, d.team_a_2]
      and array[new.team_b_1, new.team_b_2] @> array[d.team_b_1, d.team_b_2])
    or (array[new.team_a_1, new.team_a_2] @> array[d.team_b_1, d.team_b_2]
      and array[new.team_b_1, new.team_b_2] @> array[d.team_a_1, d.team_a_2])
  ) then
    raise exception 'match % does not have the pairs of draw %', new.id, new.draw_id
      using errcode = 'check_violation';
  end if;
  return new;
end;
$$;

create trigger matches_match_draw
before insert or update on public.matches
for each row execute function public.match_matches_draw();

-- ---------------------------------------------------------------------------
-- Access (CLAUDE.md "Permissions"): every signed-in member reads; only the admin writes.
-- ---------------------------------------------------------------------------
create function public.is_admin() returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.players
    where user_id = (select auth.uid()) and role = 'admin'
  );
$$;

revoke execute on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

do $$
declare
  t text;
begin
  foreach t in array array['players', 'places', 'clauses', 'draws', 'matches', 'match_sets']
  loop
    -- Explicit grants: don't rely on the project's "expose new tables" default.
    execute format('revoke all on public.%I from anon, authenticated', t);
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
    execute format('alter table public.%I enable row level security', t);
    execute format(
      'create policy "members read" on public.%I for select to authenticated using (true)', t);
    execute format(
      'create policy "admin inserts" on public.%I for insert to authenticated '
      'with check ((select public.is_admin()))', t);
    execute format(
      'create policy "admin updates" on public.%I for update to authenticated '
      'using ((select public.is_admin())) with check ((select public.is_admin()))', t);
    execute format(
      'create policy "admin deletes" on public.%I for delete to authenticated '
      'using ((select public.is_admin()))', t);
  end loop;
end;
$$;
