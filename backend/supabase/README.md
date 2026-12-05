# Tickets & check-in setup

## 1. Run the database migration (once)
Supabase Dashboard → **SQL Editor** → New query → paste
`migrations/001_tickets_and_checkin.sql` → **Run**.

This:
- adds a unique `ticket_code` (e.g. `TC26-7KQ4MZ`) to every registration, including people who already registered
- adds `checked_in_at` / `checked_in_by`
- locks the `registrations` table so the public can only register (they can no longer read anyone's details)

> Deploy the updated website **right after** running this. The old site inserts into the table directly, and that stops working once the migration runs.

## 1b. Registration rules (run after step 1)
Run `migrations/002_capacity_duplicates_age.sql` the same way. It adds:
- **Capacity:** registration closes at 1900 tickets.
- **Duplicates:** the same phone + same name (or the same email + same name) gets the existing ticket back instead of a new one. Capital letters and extra spaces are ignored, and `+234 803…`, `234803…` and `0803…` count as the same number.
- **Siblings:** a different name on the same phone gets a new ticket, up to 5 tickets per phone number.
- **Age:** only 13 to 19 is accepted, even if someone bypasses the form.

To change a limit, edit the numbers in `registration_settings()` at the top of that file and run it again
(`select 1900, 5, 13, 19` = capacity, tickets per phone, minimum age, maximum age).

## 2. Add registration-desk staff
For each staff member:
1. Dashboard → **Authentication → Users → Add user** (email + password, tick "Auto confirm").
2. SQL Editor:
   ```sql
   insert into public.staff (email) values ('volunteer@example.com');
   ```

Remove someone: `delete from public.staff where email = 'volunteer@example.com';`

## 3. On the day
Staff open **`https://<your-site>/checkin`** on their phone and sign in, then:
- **Start QR scanner** and point the camera at the teen's ticket, or
- type the code into **Enter ticket code**, or
- **search** by name, phone or email if the teen lost their ticket.

Results: **green** = checked in, **amber** = already checked in (possible shared ticket), **red** = not found.
Several desks can scan at the same time, and a ticket can only be checked in once.

The camera only works over **https** (your live Netlify site is fine) or on `localhost`.

## 4. Email tickets (on registration and on check-in)
`migrations/003_email_tickets.sql` makes the database email each teen their ticket (name, QR code, code):
- when they **register** (new registrations only; re-registering just shows the existing ticket on screen)
- when they are **checked in** at the desk ("You're checked in, welcome!" plus the ticket)

Emails go out through [Resend](https://resend.com). One-time setup:
1. Create a Resend account, then **Domains → Add domain** and add the DNS records it shows you
   (a domain you own, e.g. the site's custom domain). Wait until it says *Verified*.
2. **API Keys → Create API key** (permission: *Sending access*). Copy it (`re_...`).
3. In Supabase SQL Editor, save the key in Vault (run once; it is not stored in the website code):
   ```sql
   select vault.create_secret('re_your_key_here', 'resend_api_key');
   ```
   To change it later: `select vault.update_secret((select id from vault.secrets where name = 'resend_api_key'), 're_new_key');`
4. Open `migrations/003_email_tickets.sql`, edit `email_settings()` near the top:
   the **from** address must use your verified domain (e.g. `Teens Connect <tickets@yourdomain.com>`),
   and fill in the event date/time if you want it in the email. Then **Run** the file.
5. Register yourself on the site with your own email to test.

> **Sending limits:** Resend's free plan allows 100 emails a day / 3,000 a month. Every registration and every
> check-in is one email, so with hundreds of teens (and up to 1,900 check-ins on the day) you'll need a paid plan
> for that month, or set `enabled` to `false` in `email_settings()` to turn emails off (e.g. on the day).
> If emails fail, registration and check-in still work as normal.

Check what was sent:
```sql
-- Latest emails, with Resend's reply (status 200 = accepted; replies are kept ~6 hours)
select e.sent_at, e.kind, e.email, e.note, r.status_code, r.content
from public.ticket_emails e
left join net._http_response r on r.id = e.request_id
order by e.sent_at desc limit 50;
```

Re-send someone's ticket by hand:
```sql
select public.send_ticket_email(r, 'registered') from public.registrations r where ticket_code = 'TC26-XXXXXX';
```

## Useful queries
```sql
-- Everyone, with check-in status
select ticket_code, full_name, phone, email, age, gender, checked_in_at
from public.registrations order by full_name;

-- Undo a mistaken check-in
update public.registrations set checked_in_at = null, checked_in_by = null
where ticket_code = 'TC26-XXXXXX';
```
