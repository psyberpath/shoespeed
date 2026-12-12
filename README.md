# Shoe Speed Hangout

A mobile-first web app for the in-person "Shoe Speed Hangout" event. Guests check
themselves in and submit shoe modification requests with a camera photo; the
workshop desk uses a PIN-protected dashboard to log off-shelf purchases, watch
live counts, and export CSVs.

## Stack

- Tailwind CSS v4, with a workshop-friendly type system: Fraunces (headings),
  Karla (body), Courier Prime (ticket-style numbers and IDs)
- Supabase: PostgreSQL for data, Storage (public `shoe-photos` bucket) for photos
- PIN auth (`ADMIN_PIN`) verified in a server action, session kept in an HMAC-signed cookie

## Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create a Supabase project, then run the SQL in
   [`supabase/migration.sql`](supabase/migration.sql) in the Supabase SQL editor.
   It creates the `attendees` and `shoe_orders` tables, enables RLS (anon is
   fully locked out; server actions use the service-role key), and creates the
   public `shoe-photos` storage bucket.

3. Copy the environment template and fill in your values:

   ```bash
   cp .env.example .env.local
   ```

   - `NEXT_PUBLIC_SUPABASE_URL` — Project Settings → API → Project URL
   - `SUPABASE_SERVICE_ROLE_KEY` — Project Settings → API → service_role secret
   - `ADMIN_PIN` — 4 or 6 digit PIN for the `/admin` dashboard
   - `SESSION_SECRET` — any long random string

4. Run it:

   ```bash
   npm run dev
   ```

   Public site: `http://localhost:3000` — Admin dashboard: `http://localhost:3000/admin`

## How data flows

| Action | Where | Writes |
| --- | --- | --- |
| Guest check-in (tab 1) | `src/app/actions/attendees.ts` | `attendees` |
| Modification request (tab 2) | `src/app/actions/orders.ts` | `shoe_orders` as `MODIFICATION` + photo in `shoe-photos` |
| Off-shelf purchase (admin modal) | `src/app/actions/orders.ts` | `shoe_orders` as `BOUGHT_OFF_SHELF` |
| Admin metrics + feeds | `src/app/admin/page.tsx` | read-only, refreshes every 15s |

Photos are compressed in the browser (`src/lib/compress.ts`): downscaled to a
1280px long edge and JPEG-re-encoded until the payload is under ~480KB, then
uploaded server-side with the service-role key, so no public storage write
policies are needed.

Phone numbers are normalized for one-tap links (`src/lib/phone.ts`): local
`0...` numbers become `+234...` for both `https://wa.me/...` and `tel:...`.
