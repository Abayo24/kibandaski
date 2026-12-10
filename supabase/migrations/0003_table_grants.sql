-- Kibandaski: table permissions for the site's database roles.
--
-- Newer Supabase projects no longer give the `anon` (visitors) and
-- `authenticated` (signed-in vendors) roles access to new tables
-- automatically. Without these grants every query fails with
-- "permission denied for table ...", even though the Row Level Security
-- policies in 0001 allow it.
--
-- These grants open nothing by themselves: Row Level Security is on for
-- every table, so each row is still checked against the policies in 0001.
-- Safe to run more than once.

grant usage on schema public to anon, authenticated;

-- Visitors: browse approved kibandaskis and their menus only.
-- Orders are placed through place_order(), never written directly.
revoke all on public.profiles, public.vendors, public.menu_items, public.orders from anon;
grant select on public.vendors, public.menu_items to anon;

-- Vendors and admins (rows still limited by the policies).
revoke all on public.profiles, public.vendors, public.menu_items, public.orders from authenticated;
grant select on public.profiles to authenticated;
grant select, insert, update, delete on public.vendors to authenticated;
grant select, insert, update, delete on public.menu_items to authenticated;
grant select, update on public.orders to authenticated;
