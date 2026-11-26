begin;

create table public.travel_trips (
    id uuid primary key default gen_random_uuid(),
    owner_id uuid not null references auth.users(id) on delete cascade,
    title text not null check (char_length(trim(title)) between 1 and 100),
    created_at timestamptz not null default now()
);

create table public.travel_trip_members (
    trip_id uuid not null references public.travel_trips(id) on delete cascade,
    user_id uuid not null references auth.users(id) on delete cascade,
    joined_at timestamptz not null default now(),
    primary key (trip_id, user_id)
);

create table public.travel_trip_state (
    trip_id uuid primary key references public.travel_trips(id) on delete cascade,
    revision bigint not null default 0,
    data jsonb not null default '{}'::jsonb,
    check (jsonb_typeof(data) = 'object' and pg_column_size(data) <= 1048576)
);

create table travel_private.trip_invites (
    trip_id uuid primary key references public.travel_trips(id) on delete cascade,
    token_hash bytea not null unique,
    expires_at timestamptz not null
);
revoke all on travel_private.trip_invites from public, anon, authenticated;

alter table public.travel_trips enable row level security;
alter table public.travel_trip_members enable row level security;
alter table public.travel_trip_state enable row level security;
revoke all on public.travel_trips, public.travel_trip_members, public.travel_trip_state from public, anon, authenticated;
grant select on public.travel_trips, public.travel_trip_members, public.travel_trip_state to authenticated;

create function public.is_travel_trip_member(target_trip uuid)
returns boolean language sql stable security definer set search_path = ''
as $$
    select exists (
        select 1 from public.travel_trip_members
        where trip_id = target_trip and user_id = auth.uid()
    );
$$;
revoke all on function public.is_travel_trip_member(uuid) from public, anon;
grant execute on function public.is_travel_trip_member(uuid) to authenticated;

create policy travel_trips_member_read on public.travel_trips for select to authenticated
    using (public.is_travel_trip_member(id));
create policy travel_members_member_read on public.travel_trip_members for select to authenticated
    using (public.is_travel_trip_member(trip_id));
create policy travel_state_member_read on public.travel_trip_state for select to authenticated
    using (public.is_travel_trip_member(trip_id));

create function public.create_travel_trip(trip_title text)
returns uuid language plpgsql security definer set search_path = ''
as $$
declare
    caller uuid := auth.uid();
    new_trip uuid;
begin
    if caller is null then raise exception 'Authentication required' using errcode = '42501'; end if;
    if trip_title is null or char_length(trim(trip_title)) not between 1 and 100 then
        raise exception 'Trip name must be between 1 and 100 characters' using errcode = '22023';
    end if;
    insert into public.travel_trips (owner_id, title) values (caller, trim(trip_title)) returning id into new_trip;
    insert into public.travel_trip_members (trip_id, user_id) values (new_trip, caller);
    insert into public.travel_trip_state (trip_id) values (new_trip);
    return new_trip;
end;
$$;

create function public.save_travel_trip_state(target_trip uuid, expected_revision bigint, next_data jsonb)
returns bigint language plpgsql security definer set search_path = ''
as $$
declare
    new_revision bigint;
begin
    if not public.is_travel_trip_member(target_trip) then
        raise exception 'Not a trip member' using errcode = '42501';
    end if;
    if next_data is null or jsonb_typeof(next_data) <> 'object' or pg_column_size(next_data) > 1048576 then
        raise exception 'Invalid trip data or data exceeds 1 MB' using errcode = '22023';
    end if;
    update public.travel_trip_state
    set data = next_data, revision = revision + 1
    where trip_id = target_trip and revision = expected_revision
    returning revision into new_revision;
    if new_revision is null then
        raise exception 'TRIP_CONFLICT: this trip was changed by another member' using errcode = '40001';
    end if;
    return new_revision;
end;
$$;

create function public.create_travel_invite(target_trip uuid)
returns text language plpgsql security definer set search_path = ''
as $$
declare
    token text;
begin
    if not exists (
        select 1 from public.travel_trips where id = target_trip and owner_id = auth.uid()
    ) then
        raise exception 'Only the trip owner can create an invitation' using errcode = '42501';
    end if;
    token := encode(extensions.gen_random_bytes(32), 'hex');
    insert into travel_private.trip_invites (trip_id, token_hash, expires_at)
    values (target_trip, extensions.digest(token, 'sha256'), now() + interval '7 days')
    on conflict (trip_id) do update
        set token_hash = excluded.token_hash, expires_at = excluded.expires_at;
    return token;
end;
$$;

create function public.join_travel_trip(invite_token text)
returns uuid language plpgsql security definer set search_path = ''
as $$
declare
    caller uuid := auth.uid();
    target_trip uuid;
begin
    if caller is null then raise exception 'Authentication required' using errcode = '42501'; end if;
    if invite_token is null or invite_token !~ '^[0-9a-f]{64}$' then
        raise exception 'Invalid or expired invitation' using errcode = '22023';
    end if;
    select trip_id into target_trip from travel_private.trip_invites
    where token_hash = extensions.digest(invite_token, 'sha256') and expires_at > now();
    if target_trip is null then
        raise exception 'Invalid or expired invitation' using errcode = '22023';
    end if;
    insert into public.travel_trip_members (trip_id, user_id) values (target_trip, caller)
    on conflict (trip_id, user_id) do nothing;
    return target_trip;
end;
$$;

revoke all on function public.create_travel_trip(text), public.save_travel_trip_state(uuid, bigint, jsonb),
    public.create_travel_invite(uuid), public.join_travel_trip(text) from public, anon;
grant execute on function public.create_travel_trip(text), public.save_travel_trip_state(uuid, bigint, jsonb),
    public.create_travel_invite(uuid), public.join_travel_trip(text) to authenticated;

commit;
