-- =====================================================================
-- Kibandaski marketplace schema
-- Run once in Supabase → SQL Editor (or `supabase db push`).
-- Safe to re-run: uses IF NOT EXISTS / CREATE OR REPLACE where possible.
-- =====================================================================

-- gen_random_uuid() is built into Postgres 13+, no extension needed.

-- ---------------------------------------------------------------------
-- Profiles (one per auth user). Role is never editable by the user.
-- ---------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  role text not null default 'vendor' check (role in ('vendor', 'admin')),
  created_at timestamptz not null default now()
);

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id) values (new.id) on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;

-- ---------------------------------------------------------------------
-- Vendors (kibandaskis)
-- hours: 7 entries indexed by weekday, 0 = Sunday …
--   [{"open":"07:00","close":"21:00","closed":false}, …]
-- ---------------------------------------------------------------------
create table if not exists public.vendors (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null unique references auth.users (id) on delete cascade,
  slug text not null unique check (slug ~ '^[a-z0-9][a-z0-9-]{1,48}[a-z0-9]$'),
  name text not null check (char_length(name) between 2 and 80),
  tagline text check (char_length(tagline) <= 140),
  description text check (char_length(description) <= 600),
  whatsapp text not null check (whatsapp ~ '^254[17][0-9]{8}$'),
  county text not null check (char_length(county) between 2 and 40),
  town text not null check (char_length(town) between 2 and 80),
  address text check (char_length(address) <= 160),
  lat double precision not null check (lat between -5 and 5.5),
  lng double precision not null check (lng between 33.5 and 42.5),
  cover_image text check (char_length(cover_image) <= 500),
  status text not null default 'pending' check (status in ('pending', 'approved', 'suspended')),
  is_open boolean not null default true,
  hours jsonb not null default '[
    {"open":"08:00","close":"20:00","closed":false},
    {"open":"07:00","close":"21:00","closed":false},
    {"open":"07:00","close":"21:00","closed":false},
    {"open":"07:00","close":"21:00","closed":false},
    {"open":"07:00","close":"21:00","closed":false},
    {"open":"07:00","close":"21:00","closed":false},
    {"open":"08:00","close":"21:00","closed":false}
  ]'::jsonb check (jsonb_typeof(hours) = 'array' and jsonb_array_length(hours) = 7),
  offers_pickup boolean not null default true,
  offers_delivery boolean not null default false,
  delivery_radius_km numeric(4, 1) not null default 3 check (delivery_radius_km between 0 and 50),
  delivery_base_fee integer not null default 50 check (delivery_base_fee between 0 and 2000),
  delivery_fee_per_km integer not null default 20 check (delivery_fee_per_km between 0 and 500),
  min_order integer not null default 0 check (min_order between 0 and 100000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists vendors_geo_idx on public.vendors (status, lat, lng);
create index if not exists vendors_county_idx on public.vendors (status, county);

-- Non-admins can't approve themselves, change owner, or rename an approved slug.
create or replace function public.vendors_guard()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'INSERT' then
    if not public.is_admin() then
      new.status := 'pending';
      new.owner_id := auth.uid();
    end if;
  else
    if not public.is_admin() then
      new.status := old.status;
      new.owner_id := old.owner_id;
      if old.status = 'approved' then new.slug := old.slug; end if;
    end if;
    new.updated_at := now();
  end if;
  return new;
end $$;

drop trigger if exists vendors_guard on public.vendors;
create trigger vendors_guard before insert or update on public.vendors
  for each row execute function public.vendors_guard();

-- ---------------------------------------------------------------------
-- Menu items
-- ---------------------------------------------------------------------
create table if not exists public.menu_items (
  id uuid primary key default gen_random_uuid(),
  vendor_id uuid not null references public.vendors (id) on delete cascade,
  name text not null check (char_length(name) between 2 and 80),
  description text check (char_length(description) <= 240),
  price integer not null check (price between 1 and 100000),
  category text not null check (category in
    ('breakfast','nyama','chicken','fish','chips','ugali','chapati','pilau','drinks','other')),
  image text check (char_length(image) <= 500),
  available boolean not null default true,
  featured boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists menu_items_vendor_idx on public.menu_items (vendor_id, category, sort_order);

create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at := now(); return new; end $$;

drop trigger if exists menu_items_touch on public.menu_items;
create trigger menu_items_touch before update on public.menu_items
  for each row execute function public.touch_updated_at();

-- ---------------------------------------------------------------------
-- Orders (created only through place_order(); vendors update status)
-- ---------------------------------------------------------------------
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  vendor_id uuid not null references public.vendors (id) on delete cascade,
  code text not null,
  items jsonb not null,
  subtotal integer not null,
  delivery_fee integer,
  total integer not null,
  fulfilment text not null check (fulfilment in ('delivery', 'pickup')),
  customer_name text not null,
  customer_phone text not null,
  location_text text,
  lat double precision,
  lng double precision,
  distance_km numeric(5, 2),
  notes text,
  status text not null default 'new'
    check (status in ('new','accepted','preparing','on_the_way','completed','cancelled')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists orders_vendor_idx on public.orders (vendor_id, created_at desc);
create index if not exists orders_phone_idx on public.orders (customer_phone, created_at desc);

-- Vendors may only change an order's status: every other column is restored.
create or replace function public.orders_guard()
returns trigger language plpgsql security definer set search_path = public as $$
declare v_status text := new.status;
begin
  if not public.is_admin() then
    new := old;
    new.status := v_status;
  end if;
  new.updated_at := now();
  return new;
end $$;

drop trigger if exists orders_guard on public.orders;
create trigger orders_guard before update on public.orders
  for each row execute function public.orders_guard();

-- ---------------------------------------------------------------------
-- Helpers
-- ---------------------------------------------------------------------
create or replace function public.distance_km(lat1 float8, lng1 float8, lat2 float8, lng2 float8)
returns float8 language sql immutable as $$
  select 2 * 6371 * asin(sqrt(
    power(sin(radians(lat2 - lat1) / 2), 2)
    + cos(radians(lat1)) * cos(radians(lat2)) * power(sin(radians(lng2 - lng1) / 2), 2)
  ));
$$;

-- Open right now, in Kenyan time? Handles closing after midnight.
create or replace function public.vendor_open_now(p_hours jsonb, p_is_open boolean)
returns boolean language plpgsql stable as $$
declare
  local_ts timestamp := now() at time zone 'Africa/Nairobi';
  t time := local_ts::time;
  today jsonb := p_hours -> extract(dow from local_ts)::int;
  yday jsonb := p_hours -> ((extract(dow from local_ts)::int + 6) % 7);
  o time; c time;
begin
  if not p_is_open then return false; end if;
  -- spill-over from yesterday (e.g. open 18:00 – 02:00)
  if yday is not null and not coalesce((yday ->> 'closed')::boolean, false)
     and (yday ->> 'close')::time < (yday ->> 'open')::time
     and t < (yday ->> 'close')::time then
    return true;
  end if;
  if today is null or coalesce((today ->> 'closed')::boolean, false) then return false; end if;
  o := (today ->> 'open')::time;
  c := (today ->> 'close')::time;
  if c > o then return t >= o and t < c; end if;
  return t >= o; -- closes after midnight
end $$;

-- ---------------------------------------------------------------------
-- Discovery: kibandaskis near a point / in a county / matching a search.
-- Runs with the caller's rights, so RLS limits it to approved vendors.
-- ---------------------------------------------------------------------
create or replace function public.nearby_vendors(
  p_lat float8 default null,
  p_lng float8 default null,
  p_radius_km float8 default 10,
  p_county text default null,
  p_q text default null,
  p_limit int default 30
)
returns table (
  id uuid, slug text, name text, tagline text, county text, town text,
  lat float8, lng float8, cover_image text,
  offers_pickup boolean, offers_delivery boolean,
  delivery_radius_km numeric, delivery_base_fee int, delivery_fee_per_km int,
  open_now boolean, min_price int, item_count int, distance_km float8
)
language plpgsql stable set search_path = public as $$
declare
  r float8 := least(greatest(coalesce(p_radius_km, 10), 0.5), 100);
  pattern text := case when nullif(trim(p_q), '') is null then null
    else '%' || replace(replace(replace(left(trim(p_q), 50), '\', '\\'), '%', '\%'), '_', '\_') || '%' end;
begin
  return query
  select v.id, v.slug, v.name, v.tagline, v.county, v.town, v.lat, v.lng, v.cover_image,
         v.offers_pickup, v.offers_delivery, v.delivery_radius_km, v.delivery_base_fee, v.delivery_fee_per_km,
         public.vendor_open_now(v.hours, v.is_open),
         (select min(m.price) from menu_items m where m.vendor_id = v.id and m.available)::int,
         (select count(*) from menu_items m where m.vendor_id = v.id and m.available)::int,
         case when p_lat is null or p_lng is null then null
              else public.distance_km(p_lat, p_lng, v.lat, v.lng) end as dist
  from vendors v
  where v.status = 'approved'
    and (p_county is null or v.county = p_county)
    and (p_lat is null or p_lng is null or (
          v.lat between p_lat - r / 111.0 and p_lat + r / 111.0
      and v.lng between p_lng - r / (111.0 * cos(radians(p_lat))) and p_lng + r / (111.0 * cos(radians(p_lat)))
      and public.distance_km(p_lat, p_lng, v.lat, v.lng) <= r))
    and (pattern is null or v.name ilike pattern or v.town ilike pattern
         or exists (select 1 from menu_items m where m.vendor_id = v.id and m.available and m.name ilike pattern))
  order by dist nulls last, public.vendor_open_now(v.hours, v.is_open) desc, v.name
  limit least(greatest(coalesce(p_limit, 30), 1), 60);
end $$;

-- ---------------------------------------------------------------------
-- Ordering: validates everything server-side and prices from the DB.
-- The only way to create an order (no INSERT policy on orders).
-- ---------------------------------------------------------------------
create or replace function public.place_order(
  p_slug text,
  p_items jsonb,
  p_fulfilment text,
  p_name text,
  p_phone text,
  p_location text default null,
  p_lat float8 default null,
  p_lng float8 default null,
  p_notes text default null
)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  v vendors%rowtype;
  it menu_items%rowtype;
  line jsonb;
  qty int;
  lines jsonb := '[]'::jsonb;
  subtotal int := 0;
  dist float8;
  fee int;
  v_code text;
  recent int;
begin
  select * into v from vendors where slug = p_slug and status = 'approved';
  if not found then raise exception 'vendor_not_found'; end if;
  if not public.vendor_open_now(v.hours, v.is_open) then raise exception 'vendor_closed'; end if;

  if p_fulfilment not in ('delivery', 'pickup') then raise exception 'invalid_fulfilment'; end if;
  if p_fulfilment = 'delivery' and not v.offers_delivery then raise exception 'no_delivery'; end if;
  if p_fulfilment = 'pickup' and not v.offers_pickup then raise exception 'no_pickup'; end if;

  if char_length(coalesce(trim(p_name), '')) not between 2 and 60 then raise exception 'invalid_name'; end if;
  if coalesce(p_phone, '') !~ '^0[17][0-9]{8}$' then raise exception 'invalid_phone'; end if;
  if char_length(coalesce(p_notes, '')) > 300 then raise exception 'invalid_notes'; end if;

  if jsonb_typeof(p_items) is distinct from 'array' or jsonb_array_length(p_items) not between 1 and 30 then
    raise exception 'invalid_items';
  end if;

  select count(*) into recent from orders
   where customer_phone = p_phone and created_at > now() - interval '10 minutes';
  if recent >= 5 then raise exception 'too_many_orders'; end if;

  for line in select * from jsonb_array_elements(p_items) loop
    qty := (line ->> 'qty')::int;
    if qty is null or qty < 1 or qty > 20 then raise exception 'invalid_quantity'; end if;
    select * into it from menu_items
     where id = (line ->> 'id')::uuid and vendor_id = v.id and available;
    if not found then raise exception 'item_unavailable'; end if;
    lines := lines || jsonb_build_object('id', it.id, 'name', it.name, 'qty', qty, 'unit_price', it.price);
    subtotal := subtotal + qty * it.price;
  end loop;

  if subtotal < v.min_order then raise exception 'below_minimum'; end if;

  if p_fulfilment = 'delivery' then
    if char_length(coalesce(trim(p_location), '')) not between 3 and 160 then raise exception 'invalid_location'; end if;
    if p_lat is not null and p_lng is not null then
      dist := public.distance_km(v.lat, v.lng, p_lat, p_lng);
      if dist > v.delivery_radius_km then raise exception 'out_of_range'; end if;
      fee := v.delivery_base_fee + ceil(dist)::int * v.delivery_fee_per_km;
    end if;
  else
    p_lat := null; p_lng := null; p_location := null;
  end if;

  v_code := upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 6));

  insert into orders (vendor_id, code, items, subtotal, delivery_fee, total, fulfilment,
                      customer_name, customer_phone, location_text, lat, lng, distance_km, notes)
  values (v.id, v_code, lines, subtotal, fee, subtotal + coalesce(fee, 0), p_fulfilment,
          trim(p_name), p_phone, nullif(trim(p_location), ''), p_lat, p_lng, round(dist::numeric, 2),
          nullif(trim(p_notes), ''));

  return jsonb_build_object(
    'code', v_code, 'lines', lines, 'subtotal', subtotal, 'delivery_fee', fee,
    'total', subtotal + coalesce(fee, 0), 'distance_km', round(dist::numeric, 2),
    'vendor_whatsapp', v.whatsapp, 'vendor_name', v.name
  );
end $$;

revoke all on function public.place_order(text, jsonb, text, text, text, text, float8, float8, text) from public;
grant execute on function public.place_order(text, jsonb, text, text, text, text, float8, float8, text) to anon, authenticated;
grant execute on function public.nearby_vendors(float8, float8, float8, text, text, int) to anon, authenticated;

-- Optional housekeeping: delete customer details from old orders (privacy).
-- Schedule with pg_cron:  select cron.schedule('purge-orders', '0 3 * * *', 'select public.purge_old_orders()');
create or replace function public.purge_old_orders()
returns void language sql security definer set search_path = public as $$
  delete from orders where created_at < now() - interval '90 days';
$$;
revoke all on function public.purge_old_orders() from public, anon, authenticated;

-- ---------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.vendors enable row level security;
alter table public.menu_items enable row level security;
alter table public.orders enable row level security;

drop policy if exists "profiles: read own" on public.profiles;
create policy "profiles: read own" on public.profiles
  for select using (id = auth.uid() or public.is_admin());

drop policy if exists "vendors: read" on public.vendors;
create policy "vendors: read" on public.vendors
  for select using (status = 'approved' or owner_id = auth.uid() or public.is_admin());

drop policy if exists "vendors: create own" on public.vendors;
create policy "vendors: create own" on public.vendors
  for insert to authenticated with check (owner_id = auth.uid() or public.is_admin());

drop policy if exists "vendors: update own" on public.vendors;
create policy "vendors: update own" on public.vendors
  for update to authenticated using (owner_id = auth.uid() or public.is_admin());

drop policy if exists "vendors: admin delete" on public.vendors;
create policy "vendors: admin delete" on public.vendors
  for delete to authenticated using (public.is_admin());

drop policy if exists "menu: read" on public.menu_items;
create policy "menu: read" on public.menu_items
  for select using (
    public.is_admin() or exists (
      select 1 from public.vendors v
      where v.id = vendor_id and (v.status = 'approved' or v.owner_id = auth.uid())));

drop policy if exists "menu: owner write" on public.menu_items;
create policy "menu: owner write" on public.menu_items
  for all to authenticated
  using (public.is_admin() or exists (select 1 from public.vendors v where v.id = vendor_id and v.owner_id = auth.uid()))
  with check (public.is_admin() or exists (select 1 from public.vendors v where v.id = vendor_id and v.owner_id = auth.uid()));

drop policy if exists "orders: owner read" on public.orders;
create policy "orders: owner read" on public.orders
  for select to authenticated
  using (public.is_admin() or exists (select 1 from public.vendors v where v.id = vendor_id and v.owner_id = auth.uid()));

drop policy if exists "orders: owner update status" on public.orders;
create policy "orders: owner update status" on public.orders
  for update to authenticated
  using (public.is_admin() or exists (select 1 from public.vendors v where v.id = vendor_id and v.owner_id = auth.uid()));

-- ---------------------------------------------------------------------
-- Storage: public bucket for menu & cover photos.
-- Vendors may only write inside a folder named after their vendor id.
-- ---------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('menu-images', 'menu-images', true, 2097152, array['image/webp', 'image/jpeg', 'image/png'])
on conflict (id) do update set public = true, file_size_limit = 2097152,
  allowed_mime_types = array['image/webp', 'image/jpeg', 'image/png'];

drop policy if exists "menu images: vendor write" on storage.objects;
create policy "menu images: vendor write" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'menu-images' and (storage.foldername(name))[1] in
    (select v.id::text from public.vendors v where v.owner_id = auth.uid()));

drop policy if exists "menu images: vendor update" on storage.objects;
create policy "menu images: vendor update" on storage.objects
  for update to authenticated
  using (bucket_id = 'menu-images' and (storage.foldername(name))[1] in
    (select v.id::text from public.vendors v where v.owner_id = auth.uid()));

drop policy if exists "menu images: vendor delete" on storage.objects;
create policy "menu images: vendor delete" on storage.objects
  for delete to authenticated
  using (bucket_id = 'menu-images' and (storage.foldername(name))[1] in
    (select v.id::text from public.vendors v where v.owner_id = auth.uid()));

-- ---------------------------------------------------------------------
-- Make yourself admin (run after you sign up once on the site):
--   update public.profiles set role = 'admin'
--   where id = (select id from auth.users where email = 'you@example.com');
-- ---------------------------------------------------------------------
