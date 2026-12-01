/* sync.js — optional shared marketplace store (Supabase).
 *
 * With a project configured in js/config.js, listings and bids live in Postgres,
 * so a bid placed by a buyer on a phone appears on the farmer's device (and the
 * other way round) without either side refreshing. Bids also update live.
 *
 * With no config this file does nothing and the app keeps using localStorage.
 */

const SYNC_ON =
  typeof SUPABASE_URL === "string" && SUPABASE_URL.trim() !== "" &&
  typeof SUPABASE_ANON_KEY === "string" && SUPABASE_ANON_KEY.trim() !== "";

let sbClient = null;
let sbChannel = null;
let syncWarned = false;
let refreshTimer = null;
let seedAttempted = false;

function syncClient() {
  if (!SYNC_ON) return null;
  if (sbClient) return sbClient;
  if (typeof supabase === "undefined" || !supabase.createClient) return null;
  try {
    sbClient = supabase.createClient(SUPABASE_URL.trim(), SUPABASE_ANON_KEY.trim(), {
      auth: { persistSession: false, autoRefreshToken: false }
    });
  } catch (e) {
    syncWarn(e);
    sbClient = null;
  }
  return sbClient;
}

function syncWarn(error) {
  if (error) console.warn("AgriConnect sync:", error.message || error);
  if (syncWarned) return;
  syncWarned = true;
  if (typeof showToast === "function") showToast("Shared sync unavailable — saving in this browser only.");
}

/* ---------- row <-> app shape ---------- */
function listingRow(l) {
  return {
    id: String(l.id),
    crop: l.crop || "",
    qty: Number(l.qty) || 0,
    min_price: Number(l.minPrice) || 0,
    district: l.district || "",
    photo: l.photo || "",
    farmer_id: l.farmerId || "",
    farmer_name: l.farmerName || "",
    created: l.created || new Date().toISOString()
  };
}

function listingFromRow(r) {
  return {
    id: r.id,
    crop: r.crop,
    qty: Number(r.qty) || 0,
    minPrice: Number(r.min_price) || 0,
    district: r.district || "",
    photo: r.photo || "",
    farmerId: r.farmer_id || "",
    farmerName: r.farmer_name || "",
    created: r.created
  };
}

function bidRow(b) {
  return {
    id: String(b.id),
    listing_id: String(b.listingId),
    buyer_id: b.buyerId || "",
    buyer_name: b.buyerName || "",
    amount: Number(b.amount) || 0,
    qty: Number(b.qty) || 0,
    status: b.status || "pending",
    created: b.created || new Date().toISOString()
  };
}

function bidFromRow(r) {
  return {
    id: r.id,
    listingId: r.listing_id,
    buyerId: r.buyer_id || "",
    buyerName: r.buyer_name || "",
    amount: Number(r.amount) || 0,
    qty: Number(r.qty) || 0,
    status: r.status || "pending",
    created: r.created
  };
}

/* ---------- writes ---------- */
async function syncPushListing(l) {
  const c = syncClient();
  if (!c) return;
  const { error } = await c.from("listings").upsert(listingRow(l), { onConflict: "id" });
  if (error) syncWarn(error);
}

async function syncPushBid(b) {
  const c = syncClient();
  if (!c) return;
  const { error } = await c.from("bids").upsert(bidRow(b), { onConflict: "id" });
  if (error) syncWarn(error);
}

/* ---------- reads ---------- */
async function syncPull() {
  const c = syncClient();
  if (!c) return false;

  const [listingRes, bidRes] = await Promise.all([
    c.from("listings").select("*").order("created", { ascending: true }),
    c.from("bids").select("*").order("created", { ascending: true })
  ]);

  if (listingRes.error || bidRes.error) {
    syncWarn(listingRes.error || bidRes.error);
    return false;
  }

  /* First device to connect seeds the shared tables with the demo marketplace,
     so the site does not open empty. Upserts are keyed by id, so a second
     device doing the same thing cannot duplicate rows. */
  if (!listingRes.data.length && !bidRes.data.length && !seedAttempted) {
    seedAttempted = true;
    const jobs = [];
    if (state.listings.length) jobs.push(c.from("listings").upsert(state.listings.map(listingRow), { onConflict: "id" }));
    if (state.bids.length) jobs.push(c.from("bids").upsert(state.bids.map(bidRow), { onConflict: "id" }));
    if (jobs.length) await Promise.all(jobs);
    return true;
  }

  seedAttempted = true;
  state.listings = listingRes.data.map(listingFromRow);
  state.bids = bidRes.data.map(bidFromRow);
  if (typeof saveState === "function") saveState();
  return true;
}

function syncRefresh() {
  clearTimeout(refreshTimer);
  refreshTimer = setTimeout(async () => {
    const changed = await syncPull();
    if (changed && typeof renderAll === "function") renderAll();
  }, 300);
}

function syncSubscribe() {
  const c = syncClient();
  if (!c || sbChannel) return;
  try {
    sbChannel = c
      .channel("agri-market")
      .on("postgres_changes", { event: "*", schema: "public", table: "listings" }, syncRefresh)
      .on("postgres_changes", { event: "*", schema: "public", table: "bids" }, syncRefresh)
      .subscribe();
  } catch (e) {
    syncWarn(e);
  }
}

async function initSync() {
  if (!SYNC_ON) return;
  if (!syncClient()) {
    syncWarn();
    return;
  }
  const ok = await syncPull();
  if (ok && typeof renderAll === "function") renderAll();
  syncSubscribe();
}
