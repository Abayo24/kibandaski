-- =====================================================================
-- Kibandaski 0002: customer order tracking + account deletion.
-- Run after 0001 (Supabase SQL Editor, or `supabase db push`). Safe to re-run.
-- =====================================================================

-- Each order gets an unguessable token the customer can use to follow it.
alter table public.orders add column if not exists public_token uuid not null default gen_random_uuid();
create unique index if not exists orders_public_token_idx on public.orders (public_token);
create index if not exists orders_created_idx on public.orders (created_at);

-- place_order(): same rules as 0001, now also returns the tracking token and
-- keeps the orders table to 90 days.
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
  v_token uuid := gen_random_uuid();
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

  -- Privacy: about 1 order in 50 also clears orders older than 90 days (no cron job needed).
  if random() < 0.02 then
    delete from orders where created_at < now() - interval '90 days';
  end if;

  v_code := upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 6));

  insert into orders (public_token, vendor_id, code, items, subtotal, delivery_fee, total, fulfilment,
                      customer_name, customer_phone, location_text, lat, lng, distance_km, notes)
  values (v_token, v.id, v_code, lines, subtotal, fee, subtotal + coalesce(fee, 0), p_fulfilment,
          trim(p_name), p_phone, nullif(trim(p_location), ''), p_lat, p_lng, round(dist::numeric, 2),
          nullif(trim(p_notes), ''));

  return jsonb_build_object(
    'code', v_code, 'token', v_token, 'lines', lines, 'subtotal', subtotal, 'delivery_fee', fee,
    'total', subtotal + coalesce(fee, 0), 'distance_km', round(dist::numeric, 2),
    'vendor_whatsapp', v.whatsapp, 'vendor_name', v.name
  );
end $$;

revoke all on function public.place_order(text, jsonb, text, text, text, text, float8, float8, text) from public;
grant execute on function public.place_order(text, jsonb, text, text, text, text, float8, float8, text) to anon, authenticated;

-- Public order status by token. Returns nothing personal about the customer.
create or replace function public.get_order_status(p_token uuid)
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'code', o.code, 'status', o.status, 'items', o.items, 'subtotal', o.subtotal,
    'delivery_fee', o.delivery_fee, 'total', o.total, 'fulfilment', o.fulfilment,
    'created_at', o.created_at, 'updated_at', o.updated_at,
    'vendor_name', v.name, 'vendor_slug', v.slug, 'vendor_whatsapp', v.whatsapp,
    'vendor_lat', v.lat, 'vendor_lng', v.lng
  )
  from orders o join vendors v on v.id = o.vendor_id
  where o.public_token = p_token and o.created_at > now() - interval '14 days';
$$;
revoke all on function public.get_order_status(uuid) from public;
grant execute on function public.get_order_status(uuid) to anon, authenticated;

-- Lets a signed-in user delete their own account. Their kibandaski, menu and
-- orders go with it (ON DELETE CASCADE). Photos are removed by the app first.
create or replace function public.delete_my_account()
returns void language plpgsql security definer set search_path = public, auth as $$
begin
  if auth.uid() is null then raise exception 'not_signed_in'; end if;
  delete from auth.users where id = auth.uid();
end $$;
revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
