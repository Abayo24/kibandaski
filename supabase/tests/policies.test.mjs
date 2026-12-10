// Runs the Kibandaski migration in PGlite (in-memory Postgres) with Supabase-like
// stubs for auth/storage, then checks Row Level Security and the RPC functions.
// Run: npm run test:db
import { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";

process.on('unhandledRejection', (e) => { console.log('UNCAUGHT:', e.message, e.where ?? ''); process.exit(1); });

const migration = ["0001_marketplace.sql", "0002_tracking_and_account_deletion.sql", "0003_table_grants.sql"]
  .map((f) => readFileSync(new URL(`../migrations/${f}`, import.meta.url), "utf8"))
  .join("\n");
const db = new PGlite();
let pass = 0, fail = 0;
const ok = (cond, msg) => { cond ? pass++ : fail++; console.log(`${cond ? "PASS" : "FAIL"}  ${msg}`); };
const expectError = async (sql, params, match, msg) => {
  try { await db.query(sql, params); ok(false, `${msg} (no error)`); }
  catch (e) { ok(!match || String(e.message).includes(match), `${msg} -> ${e.message.split("\n")[0]}`); }
};

await db.exec(`
  create role anon nologin; create role authenticated nologin;
  create schema auth;
  create table auth.users (id uuid primary key, email text);
  create function auth.uid() returns uuid language sql stable as
    $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
  create schema storage;
  create table storage.buckets (id text primary key, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]);
  create table storage.objects (id uuid primary key default gen_random_uuid(), bucket_id text, name text, owner uuid);
  alter table storage.objects enable row level security;
  create function storage.foldername(name text) returns text[] language sql immutable as $$ select string_to_array(name, '/') $$;
  grant usage on schema auth, storage, public to anon, authenticated;
  grant execute on function auth.uid() to anon, authenticated;
  grant select, insert, update, delete on storage.objects to authenticated;
`);
try { await db.exec(migration); } catch (e) { console.log("MIGRATION ERROR:", e.message, e.where ?? ""); process.exit(1); }
ok(true, "migration applied");
// re-run to confirm idempotency
try { await db.exec(migration); } catch (e) { console.log("RERUN ERROR:", e.message, e.where ?? ""); process.exit(1); }
ok(true, "migration re-run is idempotent");

const A = "00000000-0000-0000-0000-00000000000a", B = "00000000-0000-0000-0000-00000000000b", ADMIN = "00000000-0000-0000-0000-0000000000ad";
await db.exec(`insert into auth.users values ('${A}','a@x.ke'),('${B}','b@x.ke'),('${ADMIN}','admin@x.ke');
  update profiles set role = 'admin' where id = '${ADMIN}';`);
ok((await db.query("select count(*)::int n from profiles")).rows[0].n === 3, "profiles auto-created for new users");

const as = async (role, sub) => {
  await db.exec(`reset role; select set_config('request.jwt.claim.sub', '${sub ?? ""}', false); set role ${role};`);
};
const allDay = JSON.stringify(Array.from({ length: 7 }, () => ({ open: "00:00", close: "23:59", closed: false })));

// Vendor A signs up and tries to self-approve
await as("authenticated", A);
await db.query(`insert into vendors (owner_id, slug, name, whatsapp, county, town, lat, lng, status, hours, offers_delivery, delivery_radius_km, delivery_base_fee, delivery_fee_per_km)
  values ($1,'mama-a','Mama A','254711111111','Nairobi','Kibera',-1.3133,36.7892,'approved',$2,true,5,50,20)`, [A, allDay]);
ok((await db.query("select status from vendors where slug='mama-a'")).rows[0].status === "pending", "vendor cannot self-approve (status forced to pending)");

await as("authenticated", B);
await db.query(`insert into vendors (owner_id, slug, name, whatsapp, county, town, lat, lng, hours)
  values ($1,'mama-b','Mama B','254722222222','Mombasa','Likoni',-4.0835,39.6582,$2)`, [B, allDay]);
await expectError(`insert into vendors (owner_id, slug, name, whatsapp, county, town, lat, lng) values ($1,'mama-b2','Mama B2','254722222222','Mombasa','Likoni',-4.08,39.65)`, [B], "duplicate", "one kibandaski per account");
await expectError(`insert into vendors (owner_id, slug, name, whatsapp, county, town, lat, lng) values ($1,'xx-y','Paris','254722222222','Nairobi','Paris',48.8,2.3)`, [ADMIN], null, "coordinates outside Kenya rejected");

await as("anon");
ok((await db.query("select count(*)::int n from vendors")).rows[0].n === 0, "public cannot see pending vendors");

await as("authenticated", ADMIN);
await db.exec("update vendors set status = 'approved'");
ok((await db.query("select count(*)::int n from vendors where status='approved'")).rows[0].n === 2, "admin approves vendors");

await as("authenticated", A);
await db.exec("update vendors set status = 'suspended', name = 'Mama A Kitchen', slug = 'renamed' where slug = 'mama-a'");
const va = (await db.query("select * from vendors where owner_id = $1", [A])).rows[0];
ok(va.status === "approved" && va.name === "Mama A Kitchen" && va.slug === "mama-a", "vendor edits own profile but not status/slug");
await db.query(`insert into menu_items (vendor_id, name, price, category) values ($1,'Pilau Beef',400,'pilau'),($1,'Chapati',60,'chapati')`, [va.id]);
await db.query(`insert into menu_items (vendor_id, name, price, category, available) values ($1,'Sold Out Fish',650,'fish',false)`, [va.id]);
const vbId = (await db.query("select id from vendors where slug='mama-b'")).rows[0]?.id;
ok(vbId !== undefined, "approved vendor B visible to other vendors");
await expectError(`insert into menu_items (vendor_id, name, price, category) values ($1,'Hack',1,'other')`, [vbId], "row-level security", "vendor cannot add items to another kibandaski");
const upd = await db.query(`update vendors set name='Hacked' where slug='mama-b'`);
ok(upd.affectedRows === 0, "vendor cannot edit another kibandaski");

// Storage folder policy
await db.query(`insert into storage.objects (bucket_id, name) values ('menu-images', $1)`, [`${va.id}/pilau.webp`]);
ok(true, "vendor uploads into own folder");
await expectError(`insert into storage.objects (bucket_id, name) values ('menu-images', $1)`, [`${vbId}/x.webp`], "row-level security", "vendor cannot upload into another vendor's folder");

// Discovery as anonymous customer
await as("anon");
const near = (await db.query("select * from nearby_vendors(-1.2864, 36.8172, 10)")).rows;
ok(near.length === 1 && near[0].slug === "mama-a" && near[0].distance_km > 3 && near[0].distance_km < 4.5, `nearby (Nairobi CBD, 10km) finds Kibera at ${near[0]?.distance_km?.toFixed(2)} km`);
ok(near[0].min_price === 60 && near[0].item_count === 2, "nearby returns min price & available item count");
ok((await db.query("select * from nearby_vendors(p_county => 'Mombasa')")).rows.map(r => r.slug).join() === "mama-b", "county filter");
ok((await db.query("select * from nearby_vendors(p_q => 'pilau')")).rows.map(r => r.slug).join() === "mama-a", "food search matches menu items");
ok((await db.query("select * from nearby_vendors(p_q => '%')")).rows.length === 0, "LIKE wildcards in search are escaped");
ok((await db.query("select * from nearby_vendors(-0.0917, 34.768, 10)")).rows.length === 0, "nothing near Kisumu");

const items = (await db.query("select id, name from menu_items where vendor_id = $1 and available order by price desc", [va.id])).rows;
const pilau = items[0].id, chap = items[1].id;
const po = (args) => db.query(`select place_order($1,$2::jsonb,$3,$4,$5,$6,$7,$8,$9) r`, args).then((r) => r.rows[0].r);

const r1 = await po(["mama-a", JSON.stringify([{ id: pilau, qty: 2 }, { id: chap, qty: 3 }]), "delivery", "John", "0712345678", "Olympic estate", -1.3000, 36.7800, "spicy"]);
ok(r1.subtotal === 980 && r1.delivery_fee === 50 + Math.ceil(r1.distance_km) * 20 && r1.total === r1.subtotal + r1.delivery_fee, `delivery order priced from DB: subtotal ${r1.subtotal}, ${r1.distance_km} km, fee ${r1.delivery_fee}, total ${r1.total}`);
ok(/^[0-9A-F]{6}$/.test(r1.code) && r1.vendor_whatsapp === "254711111111", `order code ${r1.code} + vendor WhatsApp returned`);
ok(/^[0-9a-f-]{36}$/.test(r1.token), "tracking token returned");
const track = (await db.query("select get_order_status($1) s", [r1.token])).rows[0].s;
ok(track?.status === "new" && track.total === r1.total && track.vendor_name === "Mama A Kitchen" && !("customer_phone" in track), "customer can track order by token (no personal data returned)");
ok((await db.query("select get_order_status(gen_random_uuid()) s")).rows[0].s === null, "random token finds nothing");
const r2 = await po(["mama-a", JSON.stringify([{ id: chap, qty: 1 }]), "pickup", "Amina", "0798765432", null, null, null, null]);
ok(r2.delivery_fee === null && r2.total === 60, "pickup order has no delivery fee");
const r3 = await po(["mama-a", JSON.stringify([{ id: chap, qty: 1 }]), "delivery", "Wanjiku", "0700000001", "Somewhere", null, null, null]);
ok(r3.delivery_fee === null, "delivery without GPS pin -> fee to be confirmed");
await expectError(`select place_order('mama-a',$1::jsonb,'delivery','John','0712345678','Thika',-1.03,37.07,null)`, [JSON.stringify([{ id: chap, qty: 1 }])], "out_of_range", "delivery outside radius rejected");
const soldOut = (await db.query("select id from menu_items where name='Sold Out Fish'")).rows;
ok(soldOut.length === 1, 'sold-out items stay visible (shown as Sold out)');
await expectError(`select place_order('mama-a',$1::jsonb,'pickup','John','0712345678',null,null,null,null)`, [JSON.stringify([{ id: soldOut[0].id, qty: 1 }])], 'item_unavailable', 'sold-out item cannot be ordered');
await expectError(`select place_order('mama-a',$1::jsonb,'pickup','John','0712345678',null,null,null,null)`, [JSON.stringify([{ id: vbId, qty: 1 }])], "item_unavailable", "unknown / other-vendor item rejected");
await expectError(`select place_order('mama-a',$1::jsonb,'pickup','John','0712345678',null,null,null,null)`, [JSON.stringify([{ id: chap, qty: 99 }])], "invalid_quantity", "silly quantity rejected");
await expectError(`select place_order('mama-a',$1::jsonb,'pickup','J','12345',null,null,null,null)`, [JSON.stringify([{ id: chap, qty: 1 }])], "invalid_name", "bad name rejected");
await expectError(`select place_order('mama-b',$1::jsonb,'delivery','John','0712345678','x',null,null,null)`, [JSON.stringify([{ id: chap, qty: 1 }])], "no_delivery", "vendor without delivery rejects delivery");
for (let i = 0; i < 4; i++) await po(["mama-a", JSON.stringify([{ id: chap, qty: 1 }]), "pickup", "John", "0712345678", null, null, null, null]);
await expectError(`select place_order('mama-a',$1::jsonb,'pickup','John','0712345678',null,null,null,null)`, [JSON.stringify([{ id: chap, qty: 1 }])], "too_many_orders", "same phone limited to 5 orders / 10 min");

await expectError("select count(*)::int n from orders", [], "permission denied", "public cannot read orders");
await expectError("insert into vendors (owner_id, slug, name) values (gen_random_uuid(), 'x-anon', 'X')", [], "permission denied", "public cannot create vendors directly");
await expectError(`insert into orders (vendor_id, code, items, subtotal, total, fulfilment, customer_name, customer_phone) values ($1,'X','[]',1,1,'pickup','x','0712345678')`, [va.id], "permission denied", "public cannot insert orders directly");

await as("authenticated", B);
ok((await db.query("select count(*)::int n from orders")).rows[0].n === 0, "other vendor cannot read Mama A's orders");

await as("authenticated", A);
ok((await db.query("select count(*)::int n from orders")).rows[0].n === 7, "vendor sees own orders (7 placed)");
await db.query("update orders set status = 'accepted', total = 1 where code = $1", [r1.code]);
const o1 = (await db.query("select status, total from orders where code = $1", [r1.code])).rows[0];
ok(o1.status === "accepted" && o1.total === r1.total, "vendor changes status only (total untouched)");
await expectError(`update profiles set role = 'admin' where id = $1`, [A], "permission denied", "vendor cannot make themselves admin");
const prof = (await db.query("select role from profiles where id = $1", [A])).rows[0];
ok(prof?.role === "vendor", "role still vendor");

// Tracking reflects vendor status changes
await as("anon");
ok((await db.query("select get_order_status($1) s", [r1.token])).rows[0].s.status === "accepted", "tracking shows the status the vendor set");
await as("authenticated", A);

// Closed vendor
await db.exec("update vendors set is_open = false where slug = 'mama-a'");
await as("anon");
await expectError(`select place_order('mama-a',$1::jsonb,'pickup','Zed','0700000009',null,null,null,null)`, [JSON.stringify([{ id: chap, qty: 1 }])], "vendor_closed", "closed vendor rejects orders");

// Account deletion
await as("anon");
await expectError("select delete_my_account()", [], "permission denied", "anonymous visitors cannot call delete_my_account");
await as("authenticated", B);
await db.query("select delete_my_account()");
await db.exec("reset role");
const left = (await db.query("select (select count(*) from auth.users where id = $1)::int u, (select count(*) from vendors where owner_id = $1)::int v", [B])).rows[0];
ok(left.u === 0 && left.v === 0, "vendor deletes own account; kibandaski removed with it");
ok((await db.query("select count(*)::int n from vendors")).rows[0].n === 1, "other kibandaskis untouched");

// Opening-hours logic
await db.exec("reset role");
const h = (o, c) => JSON.stringify(Array.from({ length: 7 }, () => ({ open: o, close: c, closed: false })));
const now = (await db.query("select to_char(now() at time zone 'Africa/Nairobi','HH24:MI') t")).rows[0].t;
ok((await db.query("select vendor_open_now($1::jsonb, true) v", [h("00:00", "23:59")])).rows[0].v === true, "open all day -> open");
ok((await db.query("select vendor_open_now($1::jsonb, true) v", [JSON.stringify(Array.from({ length: 7 }, () => ({ open: "00:00", close: "23:59", closed: true })))])).rows[0].v === false, "closed day -> closed");
console.log(`(Nairobi time now ${now})`);

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);

