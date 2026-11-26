begin;

select set_config('test.user_a', gen_random_uuid()::text, true),
       set_config('test.user_b', gen_random_uuid()::text, true),
       set_config('test.user_c', gen_random_uuid()::text, true);

insert into auth.users (id, aud, role, email, created_at, updated_at)
select id::uuid, 'authenticated', 'authenticated', id || '@invalid.test', now(), now()
from unnest(array[current_setting('test.user_a'), current_setting('test.user_b'), current_setting('test.user_c')]) id;

set local role authenticated;

do $$
declare
    trip uuid;
    invite text;
    replacement text;
    count_visible integer;
    saved_revision bigint;
begin
    perform set_config('request.jwt.claim.sub', current_setting('test.user_a'), true);
    trip := public.create_travel_trip('Test trip');
    invite := public.create_travel_invite(trip);

    perform set_config('request.jwt.claim.sub', current_setting('test.user_b'), true);
    select count(*) into count_visible from public.travel_trip_state where trip_id = trip;
    if count_visible <> 0 then raise exception 'Non-member can see trip'; end if;
    begin
        perform public.save_travel_trip_state(trip, 0, '{}'::jsonb);
        raise exception 'Non-member can save';
    exception when insufficient_privilege then null;
    end;
    begin
        perform public.create_travel_invite(trip);
        raise exception 'Non-owner can invite';
    exception when insufficient_privilege then null;
    end;
    if public.join_travel_trip(invite) <> trip then raise exception 'Invitation failed'; end if;
    select count(*) into count_visible from public.travel_trip_state where trip_id = trip;
    if count_visible <> 1 then raise exception 'Member cannot see trip'; end if;
    saved_revision := public.save_travel_trip_state(trip, 0, '{"tripExpenses":"[]"}'::jsonb);
    if saved_revision <> 1 then raise exception 'Wrong revision'; end if;
    begin
        perform public.save_travel_trip_state(trip, 0, '{}'::jsonb);
        raise exception 'Stale write was accepted';
    exception when serialization_failure then null;
    end;
    begin
        perform public.save_travel_trip_state(trip, 1, '{"tripExpenses":"not json"}'::jsonb);
        raise exception 'Invalid data was accepted';
    exception when invalid_parameter_value then null;
    end;

    perform set_config('request.jwt.claim.sub', current_setting('test.user_a'), true);
    replacement := public.create_travel_invite(trip);
    perform set_config('request.jwt.claim.sub', current_setting('test.user_c'), true);
    begin
        perform public.join_travel_trip(invite);
        raise exception 'Old invite still works';
    exception when invalid_parameter_value then null;
    end;
    if public.join_travel_trip(replacement) <> trip then raise exception 'Replacement invitation failed'; end if;
    if has_function_privilege('anon', 'public.join_travel_trip(text)', 'EXECUTE') then
        raise exception 'Anonymous users can join';
    end if;
    perform set_config('test.trip', trip::text, true);
end;
$$;

reset role;
do $$
begin
    if not exists (
        select 1 from travel_private.trip_invites
        where trip_id = current_setting('test.trip')::uuid
        and expires_at > now() + interval '6 days 23 hours'
        and expires_at <= now() + interval '7 days'
    ) then raise exception 'Invitation expiry is incorrect'; end if;
end;
$$;

rollback;
