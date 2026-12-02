begin;

create table travel_private.planner_daily_quota (
    kind text not null check (kind in ('ai', 'places')),
    day date not null,
    requests integer not null check (requests > 0),
    primary key (kind, day)
);
revoke all on travel_private.planner_daily_quota from public, anon, authenticated;

create function public.consume_planner_quota(request_kind text)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
    today date := (now() at time zone 'Asia/Hong_Kong')::date;
    maximum integer;
    consumed integer;
begin
    maximum := case request_kind when 'ai' then 20 when 'places' then 30 else null end;
    if maximum is null then
        raise exception 'Unsupported planner quota' using errcode = '22023';
    end if;

    insert into travel_private.planner_daily_quota as quota (kind, day, requests)
    values (request_kind, today, 1)
    on conflict (kind, day) do update
        set requests = quota.requests + 1
        where quota.requests < maximum
    returning requests into consumed;
    return consumed is not null;
end;
$$;
revoke all on function public.consume_planner_quota(text) from public, anon, authenticated;
grant execute on function public.consume_planner_quota(text) to service_role;

commit;
