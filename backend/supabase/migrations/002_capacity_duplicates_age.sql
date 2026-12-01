-- =====================================================================
-- Teens Connect: registration rules
--   * Hall capacity: at most 5000 tickets
--   * Duplicates: same phone + same name returns the existing ticket
--     (also still same email + same name)
--   * At most 5 tickets per phone number (siblings sharing a parent's phone)
--   * Age must be 13-19, matching the form
-- Run in Supabase Dashboard -> SQL Editor -> New query -> Run.
-- Requires 001_tickets_and_checkin.sql. Safe to run more than once.
-- =====================================================================

-- Settings in one place, so they're easy to change later
create or replace function public.registration_settings()
returns table (capacity int, max_per_phone int, min_age int, max_age int)
language sql
immutable
as $$ select 5000, 5, 13, 19 $$;

-- "+234 803 123 4567", "2348031234567" and "0803-123-4567" all become "08031234567"
create or replace function public.normalize_phone(p text)
returns text
language sql
immutable
as $$
    select case
        when d ~ '^234[0-9]{10}$' then '0' || substr(d, 4)
        when d ~ '^[1-9][0-9]{9}$' then '0' || d      -- number typed without its leading 0
        else d
    end
    from (select regexp_replace(coalesce(p, ''), '[^0-9]', '', 'g') as d) s
$$;

-- "  John   DOE " becomes "john doe"
create or replace function public.normalize_name(p text)
returns text
language sql
immutable
as $$ select lower(btrim(regexp_replace(coalesce(p, ''), '\s+', ' ', 'g'))) $$;

create index if not exists registrations_phone_norm_idx
    on public.registrations (public.normalize_phone(phone));

create or replace function public.register_attendee(
    p_full_name text,
    p_email     text,
    p_phone     text,
    p_age       int,
    p_gender    text
)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
    cfg     record;
    v_name  text := btrim(regexp_replace(coalesce(p_full_name, ''), '\s+', ' ', 'g'));
    v_email text := lower(btrim(coalesce(p_email, '')));
    v_phone text := public.normalize_phone(p_phone);
    v_row   public.registrations;
    v_count int;
begin
    select * into cfg from public.registration_settings();

    -- ---- Validate input ----
    if length(v_name) < 2 or length(v_name) > 120 then
        raise exception 'Please enter your full name.';
    end if;
    if v_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' or length(v_email) > 200 then
        raise exception 'Please enter a valid email address.';
    end if;
    if length(v_phone) < 10 or length(v_phone) > 15 then
        raise exception 'Please enter a valid phone number.';
    end if;
    if p_age is null or p_age < cfg.min_age or p_age > cfg.max_age then
        raise exception 'Teens Connect is for ages % to %.', cfg.min_age, cfg.max_age;
    end if;
    if p_gender is null or p_gender not in ('male', 'female') then
        raise exception 'Please select a gender.';
    end if;

    -- One registration at a time, so two people can't both take the last seat
    -- or create the same duplicate in the same instant
    perform pg_advisory_xact_lock(hashtext('teens_connect_register'));

    -- ---- Already registered? Give them their existing ticket ----
    select * into v_row
    from public.registrations r
    where public.normalize_name(r.full_name) = public.normalize_name(v_name)
      and (public.normalize_phone(r.phone) = v_phone or lower(r.email) = v_email)
    order by r.created_at
    limit 1;

    if found then
        return json_build_object(
            'ticket_code', v_row.ticket_code,
            'full_name', v_row.full_name,
            'already_registered', true
        );
    end if;

    -- ---- Limits ----
    select count(*) into v_count
    from public.registrations r
    where public.normalize_phone(r.phone) = v_phone;
    if v_count >= cfg.max_per_phone then
        raise exception 'This phone number already has % tickets, the maximum. Please use a different phone number.', cfg.max_per_phone;
    end if;

    select count(*) into v_count from public.registrations;
    if v_count >= cfg.capacity then
        raise exception 'Sorry, registration is full. All % tickets have been taken.', cfg.capacity;
    end if;

    -- ---- New ticket ----
    insert into public.registrations (full_name, email, phone, age, gender)
    values (v_name, v_email, v_phone, p_age, p_gender)
    returning * into v_row;

    return json_build_object(
        'ticket_code', v_row.ticket_code,
        'full_name', v_row.full_name,
        'already_registered', false
    );
end;
$$;

-- Helpers are internal only; register_attendee keeps its public grant from 001
revoke all on function public.registration_settings() from public, anon, authenticated;
revoke all on function public.normalize_phone(text)   from public, anon, authenticated;
revoke all on function public.normalize_name(text)    from public, anon, authenticated;
grant execute on function public.register_attendee(text, text, text, int, text) to anon, authenticated;
