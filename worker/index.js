/* AgriConnect AI — same-origin API in front of the static site.
 *
 * Listings and bids live in D1 (binding: DB) so a farmer on one device and a
 * buyer on another share the same marketplace. Everything else (login, wallets,
 * points, scans) stays in the browser as before.
 */

const JSON_HEADERS = {
  "content-type": "application/json; charset=utf-8",
  "cache-control": "no-store"
};

const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS listings (
     id TEXT PRIMARY KEY,
     crop TEXT NOT NULL DEFAULT '',
     qty REAL NOT NULL DEFAULT 0,
     min_price REAL NOT NULL DEFAULT 0,
     district TEXT DEFAULT '',
     photo TEXT DEFAULT '',
     farmer_id TEXT DEFAULT '',
     farmer_name TEXT DEFAULT '',
     created TEXT NOT NULL
   )`,
  `CREATE TABLE IF NOT EXISTS bids (
     id TEXT PRIMARY KEY,
     listing_id TEXT NOT NULL,
     buyer_id TEXT DEFAULT '',
     buyer_name TEXT DEFAULT '',
     amount REAL NOT NULL DEFAULT 0,
     qty REAL NOT NULL DEFAULT 0,
     status TEXT NOT NULL DEFAULT 'pending',
     created TEXT NOT NULL
   )`,
  `CREATE INDEX IF NOT EXISTS bids_listing_idx ON bids (listing_id)`
];

let schemaReady = false;

async function ensureSchema(db) {
  if (schemaReady) return;
  await db.batch(SCHEMA.map(sql => db.prepare(sql)));
  schemaReady = true;
}

function json(body, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: JSON_HEADERS });
}

function str(value, fallback = "") {
  if (typeof value === "string") return value;
  if (value === null || value === undefined) return fallback;
  return String(value);
}

function num(value) {
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
}

function listingRow(raw) {
  return {
    id: str(raw.id),
    crop: str(raw.crop),
    qty: num(raw.qty),
    min_price: num(raw.min_price),
    district: str(raw.district),
    photo: str(raw.photo),
    farmer_id: str(raw.farmer_id),
    farmer_name: str(raw.farmer_name),
    created: str(raw.created) || new Date().toISOString()
  };
}

function bidRow(raw) {
  return {
    id: str(raw.id),
    listing_id: str(raw.listing_id),
    buyer_id: str(raw.buyer_id),
    buyer_name: str(raw.buyer_name),
    amount: num(raw.amount),
    qty: num(raw.qty),
    status: str(raw.status) || "pending",
    created: str(raw.created) || new Date().toISOString()
  };
}

async function upsertListings(db, rows) {
  if (!rows.length) return;
  const stmt = db.prepare(
    `INSERT INTO listings (id, crop, qty, min_price, district, photo, farmer_id, farmer_name, created)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(id) DO UPDATE SET
       crop = excluded.crop, qty = excluded.qty, min_price = excluded.min_price,
       district = excluded.district, photo = excluded.photo,
       farmer_id = excluded.farmer_id, farmer_name = excluded.farmer_name`
  );
  await db.batch(rows.map(r =>
    stmt.bind(r.id, r.crop, r.qty, r.min_price, r.district, r.photo, r.farmer_id, r.farmer_name, r.created)
  ));
}

async function upsertBids(db, rows) {
  if (!rows.length) return;
  const stmt = db.prepare(
    `INSERT INTO bids (id, listing_id, buyer_id, buyer_name, amount, qty, status, created)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(id) DO UPDATE SET
       amount = excluded.amount, qty = excluded.qty, status = excluded.status,
       buyer_name = excluded.buyer_name`
  );
  await db.batch(rows.map(r =>
    stmt.bind(r.id, r.listing_id, r.buyer_id, r.buyer_name, r.amount, r.qty, r.status, r.created)
  ));
}

async function readBody(request) {
  try {
    return await request.json();
  } catch (e) {
    return null;
  }
}

async function handleApi(request, env, url) {
  if (!env.DB) return json({ error: "Database not configured" }, 503);
  await ensureSchema(env.DB);

  const route = url.pathname.replace(/^\/api/, "") || "/";
  const method = request.method.toUpperCase();

  if (route === "/health" && method === "GET") {
    return json({ ok: true, service: "agriconnect" });
  }

  if (route === "/market" && method === "GET") {
    const [listings, bids] = await Promise.all([
      env.DB.prepare("SELECT * FROM listings ORDER BY created ASC").all(),
      env.DB.prepare("SELECT * FROM bids ORDER BY created ASC").all()
    ]);
    return json({ listings: listings.results || [], bids: bids.results || [] });
  }

  if (route === "/listings" && method === "POST") {
    const body = await readBody(request);
    const rows = (body && Array.isArray(body.listings) ? body.listings : []).map(listingRow).filter(r => r.id);
    await upsertListings(env.DB, rows);
    return json({ ok: true, saved: rows.length });
  }

  if (route === "/bids" && method === "POST") {
    const body = await readBody(request);
    const rows = (body && Array.isArray(body.bids) ? body.bids : []).map(bidRow).filter(r => r.id && r.listing_id);
    await upsertBids(env.DB, rows);
    return json({ ok: true, saved: rows.length });
  }

  return json({ error: "Not found" }, 404);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname.startsWith("/api/")) {
      try {
        return await handleApi(request, env, url);
      } catch (e) {
        return json({ error: "Sync failed: " + (e && e.message ? e.message : "unknown") }, 500);
      }
    }
    return env.ASSETS.fetch(request);
  }
};
