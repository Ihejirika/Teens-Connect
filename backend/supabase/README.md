# Tickets & check-in setup

## 1. Run the database migration (once)
Supabase Dashboard → **SQL Editor** → New query → paste
`migrations/001_tickets_and_checkin.sql` → **Run**.

This:
- adds a unique `ticket_code` (e.g. `TC26-7KQ4MZ`) to every registration, including people who already registered
- adds `checked_in_at` / `checked_in_by`
- locks the `registrations` table so the public can only register (they can no longer read anyone's details)

> Deploy the updated website **right after** running this. The old site inserts into the table directly, and that stops working once the migration runs.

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
