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
- **Capacity:** registration closes at 5000 tickets.
- **Duplicates:** the same phone + same name (or the same email + same name) gets the existing ticket back instead of a new one. Capital letters and extra spaces are ignored, and `+234 803…`, `234803…` and `0803…` count as the same number.
- **Siblings:** a different name on the same phone gets a new ticket, up to 5 tickets per phone number.
- **Age:** only 13 to 19 is accepted, even if someone bypasses the form.

To change a limit, edit the numbers in `registration_settings()` at the top of that file and run it again
(`select 5000, 5, 13, 19` = capacity, tickets per phone, minimum age, maximum age).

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

## Useful queries
```sql
-- Everyone, with check-in status
select ticket_code, full_name, phone, email, age, gender, checked_in_at
from public.registrations order by full_name;

-- Undo a mistaken check-in
update public.registrations set checked_in_at = null, checked_in_by = null
where ticket_code = 'TC26-XXXXXX';
```
