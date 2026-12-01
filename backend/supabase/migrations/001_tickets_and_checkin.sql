-- =====================================================================
-- Teens Connect: tickets, QR codes and day-of check-in
-- Run this once in Supabase Dashboard -> SQL Editor -> New query -> Run.
-- It is safe to run more than once.
-- =====================================================================

create extension if not exists pgcrypto with schema extensions;

-- ---------------------------------------------------------------------
-- 1. Make sure the registrations table exists and has the new columns
-- ---------------------------------------------------------------------
create table if not exists public.registrations (
    id          bigint generated always as identity primary key,
    created_at  timestamptz not null default now(),
    full_name   text not null,
    email       text not null,
    phone       text not null,
    age         int,
    gender      text
);

alter table public.registrations add column if not exists ticket_code     text;
alter table public.registrations add column if not exists checked_in_at   timestamptz;
alter table public.registrations add column if not exists checked_in_by   text;

-- ---------------------------------------------------------------------
-- 2. Ticket code generator: TC26-XXXXXX (no 0/O/1/I/L to avoid mix-ups)
-- ---------------------------------------------------------------------
create or replace function public.generate_ticket_code()
returns text
language plpgsql
volatile
set search_path = public, extensions
as $$
declare
    alphabet constant text := 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
    bytes bytea;
    code  text;
begin
    loop
        bytes := gen_random_bytes(6);
        code := 'TC26-';
        for i in 0..5 loop
            code := code || substr(alphabet, (get_byte(bytes, i) % length(alphabet)) + 1, 1);
        end loop;
        exit when not exists (select 1 from public.registrations r where r.ticket_code = code);
    end loop;
    return code;
end;
$$;

-- Back-fill anyone who registered before this migration
update public.registrations
set ticket_code = public.generate_ticket_code()
where ticket_code is null;

alter table public.registrations alter column ticket_code set default public.generate_ticket_code();
alter table public.registrations alter column ticket_code set not null;

create unique index if not exists registrations_ticket_code_key
    on public.registrations (ticket_code);
create index if not exists registrations_email_name_idx
    on public.registrations (lower(email), lower(full_name));

-- ---------------------------------------------------------------------
-- 3. Staff list: only these emails can use the check-in page.
--    Add staff with:  insert into public.staff (email) values ('someone@example.com');
--    (They also need a login: Dashboard -> Authentication -> Users -> Add user)
-- ---------------------------------------------------------------------
create table if not exists public.staff (
    email      text primary key,
    added_at   timestamptz not null default now()
);

create or replace function public.is_staff()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
    select exists (
        select 1 from public.staff s
        where lower(s.email) = lower(coalesce(auth.jwt() ->> 'email', ''))
    );
$$;

-- ---------------------------------------------------------------------
-- 4. Lock the tables down. The website talks to them ONLY through the
--    functions below, so teens' personal details are never readable
--    by the public.
-- ---------------------------------------------------------------------
alter table public.registrations enable row level security;
alter table public.staff         enable row level security;

revoke all on public.registrations from anon, authenticated;
revoke all on public.staff         from anon, authenticated;

-- ---------------------------------------------------------------------
-- 5. Public: register and receive a ticket code
--    Registering again with the same name + email returns the same ticket
--    (handy for anyone who lost theirs) instead of creating a duplicate.
-- ---------------------------------------------------------------------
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
    v_name  text := btrim(regexp_replace(coalesce(p_full_name, ''), '\s+', ' ', 'g'));
    v_email text := lower(btrim(coalesce(p_email, '')));
    v_phone text := btrim(coalesce(p_phone, ''));
    v_row   public.registrations;
begin
    if length(v_name) < 2 or length(v_name) > 120 then
        raise exception 'Please enter your full name.';
    end if;
    if v_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' or length(v_email) > 200 then
        raise exception 'Please enter a valid email address.';
    end if;
    if length(v_phone) < 7 or length(v_phone) > 25 then
        raise exception 'Please enter a valid phone number.';
    end if;
    if p_age is null or p_age < 10 or p_age > 25 then
        raise exception 'Please enter a valid age.';
    end if;
    if p_gender not in ('male', 'female') then
        raise exception 'Please select a gender.';
    end if;

    select * into v_row
    from public.registrations r
    where lower(r.email) = v_email and lower(r.full_name) = lower(v_name)
    limit 1;

    if found then
        return json_build_object(
            'ticket_code', v_row.ticket_code,
            'full_name', v_row.full_name,
            'already_registered', true
        );
    end if;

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

-- ---------------------------------------------------------------------
-- 6. Staff: check someone in by ticket code (from QR scan or typed)
--    Returns status: 'checked_in' | 'already_checked_in' | 'not_found'
-- ---------------------------------------------------------------------
create or replace function public.check_in(p_code text)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
    v_code text := upper(regexp_replace(coalesce(p_code, ''), '[^A-Za-z0-9]', '', 'g'));
    v_row  public.registrations;
begin
    if not public.is_staff() then
        raise exception 'Not authorised. Only registration staff can check people in.';
    end if;

    -- Accept "TC26-ABC123", "tc26abc123" or just "ABC123"
    if v_code like 'TC26%' then
        v_code := substr(v_code, 5);
    end if;
    v_code := 'TC26-' || v_code;

    -- Atomic: only the first scan wins, even if two desks scan at once
    update public.registrations
    set checked_in_at = now(),
        checked_in_by = auth.jwt() ->> 'email'
    where ticket_code = v_code and checked_in_at is null
    returning * into v_row;

    if found then
        return json_build_object(
            'status', 'checked_in',
            'ticket_code', v_row.ticket_code,
            'full_name', v_row.full_name,
            'age', v_row.age,
            'gender', v_row.gender,
            'phone', v_row.phone,
            'checked_in_at', v_row.checked_in_at
        );
    end if;

    select * into v_row from public.registrations where ticket_code = v_code;

    if found then
        return json_build_object(
            'status', 'already_checked_in',
            'ticket_code', v_row.ticket_code,
            'full_name', v_row.full_name,
            'age', v_row.age,
            'gender', v_row.gender,
            'phone', v_row.phone,
            'checked_in_at', v_row.checked_in_at,
            'checked_in_by', v_row.checked_in_by
        );
    end if;

    return json_build_object('status', 'not_found', 'ticket_code', v_code);
end;
$$;

-- ---------------------------------------------------------------------
-- 7. Staff: look someone up by name / phone / email / code
--    (for teens who forgot or lost their ticket)
-- ---------------------------------------------------------------------
create or replace function public.search_registrations(p_query text)
returns table (
    ticket_code   text,
    full_name     text,
    email         text,
    phone         text,
    age           int,
    checked_in_at timestamptz
)
language plpgsql
stable
security definer
set search_path = public
as $$
declare
    q text := btrim(coalesce(p_query, ''));
begin
    if not public.is_staff() then
        raise exception 'Not authorised.';
    end if;
    if length(q) < 2 then
        return;
    end if;

    return query
    select r.ticket_code, r.full_name, r.email, r.phone, r.age, r.checked_in_at
    from public.registrations r
    where r.full_name   ilike '%' || q || '%'
       or r.email       ilike '%' || q || '%'
       or r.phone       ilike '%' || q || '%'
       or r.ticket_code ilike '%' || q || '%'
    order by r.full_name
    limit 20;
end;
$$;

-- ---------------------------------------------------------------------
-- 8. Staff: live counts for the check-in dashboard
-- ---------------------------------------------------------------------
create or replace function public.checkin_stats()
returns json
language plpgsql
stable
security definer
set search_path = public
as $$
begin
    if not public.is_staff() then
        raise exception 'Not authorised.';
    end if;
    return (
        select json_build_object(
            'registered', count(*),
            'checked_in', count(*) filter (where checked_in_at is not null)
        )
        from public.registrations
    );
end;
$$;

-- ---------------------------------------------------------------------
-- 9. Who may call what
-- ---------------------------------------------------------------------
revoke all on function public.generate_ticket_code()                       from public, anon, authenticated;
revoke all on function public.register_attendee(text, text, text, int, text) from public;
revoke all on function public.check_in(text)                                from public;
revoke all on function public.search_registrations(text)                    from public;
revoke all on function public.checkin_stats()                               from public;
revoke all on function public.is_staff()                                    from public;

grant execute on function public.register_attendee(text, text, text, int, text) to anon, authenticated;
grant execute on function public.check_in(text)                                to authenticated;
grant execute on function public.search_registrations(text)                    to authenticated;
grant execute on function public.checkin_stats()                               to authenticated;
grant execute on function public.is_staff()                                    to authenticated;
