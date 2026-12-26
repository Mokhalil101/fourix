create view public.moves with (security_invoker = true) as
select m.id as match_id, t.n as move_number, t.col as selected_column,
  case when t.n % 2 = 1 then 'first' else 'second' end as turn_order
from public.matches m, unnest(m.moves) with ordinality as t(col, n);
grant select on public.moves to service_role;
