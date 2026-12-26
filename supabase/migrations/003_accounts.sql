create table public.profiles(
  id uuid primary key references auth.users on delete cascade,
  username text not null, avatar text, created_at timestamptz not null default now());
create function public.new_profile() returns trigger language plpgsql security definer set search_path='' as $$
begin
  insert into public.profiles(id,username) values(new.id, left(coalesce(new.raw_user_meta_data->>'username','Player'),14));
  return new;
end $$;
create trigger on_signup after insert on auth.users for each row execute function public.new_profile();

alter table public.rooms add column id uuid not null default gen_random_uuid() unique,
  add column u1 uuid references public.profiles, add column u2 uuid references public.profiles;
alter table public.matches add column match_type text not null default 'online', add column status text not null default 'finished',
  add column player1_id uuid references public.profiles, add column player2_id uuid references public.profiles;

drop view if exists public.moves;
create table public.moves(
  id bigint generated always as identity primary key,
  room_code text not null, game int not null, move_number int not null check(move_number between 1 and 42),
  player int not null check(player in(1,2)), player_id uuid references public.profiles,
  selected_column int not null check(selected_column between 0 and 6), created_at timestamptz not null default now());
create index on public.moves(room_code,game,move_number);

create table public.results(
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles on delete cascade,
  mode text not null check(mode in('ai','local','online')), level text, names text[] not null,
  winner int not null check(winner between 0 and 2), seat int not null default 1,
  seconds int not null default 0, created_at timestamptz not null default now());
create index on public.results(user_id,created_at desc);

create view public.player_statistics with (security_invoker=true) as
select user_id, count(*) as total_matches,
  count(*) filter(where winner=seat) as wins,
  count(*) filter(where winner<>0 and winner<>seat) as losses,
  count(*) filter(where winner=0) as draws,
  round(100.0*count(*) filter(where winner=seat)/count(*),1) as win_rate
from public.results group by user_id;

alter table public.profiles enable row level security;
alter table public.moves enable row level security;
alter table public.results enable row level security;
create policy read_own on public.profiles for select to authenticated using(id=auth.uid());
create policy edit_own on public.profiles for update to authenticated using(id=auth.uid()) with check(id=auth.uid());
create policy read_own on public.results for select to authenticated using(user_id=auth.uid());
create policy add_own on public.results for insert to authenticated with check(user_id=auth.uid() and mode<>'online');
grant select, update(username,avatar) on public.profiles to authenticated;
grant select, insert on public.results to authenticated;
grant select on public.player_statistics to authenticated;
grant all on public.profiles, public.moves, public.results to service_role;
