create table public.rooms(
  code text primary key,
  p1 text not null, p2 text,
  t1 uuid not null, t2 uuid,
  board int[] not null default array_fill(0,array[42]),
  moves int[] not null default '{}',
  line int[] not null default '{}',
  scores int[] not null default '{0,0}',
  rematch boolean[] not null default '{f,f}',
  turn int not null default 1,
  winner int not null default 0,
  games int not null default 0,
  status text not null default 'waiting' check(status in('waiting','playing','done')),
  version int not null default 0,
  started_at timestamptz,
  updated_at timestamptz not null default now()
);
create table public.matches(
  id bigint generated always as identity primary key,
  room_code text not null, player1 text not null, player2 text not null,
  winner int not null, board int[] not null, moves int[] not null,
  started_at timestamptz, ended_at timestamptz not null default now()
);
create index on public.rooms(updated_at);
-- RLS with no policies: only the server can read or write.
alter table public.rooms enable row level security;
alter table public.matches enable row level security;
grant all on public.rooms, public.matches to service_role;
