begin;

create or replace function public.save_travel_trip_state(target_trip uuid, expected_revision bigint, next_data jsonb)
returns bigint language plpgsql security definer set search_path = ''
as $$
declare
    new_revision bigint;
    field record;
    parsed jsonb;
begin
    if not public.is_travel_trip_member(target_trip) then
        raise exception 'Not a trip member' using errcode = '42501';
    end if;
    if next_data is null or jsonb_typeof(next_data) <> 'object' or octet_length(next_data::text) > 1048576 then
        raise exception 'Invalid trip data or data exceeds 1 MB' using errcode = '22023';
    end if;
    for field in select key, value from jsonb_each(next_data) loop
        if field.key not in ('tripStartDate', 'tripEndDate', 'tripStartLoc', 'tripEndLoc',
            'tripSpots', 'tripExpenses', 'savedAttractions', 'tripRefLinks') or jsonb_typeof(field.value) <> 'string' then
            raise exception 'Unsupported trip data' using errcode = '22023';
        end if;
        if field.key in ('tripSpots', 'tripExpenses', 'savedAttractions', 'tripRefLinks') then
            begin
                parsed := (next_data ->> field.key)::jsonb;
            exception when invalid_text_representation then
                raise exception 'Invalid trip data format' using errcode = '22023';
            end;
            if (field.key = 'tripSpots' and jsonb_typeof(parsed) <> 'object')
                or (field.key <> 'tripSpots' and jsonb_typeof(parsed) <> 'array') then
                raise exception 'Invalid trip data format' using errcode = '22023';
            end if;
        end if;
    end loop;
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

commit;
