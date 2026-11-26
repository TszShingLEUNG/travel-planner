create schema if not exists travel_private;
revoke all on schema travel_private from public, anon, authenticated;

create table if not exists travel_private.map_quota (
    scope text not null,
    bucket timestamptz not null,
    requests integer not null check (requests > 0),
    primary key (scope, bucket)
);

create or replace function public.consume_map_quota()
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
    caller uuid := auth.uid();
    user_requests integer;
    global_requests integer;
    hour_bucket timestamptz := date_trunc('hour', now());
    day_bucket timestamptz := date_trunc('day', now() at time zone 'UTC') at time zone 'UTC';
begin
    if caller is null then
        raise exception 'Authentication required' using errcode = '42501';
    end if;

    delete from travel_private.map_quota where bucket < now() - interval '3 days';

    insert into travel_private.map_quota as quota (scope, bucket, requests)
    values ('user:' || caller::text, hour_bucket, 1)
    on conflict (scope, bucket)
    do update set requests = quota.requests + 1
    returning requests into user_requests;
    if user_requests > 100 then
        return false;
    end if;

    insert into travel_private.map_quota as quota (scope, bucket, requests)
    values ('global', day_bucket, 1)
    on conflict (scope, bucket)
    do update set requests = quota.requests + 1
    returning requests into global_requests;
    return global_requests <= 1000;
end;
$$;

revoke all on function public.consume_map_quota() from public, anon;
grant execute on function public.consume_map_quota() to authenticated;
