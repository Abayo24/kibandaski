# Kibandaski

A countrywide marketplace for Kenya's kibandaskis. Customers find kibandaskis **near them** (by GPS or county), see menus, prices and delivery fees, and order on **WhatsApp**. Kibandaski owners sign up, manage their menu, hours and delivery from their phone, and get an orders list.

Built with Next.js 16 (App Router), TypeScript, Tailwind CSS v4 and Supabase (Postgres, logins, photo storage).

## Quick start

```bash
npm install
cp .env.example .env.local   # optional
npm run dev                  # http://localhost:3000
```

Without Supabase settings the site runs in **demo mode**: six sample kibandaskis (Nairobi CBD, Westlands, Mombasa, Nakuru, Kisumu, Eldoret), clearly labelled "Demo", with orders going to the support WhatsApp number. Vendor sign-up shows a "coming soon" notice until you connect Supabase.

| Script | What it does |
| --- | --- |
| `npm run dev` | Dev server |
| `npm run build` / `npm start` | Production build and server (full security headers) |
| `npm run preview:local` | Production build that works over plain `http://localhost` and in preview panes |
| `npm run typecheck` | TypeScript check |
| `npm run test:db` | Runs the database migration in an in-memory Postgres and checks every security rule (42 checks) |

## Going live: connect Supabase (about 15 minutes)

1. **Create a project** at [supabase.com](https://supabase.com) (the free tier is fine to start). Pick the region closest to Kenya (e.g. Frankfurt or Cape Town if offered).
2. **Create the database:** open **SQL Editor → New query**, paste all of [`supabase/migrations/0001_marketplace.sql`](supabase/migrations/0001_marketplace.sql) and press **Run**. Then do the same, in order, with [`0002_tracking_and_account_deletion.sql`](supabase/migrations/0002_tracking_and_account_deletion.sql) and [`0003_table_grants.sql`](supabase/migrations/0003_table_grants.sql). Together they create the tables, security rules, table permissions, the "near me" search, order checking, order tracking, account deletion and the photo bucket. All three are safe to run again. If the build fails with "permission denied for table vendors", 0003 has not been run.
3. **Auth settings** (Authentication):
   - **URL Configuration → Site URL:** your site, e.g. `https://kibandaski.co.ke`. Add `https://kibandaski.co.ke/auth/callback` (and your `*.vercel.app` URL) to **Redirect URLs**.
   - **Providers → Email:** keep it enabled. If you leave "Confirm email" on, vendors must click a link before logging in. Supabase's built-in email sender only sends a few emails per hour, so for real launch add your own SMTP (Authentication → Emails → SMTP, e.g. Resend or Brevo) **or** turn "Confirm email" off.
4. **Add the keys to Vercel** (Project → Settings → Environment Variables), from Supabase **Project Settings → API**:
   - `NEXT_PUBLIC_SUPABASE_URL` = the Project URL
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` = the `anon` / publishable key
   - `NEXT_PUBLIC_SITE_URL` = your site URL

   Then **redeploy**. Never use the `service_role` key anywhere; the app doesn't need it.
5. **Make yourself admin:** sign up once on the site (`/vendor/login?mode=signup`), then run in the SQL Editor:
   ```sql
   update public.profiles set role = 'admin'
   where id = (select id from auth.users where email = 'you@example.com');
   ```
   You'll now see **Admin** in your dashboard (`/admin`) to approve or suspend kibandaskis.
6. **Social sign-in (Google / Facebook)** for kibandaski owners, see below.

Orders older than 90 days (with customer details) are deleted automatically, as the Privacy Policy says. No scheduled job is needed.

### Social sign-in

The vendor login shows **Continue with Google** (and Facebook if you want it). Which buttons appear is controlled by `NEXT_PUBLIC_AUTH_PROVIDERS` in Vercel, e.g. `google` or `google,facebook` (default: `google`; set it to empty to hide them). Each provider must also be switched on in Supabase:

**Google**
1. In [Google Cloud Console](https://console.cloud.google.com/) → APIs & Services → **OAuth consent screen**: app name "Kibandaski", support email, and your site's `/privacy` and `/terms` links.
2. **Credentials → Create credentials → OAuth client ID → Web application.** Under *Authorized redirect URIs* add the callback URL shown in Supabase (Authentication → Providers → Google), which looks like `https://YOUR-PROJECT.supabase.co/auth/v1/callback`.
3. Copy the **Client ID** and **Client secret** into Supabase → Authentication → Providers → **Google**, and enable it.

**Facebook** (optional)
1. At [developers.facebook.com](https://developers.facebook.com/) create an app (type *Consumer*), add **Facebook Login**.
2. Set *Valid OAuth Redirect URIs* to the same Supabase callback URL, and set the Privacy Policy URL and *User data deletion* URL to `https://your-site/privacy#delete`.
3. Copy the App ID and App secret into Supabase → Authentication → Providers → **Facebook**, enable it, and add `facebook` to `NEXT_PUBLIC_AUTH_PROVIDERS`.

New users who sign in with Google or Facebook go straight to setting up their kibandaski. If someone signs in with Google using the same email as an existing password account, Supabase links them to the same account.

## How it works

### For customers
1. **Find:** on the home page, tap **Use my location** (asked only when tapped, not saved) or choose a county, or search a food ("pilau") or place ("Kibera"). Results are sorted by distance and show open/closed, distance, delivery fee and starting price. Every county also has its own page (`/county/nakuru`), which helps people find you on Google.
2. **Order:** on a kibandaski's page (`/k/their-name`), add dishes. At checkout, **Pin my location** shows the exact distance and delivery fee, and blocks orders outside the delivery area (with a switch to pick-up).
3. **Send:** the server re-prices everything from the database, saves the order with a code (e.g. `#A3F40C`) and opens WhatsApp with the full order, total and a Google Maps pin, addressed to that kibandaski. The customer pays the kibandaski directly.
4. **Track:** after ordering, **Track your order** opens a private page (`/o/…`, secret link) that updates by itself as the kibandaski taps Accept → Cooking → On the way → Delivered. Recent orders are remembered on the customer's phone under **My recent orders** (no account needed).

### For kibandaski owners (`/vendor`)
- **Sign up** with email and password, then fill in: name, link (`/k/mama-pilau-kibera`), WhatsApp number, county and town, a **location pin** ("Use my current location", tapped while at the kibanda), opening hours and delivery terms.
- **Menu:** add dishes with a photo straight from the phone camera (photos are shrunk on the phone before upload, so they're quick on mobile data), mark items **Sold out / Back on** in one tap, and mark **Popular** dishes to show first.
- **Today:** an open/closed switch for busy days, today's orders and sales, a setup checklist, and a **Share on WhatsApp** button for their link.
- **Orders:** new orders appear automatically (every 30 s; the browser tab shows the count) with one-tap steps **Accept → Start cooking → Out for delivery → Delivered**, plus Call, WhatsApp and Map buttons for the customer.
- New listings stay hidden until an admin approves them.

### Delivery
Each kibandaski sets **pick-up and/or delivery**, a **delivery radius** (km), a **base fee + fee per km**, and an optional **minimum order**. Fee = base + (distance in km, rounded up) × per-km fee; e.g. KES 50 + 2 × KES 20 = KES 90 for 1.4 km. The same rule runs in the browser (preview) and in the database (`place_order`), so the customer can't change it. If the customer doesn't share a pin, the order goes through with the fee marked "to be confirmed".

## Project structure

```
supabase/
  migrations/0001_marketplace.sql   Tables, Row Level Security, nearby_vendors(), place_order(), storage
  migrations/0002_tracking_and_account_deletion.sql   Order tracking links, account deletion
  migrations/0003_table_grants.sql   Table permissions for visitors and vendors
  tests/policies.test.mjs           In-memory Postgres tests of all security rules (npm run test:db)
src/
  app/
    page.tsx                 Home: hero, near-me finder, how it works, for vendors, counties
    k/[slug]/                A kibandaski's public page (menu, cart, WhatsApp checkout)
    county/[slug]/           47 county pages
    vendor/                  Vendor dashboard: login, setup, today, menu, orders, settings + server actions
    admin/                   Approve / suspend kibandaskis
    api/vendors, api/orders  Public, rate-limited search and order endpoints
    auth/callback            Email confirmation / password reset links
  proxy.ts                   Keeps vendor logins fresh; protects /vendor and /admin
  components/market/         VendorCard, NearbyFinder, VendorHero, marketing sections
  components/vendor/         Dashboard forms (VendorForm, MenuItemForm, ImageUpload, …)
  components/cart/           Per-kibandaski cart + WhatsApp checkout
  lib/data/marketplace.ts    Public data: Supabase when configured, demo data otherwise
  lib/geo.ts, lib/hours.ts   Distance, delivery fee, opening hours (same rules as the SQL)
  lib/vendor/                Session/role helpers and form validation
  data/                      Counties, categories, demo kibandaskis and dish library
```

## Security

- **Row Level Security everywhere.** The public can read only approved kibandaskis and their menus. Vendors can change only their own kibandaski, menu and order statuses, and can't approve themselves, change an approved link, or edit an order's prices. Photo uploads are limited to the vendor's own folder (2 MB, images only). Only admins approve or suspend. All of this is enforced by the database and covered by `npm run test:db`.
- **Orders are created only by `place_order()`**, which re-prices from the database, checks opening hours, delivery radius, minimum order and phone format, and limits each phone number to 5 orders per 10 minutes. The API adds per-IP rate limits, a same-origin check and input validation.
- Strict Content-Security-Policy (allowing only your Supabase project), HSTS, anti-framing, `nosniff` and Permissions-Policy (location is allowed only for this site). Server actions re-check the signed-in user before every change.
- Customer data is limited to what delivery needs, visible only to that kibandaski (and admins), and can be purged automatically after 90 days.

## Before launch checklist
- [ ] Supabase connected (steps above) and yourself made admin
- [ ] Your own SMTP set up, or email confirmation turned off
- [ ] `NEXT_PUBLIC_SITE_URL` set to the real domain
- [ ] Confirm the social links in `src/config/site.ts` are yours
- [ ] Google sign-in set up (or set `NEXT_PUBLIC_AUTH_PROVIDERS` empty to hide the button)
- [ ] Have someone with legal knowledge review `/privacy` and `/terms` (written in plain language as a starting point)

## Ideas for later
M-Pesa (STK push) payments (needs your own Daraja business shortcode and keys), a shared boda rider network, SMS alerts for new orders, multiple branches per owner, and reviews. The data model (`orders.status`, delivery settings per vendor) is ready to extend for these.
