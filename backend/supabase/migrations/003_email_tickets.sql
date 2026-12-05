-- =====================================================================
-- Teens Connect: email the ticket to the teen
--   * when they register   (new registrations only, not repeat sign-ups)
--   * when they are checked in at the desk
-- Emails are sent by the database itself (pg_net -> Resend API), so they
-- go out no matter which page or device did the registering/check-in.
--
-- Before running, do the one-time setup in backend/supabase/README.md
-- (step 4): Resend account, verified domain, API key saved in Vault.
-- Run in Supabase Dashboard -> SQL Editor -> New query -> Run.
-- Requires 001 and 002. Safe to run more than once.
-- =====================================================================

create extension if not exists pg_net with schema extensions;

-- ---------------------------------------------------------------------
-- 1. Email settings: edit these, then run this file again
-- ---------------------------------------------------------------------
create or replace function public.email_settings()
returns table (
    enabled     boolean,  -- set to false to stop all ticket emails
    from_email  text,     -- must be on a domain you verified in Resend
    reply_to    text,     -- where replies go ('' for none)
    event_when  text,     -- shown in the email ('' to hide)
    event_where text
)
language sql
immutable
as $$
    select
        true,
        'Teens Connect <tickets@teensconnect.com.ng>',
        '',
        'Thursday, 12 August 2027, 9:00 AM',
        'Lemaco Hall, Plot 24/26 Ada-George Road, Port Harcourt'
$$;

-- ---------------------------------------------------------------------
-- 2. Log of every email request (to see what was sent / what failed)
-- ---------------------------------------------------------------------
create table if not exists public.ticket_emails (
    id              bigint generated always as identity primary key,
    sent_at         timestamptz not null default now(),
    ticket_code     text,
    kind            text not null,       -- 'registered' | 'checked_in'
    email           text not null,
    request_id      bigint,              -- pg_net request id (null = not sent, see note)
    note            text
);
-- Earlier version of this file used registrations.id, which not every
-- registrations table has. Ticket codes are unique, so use those.
alter table public.ticket_emails add column if not exists ticket_code text;
alter table public.ticket_emails drop column if exists registration_id;
alter table public.ticket_emails enable row level security;
revoke all on public.ticket_emails from anon, authenticated;

-- ---------------------------------------------------------------------
-- 3. Helpers
-- ---------------------------------------------------------------------
create or replace function public.html_escape(p text)
returns text
language sql
immutable
as $$
    select replace(replace(replace(replace(replace(coalesce(p, ''),
        '&', '&amp;'), '<', '&lt;'), '>', '&gt;'), '"', '&quot;'), '''', '&#39;')
$$;

-- Builds the ticket email and queues it. Never raises: a mail problem
-- must not stop someone registering or being checked in.
create or replace function public.send_ticket_email(p_reg public.registrations, p_kind text)
returns void
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
    cfg      record;
    v_key    text;
    v_name   text := public.html_escape(p_reg.full_name);
    v_code   text := public.html_escape(p_reg.ticket_code);
    v_qr     text := 'https://api.qrserver.com/v1/create-qr-code/?size=360x360&margin=8&data='
                     || p_reg.ticket_code;
    v_subject text;
    v_intro   text;
    v_html    text;
    v_body    jsonb;
    v_req     bigint;
begin
    select * into cfg from public.email_settings();
    if not cfg.enabled then
        return;
    end if;

    select decrypted_secret into v_key
    from vault.decrypted_secrets where name = 'resend_api_key' limit 1;

    if v_key is null or v_key = '' then
        insert into public.ticket_emails (ticket_code, kind, email, note)
        values (p_reg.ticket_code, p_kind, p_reg.email, 'skipped: resend_api_key not set in Vault');
        return;
    end if;

    if p_kind = 'checked_in' then
        v_subject := 'You''re checked in! Welcome to Teens Connect 2026';
        v_intro   := 'You''ve been checked in at the registration desk'
                     || coalesce(' at ' || to_char(p_reg.checked_in_at at time zone 'Africa/Lagos', 'HH12:MI AM'), '')
                     || '. Welcome! Here''s a copy of your ticket. Keep it on your phone in case you need it again today.';
    else
        v_subject := 'Your Teens Connect 2026 ticket: ' || p_reg.ticket_code;
        v_intro   := 'You''re registered! Below is your free ticket. Show the QR code (or tell us the code) '
                     || 'at the registration desk on the day.';
    end if;

    v_html :=
        '<div style="margin:0;padding:24px 12px;background:#f3f4f6;font-family:Arial,Helvetica,sans-serif">'
     || '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;margin:0 auto;background:#ffffff;border-radius:16px;overflow:hidden">'
     || '<tr><td style="background:#14532d;padding:24px;text-align:center;border-bottom:6px solid #f97316">'
     ||   '<div style="color:#ffffff;font-size:26px;font-weight:900;letter-spacing:0.5px">TEENS CONNECT 2026</div>'
     ||   '<div style="color:#bbf7d0;font-size:13px;font-weight:bold;letter-spacing:2px;margin-top:6px">ADMIT ONE &middot; FREE TICKET</div>'
     || '</td></tr>'
     || '<tr><td style="padding:24px;text-align:center;color:#111827">'
     ||   '<p style="font-size:16px;margin:0 0 8px">Hi ' || v_name || ',</p>'
     ||   '<p style="font-size:15px;line-height:1.5;color:#4b5563;margin:0 0 20px">' || v_intro || '</p>'
     ||   '<div style="font-size:22px;font-weight:800;margin-bottom:12px">' || v_name || '</div>'
     ||   '<img src="' || v_qr || '" width="240" height="240" alt="QR code for ticket ' || v_code || '" style="display:block;margin:0 auto;border:1px solid #e5e7eb;border-radius:12px">'
     ||   '<div style="font-size:12px;color:#6b7280;font-weight:bold;letter-spacing:2px;margin-top:16px">YOUR TICKET CODE</div>'
     ||   '<div style="font-family:Consolas,Menlo,monospace;font-size:32px;font-weight:900;color:#166534;letter-spacing:2px">' || v_code || '</div>'
     ||   case when cfg.event_when <> '' then
            '<p style="font-size:14px;color:#374151;margin:20px 0 0"><b>When:</b> ' || public.html_escape(cfg.event_when) || '</p>'
          else '' end
     ||   case when cfg.event_where <> '' then
            '<p style="font-size:14px;color:#374151;margin:6px 0 0"><b>Where:</b> ' || public.html_escape(cfg.event_where) || '</p>'
          else '' end
     || '</td></tr>'
     || '<tr><td style="padding:16px 24px 24px;text-align:center;font-size:12px;color:#9ca3af">'
     ||   'If the QR code doesn''t show, just give the code above at the desk.'
     || '</td></tr>'
     || '</table></div>';

    v_body := jsonb_build_object(
        'from',    cfg.from_email,
        'to',      jsonb_build_array(p_reg.email),
        'subject', v_subject,
        'html',    v_html
    );
    if cfg.reply_to <> '' then
        v_body := v_body || jsonb_build_object('reply_to', cfg.reply_to);
    end if;

    -- Queued now, sent right after the registration/check-in commits
    v_req := net.http_post(
        url     := 'https://api.resend.com/emails',
        body    := v_body,
        headers := jsonb_build_object(
            'Content-Type',  'application/json',
            'Authorization', 'Bearer ' || v_key
        ),
        timeout_milliseconds := 10000
    );

    insert into public.ticket_emails (ticket_code, kind, email, request_id)
    values (p_reg.ticket_code, p_kind, p_reg.email, v_req);
exception when others then
    -- Log and carry on; the registration / check-in still succeeds
    raise warning 'Ticket email failed for %: %', p_reg.ticket_code, sqlerrm;
    begin
        insert into public.ticket_emails (ticket_code, kind, email, note)
        values (p_reg.ticket_code, p_kind, coalesce(p_reg.email, ''), 'error: ' || sqlerrm);
    exception when others then
        raise warning 'Could not log ticket email failure: %', sqlerrm;
    end;
end;
$$;

-- ---------------------------------------------------------------------
-- 4. Triggers: new registration, and first check-in
-- ---------------------------------------------------------------------
create or replace function public.ticket_email_trigger()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
    if tg_op = 'INSERT' then
        perform public.send_ticket_email(new, 'registered');
    elsif new.checked_in_at is not null and old.checked_in_at is null then
        perform public.send_ticket_email(new, 'checked_in');
    end if;
    return null;
end;
$$;

drop trigger if exists registrations_email_on_register on public.registrations;
create trigger registrations_email_on_register
    after insert on public.registrations
    for each row execute function public.ticket_email_trigger();

drop trigger if exists registrations_email_on_checkin on public.registrations;
create trigger registrations_email_on_checkin
    after update of checked_in_at on public.registrations
    for each row execute function public.ticket_email_trigger();

-- ---------------------------------------------------------------------
-- 5. Internal only
-- ---------------------------------------------------------------------
revoke all on function public.email_settings()                                from public, anon, authenticated;
revoke all on function public.html_escape(text)                               from public, anon, authenticated;
revoke all on function public.send_ticket_email(public.registrations, text)   from public, anon, authenticated;
revoke all on function public.ticket_email_trigger()                          from public, anon, authenticated;
