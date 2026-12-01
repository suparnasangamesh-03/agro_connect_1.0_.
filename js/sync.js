/* sync.js — shared marketplace store for listings and bids.
 *
 * Two interchangeable backends are supported, so the same files run anywhere:
 *
 *   1. Same-origin API  — when the site is hosted with the AgriConnect worker
 *      (worker/index.js), /api/health answers and listings/bids live in D1.
 *      The page polls /api/market so a bid placed on another device shows up.
 *   2. Supabase         — when js/config.js holds a project URL and anon key,
 *      those tables are used and changes arrive live over websockets.
 *
 * With neither available (for example plain GitHub Pages with an empty
 * config.js) this file does nothing and the app keeps using localStorage only.
 */

const SYNC_API_BASE = "/api";

const SYNC_ON =
  typeof SUPABASE_URL === "string" && SUPABASE_URL.trim() !== "" &&
  typeof SUPABASE_ANON_KEY === "string" && SUPABASE_ANON_KEY.trim() !== "";

const SYNC_POLL_MS = 8000;

let sbClient = null;
let sbChannel = null;
let backend = null;          // "supabase" | "api" | null
let lastSignature = "";
let pollTimer = null;
let refreshTimer = null;
let seedAttempted = false;
let syncWarned = false;

/* ---------- backend detection ---------- */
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

async function syncBackend() {
  if (backend) return backend;
  if (SYNC_ON && syncClient()) {
    backend = "supabase";
    return backend;
  }
  try {
    const res = await fetch(SYNC_API_BASE + "/health", {
      headers: { accept: "application/json" },
      cache: "no-store"
    });
    if (res.ok) {
      const info = await res.json().catch(() => null);
      if (info && info.service === "agriconnect") {
        backend = "api";
        return backend;
      }
    }
  } catch (e) {
    /* no API on this host — local-only mode */
  }
  return null;
}

function syncWarn(error) {
  if (error) console.warn("AgriConnect sync:", error.message || error);
  if (syncWarned) return;
  syncWarned = true;
  if (typeof showToast === "function") showToast("Shared sync unavailable — saving in this browser only.");
}

async function apiSend(route, payload) {
  try {
    const res = await fetch(SYNC_API_BASE + route, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload)
    });
    if (!res.ok) throw new Error("HTTP " + res.status);
    return true;
  } catch (e) {
    syncWarn(e);
    return false;
  }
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

function marketSignature(listings, bids) {
  return listings.map(l => l.id).join(",") + "|" +
    bids.map(b => b.id + ":" + b.status + ":" + b.amount + ":" + b.qty).join(",");
}

/* ---------- writes ---------- */
async function syncPushListing(l) {
  const b = await syncBackend();
  if (!b) return;
  const row = listingRow(l);
  if (b === "api") {
    await apiSend("/listings", { listings: [row] });
    return;
  }
  const { error } = await syncClient().from("listings").upsert(row, { onConflict: "id" });
  if (error) syncWarn(error);
}

async function syncPushBid(bid) {
  const b = await syncBackend();
  if (!b) return;
  const row = bidRow(bid);
  if (b === "api") {
    await apiSend("/bids", { bids: [row] });
    return;
  }
  const { error } = await syncClient().from("bids").upsert(row, { onConflict: "id" });
  if (error) syncWarn(error);
}

async function pushRows(kind, rows) {
  if (!rows.length) return;
  const b = await syncBackend();
  if (!b) return;
  if (b === "api") {
    await apiSend("/" + kind, { [kind]: rows });
    return;
  }
  const { error } = await syncClient().from(kind).upsert(rows, { onConflict: "id" });
  if (error) syncWarn(error);
}

/* ---------- reads ---------- */
async function syncPull() {
  const b = await syncBackend();
  if (!b) return false;

  let listings;
  let bids;

  if (b === "api") {
    try {
      const res = await fetch(SYNC_API_BASE + "/market", {
        headers: { accept: "application/json" },
        cache: "no-store"
      });
      if (!res.ok) throw new Error("HTTP " + res.status);
      const data = await res.json();
      listings = data.listings || [];
      bids = data.bids || [];
    } catch (e) {
      syncWarn(e);
      return false;
    }
  } else {
    const client = syncClient();
    const [listingRes, bidRes] = await Promise.all([
      client.from("listings").select("*").order("created", { ascending: true }),
      client.from("bids").select("*").order("created", { ascending: true })
    ]);
    if (listingRes.error || bidRes.error) {
      syncWarn(listingRes.error || bidRes.error);
      return false;
    }
    listings = listingRes.data;
    bids = bidRes.data;
  }

  /* First device to reach an empty shared store seeds it with the demo market,
     so the site never opens blank. Upserts are keyed by id, so a second device
     doing the same cannot duplicate anything. */
  if (!listings.length && !bids.length && !seedAttempted) {
    seedAttempted = true;
    if (state.listings.length) await pushRows("listings", state.listings.map(listingRow));
    if (state.bids.length) await pushRows("bids", state.bids.map(bidRow));
    lastSignature = marketSignature(state.listings, state.bids);
    return true;
  }

  seedAttempted = true;
  const nextListings = listings.map(listingFromRow);
  const nextBids = bids.map(bidFromRow);
  const sig = marketSignature(nextListings, nextBids);
  if (sig === lastSignature) return false;
  lastSignature = sig;
  state.listings = nextListings;
  state.bids = nextBids;
  if (typeof saveState === "function") saveState();
  return true;
}

/* ---------- live updates ---------- */
function syncRefresh() {
  clearTimeout(refreshTimer);
  refreshTimer = setTimeout(async () => {
    const changed = await syncPull();
    if (changed && typeof renderAll === "function") renderAll();
  }, 250);
}

function startPolling() {
  if (pollTimer) return;
  pollTimer = setInterval(() => {
    if (document.hidden) return;
    syncRefresh();
  }, SYNC_POLL_MS);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) syncRefresh();
  });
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
  const b = await syncBackend();
  if (!b) return false;
  const changed = await syncPull();
  if (changed && typeof renderAll === "function") renderAll();
  if (b === "supabase") syncSubscribe();
  else startPolling();
  return true;
}
