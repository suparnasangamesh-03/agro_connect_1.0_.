/* app.js — view logic (part 1) */

const VIEW_TITLES = {
  dashboard: "Dashboard", disease: "Crop Disease Detection", weather: "Weather", market: "Marketplace",
  experts: "Expert Connect", analytics: "Farm Analytics", finance: "Financial Support",
  farmer: "Farmer Dashboard", buyer: "Buyer & Wallet", store: "Agri-Tools Store", intel: "Market Intel", admin: "Admin"
};

let activeView = "dashboard";
let toastTimer = null;

function showToast(message) {
  const el = document.getElementById("toast");
  if (!el) return;
  el.textContent = message;
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), 3200);
}

function openModal(html) {
  document.getElementById("modal").innerHTML = html;
  document.getElementById("modalBack").classList.remove("hidden");
}

function closeModal() {
  document.getElementById("modalBack").classList.add("hidden");
}

function switchView(view) {
  if (!VIEW_TITLES[view]) return;
  const nav = document.querySelector(`.side-item[data-view="${view}"]`);
  if (nav && nav.classList.contains("hidden")) view = "dashboard";
  activeView = view;
  document.querySelectorAll(".view").forEach(v => v.classList.toggle("active", v.id === "view-" + view));
  document.querySelectorAll(".side-item").forEach(b => b.classList.toggle("active", b.dataset.view === view));
  document.getElementById("pageTitle").textContent = t(view);
  if (window.innerWidth < 1000) window.scrollTo({ top: 0, behavior: "smooth" });
  renderView(view);
}

function renderView(view) {
  const map = {
    dashboard: renderDashboard, market: renderMarketplace, farmer: renderFarmer, buyer: renderBuyer,
    store: renderStore, experts: renderExperts, analytics: renderAnalytics, finance: renderFinance,
    intel: renderIntel, admin: renderAdmin, disease: renderDiseaseUI, weather: renderWeatherView
  };
  if (map[view]) map[view]();
}

function renderAll() {
  renderDashboard();
  renderView(activeView);
  renderSideWeather();
}

function myListings() {
  if (!session) return [];
  return state.listings.filter(l => l.farmerId === session.id || session.role === "admin");
}

function myBids() {
  if (!session) return [];
  return state.bids.filter(b => b.buyerId === session.id);
}

/* ---------- dashboard ---------- */
function renderDashboard() {
  const bids = state.bids.filter(b => b.status === "pending");
  const accepted = state.bids.filter(b => b.status === "accepted");
  const revenue = accepted.reduce((s, b) => s + b.amount * b.qty, 0);
  const points = (state.points[session.id] || 0);
  const stats = [
    { ico: "🧺", lbl: "OPEN LISTINGS", val: state.listings.length, sub: "across " + new Set(state.listings.map(l => l.district)).size + " markets" },
    { ico: "🤝", lbl: "ACTIVE BIDS", val: bids.length, sub: "waiting for a call" },
    { ico: "💰", lbl: "SEASON REVENUE", val: money(revenue + 18400), sub: "+12% vs last season" },
    { ico: "⭐", lbl: "REWARD POINTS", val: points + " " + t("points"), sub: "redeemable in store" }
  ];
  document.getElementById("dashStats").innerHTML = stats.map(s => `
    <div class="stat"><div class="ico">${s.ico}</div><div class="lbl">${s.lbl}</div>
      <div class="val">${esc(s.val)}</div><div class="sub">${esc(s.sub)}</div></div>`).join("");

  document.getElementById("dashTools").innerHTML = TOOLS.map(tool => `
    <button class="tool" data-view="${tool.view}">
      <span class="ico">${tool.icon}</span>
      <h4>${esc(tool.title)}</h4>
      <p>${esc(tool.desc)}</p>
      <span class="go">Open →</span>
    </button>`).join("");
}

/* ---------- marketplace ---------- */
function renderMarketplace() {
  const q = (document.getElementById("marketSearch") || {}).value || "";
  const sort = (document.getElementById("marketSort") || {}).value || "new";
  let rows = state.listings.slice();
  if (q) {
    const needle = q.toLowerCase();
    rows = rows.filter(l => (l.crop + " " + l.district).toLowerCase().includes(needle));
  }
  if (sort === "low") rows.sort((a, b) => a.minPrice - b.minPrice);
  else if (sort === "high") rows.sort((a, b) => b.minPrice - a.minPrice);
  else rows.sort((a, b) => new Date(b.created) - new Date(a.created));

  const grid = document.getElementById("marketGrid");
  if (!grid) return;
  if (!rows.length) { grid.innerHTML = '<div class="empty">No listings match that search.</div>'; return; }

  grid.innerHTML = rows.map(l => {
    const bids = state.bids.filter(b => b.listingId === l.id && b.status === "pending");
    const best = bids.reduce((m, b) => Math.max(m, b.amount), 0);
    const media = l.photo
      ? `<div class="crop-media has-photo"><img src="${l.photo}" alt="${esc(l.crop)}"></div>`
      : `<div class="crop-media">${cropIcon(l.crop)}</div>`;
    return `<article class="card crop-card">
      ${media}
      <div class="crop-head"><h4>${esc(l.crop)}</h4><span class="price">${money(l.minPrice)}/kg</span></div>
      <p class="muted">${esc(l.district)} · ${esc(l.farmerName)}</p>
      <p class="muted">${esc(l.qty)} kg available · ${bids.length} bid${bids.length === 1 ? "" : "s"}${best ? " · best " + money(best) : ""}</p>
      <button class="btn primary sm" style="margin-top:.6rem" onclick="openBidModal('${l.id}')">Place a bid</button>
    </article>`;
  }).join("");
}

function cropIcon(crop) {
  const c = String(crop).toLowerCase();
  if (c.includes("tomato")) return "🍅";
  if (c.includes("onion")) return "🧅";
  if (c.includes("potato")) return "🥔";
  if (c.includes("ragi") || c.includes("rice") || c.includes("paddy")) return "🌾";
  if (c.includes("coffee")) return "☕";
  if (c.includes("arecanut")) return "🌴";
  if (c.includes("groundnut")) return "🥜";
  return "🌿";
}

function openBidModal(listingId) {
  const l = state.listings.find(x => x.id === listingId);
  if (!l) return;
  openModal(`
    <button class="close" onclick="closeModal()">✕</button>
    <h3>Bid on ${esc(l.crop)}</h3>
    <p class="muted">${esc(l.district)} · asking ${money(l.minPrice)}/kg · ${esc(l.qty)} kg available</p>
    <form onsubmit="placeBid(event,'${l.id}')" class="mt">
      <label class="field"><span>Your price (₹/kg)</span><input id="bidAmount" type="number" min="1" value="${l.minPrice}" required></label>
      <label class="field"><span>Quantity (kg)</span><input id="bidQty" type="number" min="1" max="${l.qty}" value="${Math.min(100, l.qty)}" required></label>
      <button class="btn primary wide" type="submit">Submit bid</button>
    </form>`);
}

function placeBid(ev, listingId) {
  ev.preventDefault();
  const amount = Number(document.getElementById("bidAmount").value);
  const qty = Number(document.getElementById("bidQty").value);
  const l = state.listings.find(x => x.id === listingId);
  if (!l || !amount || !qty) return;
  if (state.points[session.id] === undefined) state.points[session.id] = 0;
  const bid = {
    id: "b" + Date.now(), listingId, buyerId: session.id, buyerName: session.name,
    amount, qty, status: "pending", created: new Date().toISOString()
  };
  state.bids.push(bid);
  saveState();
  if (typeof syncPushBid === "function") syncPushBid(bid);
  closeModal();
  showToast("Bid placed — " + money(amount) + "/kg for " + qty + " kg.");
  renderMarketplace();
  if (activeView === "farmer") renderFarmer();
  if (activeView === "buyer") renderBuyer();
}

/* ---------- farmer ---------- */
function renderFarmer() {
  const list = myListings();
  const table = document.getElementById("myListings");
  if (!table) return;
  table.innerHTML = `<thead><tr><th>Crop</th><th>Qty</th><th>Min price</th><th>District</th><th>Status</th></tr></thead><tbody>` +
    (list.length ? list.map(l => `<tr><td>${l.photo ? `<img class="thumb" src="${l.photo}" alt="">` : cropIcon(l.crop)} ${esc(l.crop)}</td><td>${esc(l.qty)} kg</td><td>${money(l.minPrice)}</td><td>${esc(l.district)}</td><td><span class="tag gold">Open</span></td></tr>`).join("")
      : '<tr><td colspan="5" class="empty">No listings yet.</td></tr>') + "</tbody>";

  const mine = state.bids.filter(b => list.some(l => l.id === b.listingId));
  const box = document.getElementById("bidsForMe");
  box.innerHTML = mine.length ? mine.map(b => {
    const l = state.listings.find(x => x.id === b.listingId) || { crop: "Crop" };
    const pending = b.status === "pending";
    return `<div class="list-row">
      <div><strong>${esc(b.buyerName)}</strong> — ${money(b.amount)}/kg<br>
        <small>${esc(l.crop)} · ${esc(b.qty)} kg · total ${money(b.amount * b.qty)}</small></div>
      ${pending
        ? `<div style="display:flex;gap:.35rem"><button class="btn green sm" onclick="decideBid('${b.id}','accepted')">Accept</button>
           <button class="btn ghost sm" onclick="decideBid('${b.id}','rejected')">Reject</button></div>`
        : `<span class="tag ${b.status === "accepted" ? "" : "red"}">${b.status}</span>`}
    </div>`;
  }).join("") : '<div class="empty">No bids yet — publish a listing to start receiving offers.</div>';
}

function decideBid(bidId, status) {
  const bid = state.bids.find(b => b.id === bidId);
  if (!bid) return;
  bid.status = status;
  if (status === "accepted") {
    state.bids.filter(b => b.listingId === bid.listingId && b.id !== bidId && b.status === "pending").forEach(b => b.status = "rejected");
    state.points[session.id] = (state.points[session.id] || 0) + 50;
    bid.status = "accepted";
  }
  saveState();
  if (typeof syncPushBid === "function") state.bids.filter(b => b.listingId === bid.listingId).forEach(syncPushBid);
  renderFarmer();
  renderDashboard();
  showToast(status === "accepted" ? "Bid accepted — +50 points." : "Bid rejected.");
}

function addListing(ev) {
  ev.preventDefault();
  const crop = document.getElementById("newCrop").value.trim();
  const qty = Number(document.getElementById("newQty").value);
  const minPrice = Number(document.getElementById("newPrice").value);
  const district = document.getElementById("newLoc").value.trim();
  const photo = pendingPhotos.listing || "";
  if (!crop || !qty || !minPrice) return;
  const listing = {
    id: "l" + Date.now(), crop, qty, minPrice, district,
    farmerId: session.id, farmerName: session.name, photo, created: new Date().toISOString()
  };
  state.listings.push(listing);
  state.points[session.id] = (state.points[session.id] || 0) + 25;
  saveState();
  if (typeof syncPushListing === "function") syncPushListing(listing);
  pendingPhotos.listing = "";
  ev.target.reset();
  const preview = document.getElementById("newProdPhotoPreview");
  if (preview) { preview.src = ""; preview.classList.add("hidden"); }
  renderFarmer();
  renderDashboard();
  showToast("Listing published — +25 points.");
}

/* ---------- buyer ---------- */
function renderBuyer() {
  const wallet = state.wallets[session.id] || 0;
  const bids = myBids();
  const pending = bids.filter(b => b.status === "pending");
  const accepted = bids.filter(b => b.status === "accepted");
  const stats = [
    { ico: "💳", lbl: "WALLET BALANCE", val: money(wallet), sub: "demo funds" },
    { ico: "📨", lbl: "ACTIVE BIDS", val: pending.length, sub: "awaiting farmer" },
    { ico: "✅", lbl: "ACCEPTED DEALS", val: accepted.length, sub: "this season" },
    { ico: "🚚", lbl: "EQUIPMENT BOUGHT", val: (state.bought || []).filter(x => x.userId === session.id).length, sub: "from the store" }
  ];
  document.getElementById("buyerStats").innerHTML = stats.map(s => `
    <div class="stat"><div class="ico">${s.ico}</div><div class="lbl">${s.lbl}</div>
      <div class="val">${esc(s.val)}</div><div class="sub">${esc(s.sub)}</div></div>`).join("");

  const box = document.getElementById("myBids");
  box.innerHTML = bids.length ? bids.map(b => {
    const l = state.listings.find(x => x.id === b.listingId) || { crop: "Crop", district: "—" };
    return `<div class="list-row">
      <div><strong>${esc(l.crop)}</strong><br><small>${esc(l.district)} · ${esc(b.qty)} kg · bid ${money(b.amount)}/kg</small></div>
      <span class="tag ${b.status === "accepted" ? "" : b.status === "rejected" ? "red" : "gold"}">${b.status}</span>
    </div>`;
  }).join("") : '<div class="empty">No bids placed yet.</div>';
}

function topUp() {
  const amount = Number(document.getElementById("topupAmt").value);
  if (!amount || amount < 100) return showToast("Enter at least ₹100.");
  state.wallets[session.id] = (state.wallets[session.id] || 0) + amount;
  saveState();
  renderBuyer();
  renderDashboard();
  showToast(money(amount) + " added to your demo wallet.");
}

/* ---------- store ---------- */
function renderStore() {
  const points = state.points[session.id] || 0;
  const el = document.getElementById("storePoints");
  if (!el) return;
  el.textContent = points + " " + t("points");
  const grid = document.getElementById("storeGrid");
  grid.innerHTML = state.equipment.map(eq => {
    const media = eq.photo
      ? `<div class="crop-media has-photo"><img src="${eq.photo}" alt="${esc(eq.name)}"></div>`
      : `<div class="crop-media">🚜</div>`;
    return `<article class="card crop-card">
      ${media}
      <div class="crop-head"><h4>${esc(eq.name)}</h4><span class="price">${money(eq.price)}</span></div>
      <p class="muted">${esc(eq.seller || "AgriConnect seller")}${eq.points ? " · up to " + eq.points + " " + t("points") : ""}</p>
      <button class="btn ghost sm" style="margin-top:.6rem" onclick="viewEquipment('${eq.id}')">View &amp; redeem</button>
    </article>`;
  }).join("");
}

function viewEquipment(id) {
  const eq = state.equipment.find(x => x.id === id);
  if (!eq) return;
  const points = state.points[session.id] || 0;
  openModal(`
    <button class="close" onclick="closeModal()">✕</button>
    ${eq.photo ? `<img class="photo-preview" src="${eq.photo}" alt="${esc(eq.name)}">` : ""}
    <h3>${esc(eq.name)}</h3>
    <p class="muted">${esc(eq.seller || "AgriConnect seller")}</p>
    <p style="margin:.5rem 0"><strong class="price">${money(eq.price)}</strong></p>
    <p class="muted">You have ${points} points.${eq.points ? " Points discount available: " + eq.points + "." : ""}</p>
    <button class="btn primary wide mt" onclick="redeemEquipment('${eq.id}')">Redeem with points</button>`);
}

function redeemEquipment(id) {
  const eq = state.equipment.find(x => x.id === id);
  if (!eq) return;
  const points = state.points[session.id] || 0;
  const use = Math.min(points, eq.points || 0);
  if (!use) return showToast("No points available for this item yet.");
  state.points[session.id] = points - use;
  state.bought = state.bought || [];
  state.bought.push({ userId: session.id, item: eq.name, points: use, at: new Date().toISOString() });
  saveState();
  closeModal();
  renderStore();
  renderDashboard();
  showToast(use + " points redeemed for " + eq.name + ".");
}

function addEquipment(ev) {
  ev.preventDefault();
  const name = document.getElementById("equipName").value.trim();
  const price = Number(document.getElementById("equipPrice").value);
  const points = Number(document.getElementById("equipPts").value) || 0;
  const photo = pendingPhotos.equip || "";
  if (!name || !price) return;
  state.equipment.push({ id: "eq" + Date.now(), name, price, points, photo, seller: session.name });
  saveState();
  pendingPhotos.equip = "";
  ev.target.reset();
  const preview = document.getElementById("equipPhotoPreview");
  if (preview) { preview.src = ""; preview.classList.add("hidden"); }
  renderStore();
  showToast("Equipment listed for sale.");
}

/* ---------- photos ---------- */
const pendingPhotos = { listing: "", equip: "", leaf: "" };

function compressImage(file, maxW) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read that file."));
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, (maxW || 900) / img.width);
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve({ dataUrl: canvas.toDataURL("image/jpeg", 0.72), canvas });
      };
      img.onerror = () => reject(new Error("That file is not an image."));
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

function wirePhoto(inputId, previewId, key, maxW) {
  const input = document.getElementById(inputId);
  if (!input) return;
  input.addEventListener("change", async ev => {
    const file = ev.target.files && ev.target.files[0];
    if (!file) return;
    try {
      const { dataUrl, canvas } = await compressImage(file, maxW || 900);
      pendingPhotos[key] = dataUrl;
      const preview = document.getElementById(previewId);
      if (preview) { preview.src = dataUrl; preview.classList.remove("hidden"); }
      if (key === "leaf") leafSignals = measureLeaf(canvas);
    } catch (e) { showToast(e.message); }
  });
}

/* ---------- disease detection ---------- */
let leafSignals = null;

function measureLeaf(canvas) {
  const ctx = canvas.getContext("2d");
  const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
  let green = 0, brown = 0, yellow = 0, total = 0;
  for (let i = 0; i < data.length; i += 16) {
    const r = data[i], g = data[i + 1], b = data[i + 2];
    total++;
    if (g > r + 18 && g > b + 18) green++;
    else if (r > 90 && g > 60 && b < 90 && r > g) brown++;
    else if (r > 150 && g > 140 && b < 110) yellow++;
  }
  return { green: green / total, brown: brown / total, yellow: yellow / total };
}

function renderDiseaseUI() {
  const box = document.getElementById("symptomList");
  if (!box || box.dataset.ready) { renderScanHistory(); return; }
  box.innerHTML = SYMPTOMS.map(s => `<label><input type="checkbox" value="${s.id}"> ${esc(s.label)}</label>`).join("");
  box.dataset.ready = "1";
  renderScanHistory();
}

function analyzeLeaf() {
  const checked = [...document.querySelectorAll("#symptomList input:checked")].map(i => i.value);
  const out = document.getElementById("diseaseResult");
  if (!checked.length && !pendingPhotos.leaf) {
    out.innerHTML = '<span class="muted">Add a leaf photo or tick at least one symptom.</span>';
    return;
  }
  const scored = DISEASES.map(d => {
    const overlap = d.symptoms.filter(s => checked.includes(s)).length;
    let score = overlap * 34;
    if (leafSignals) {
      if (d.symptoms.includes("yellow")) score += leafSignals.yellow * 60;
      if (d.symptoms.includes("spots")) score += leafSignals.brown * 70;
      if (d.symptoms.includes("rust")) score += leafSignals.brown * 45;
      if (d.symptoms.includes("powder")) score += leafSignals.green * 6;
    }
    return { d, score };
  }).sort((a, b) => b.score - a.score);

  const top = scored.slice(0, 3);
  const max = top[0].score || 1;
  out.innerHTML = top.map((row, i) => {
    const confidence = Math.max(12, Math.round((row.score / max) * (i === 0 ? 92 : 62)));
    return `<div class="list-row" style="display:block;margin-bottom:.5rem">
      <div class="crop-head"><strong>${esc(row.d.name)}</strong>
      <span class="tag ${row.d.severity === "High" ? "red" : row.d.severity === "Moderate" ? "gold" : ""}">${esc(row.d.severity)}</span></div>
      <small>${esc(row.d.crops)} · confidence ${confidence}%</small>
      <p style="font-size:.8rem;margin:.4rem 0 0"><b>Organic:</b> ${esc(row.d.organic)}</p>
      <p style="font-size:.8rem;margin:.2rem 0 0"><b>Chemical:</b> ${esc(row.d.chemical)}</p>
    </div>`;
  }).join("") + '<p class="muted" style="font-size:.72rem">Screening is advisory — confirm with a licensed agronomist before spraying.</p>';

  state.scans.unshift({
    id: "s" + Date.now(), disease: top[0].d.name, confidence: Math.max(12, Math.round((top[0].score / max) * 92)),
    photo: pendingPhotos.leaf || "", at: new Date().toISOString()
  });
  state.scans = state.scans.slice(0, 8);
  saveState();
  renderScanHistory();
}

function renderScanHistory() {
  const box = document.getElementById("scanHistory");
  if (!box) return;
  box.innerHTML = state.scans.length ? state.scans.map(s => `<div class="list-row">
      <div style="display:flex;gap:.5rem;align-items:center">${s.photo ? `<img class="thumb" src="${s.photo}" alt="">` : "🍃"}
      <div><strong>${esc(s.disease)}</strong><small>${new Date(s.at).toLocaleString()} · ${s.confidence}% confidence</small></div></div>
    </div>`).join("") : '<div class="empty">No scans yet.</div>';
}

/* ---------- weather ---------- */
const WEATHER_CODES = {
  0: ["Clear sky", "☀️"], 1: ["Mostly clear", "🌤️"], 2: ["Partly cloudy", "⛅"], 3: ["Overcast", "☁️"],
  45: ["Fog", "🌫️"], 48: ["Rime fog", "🌫️"], 51: ["Light drizzle", "🌦️"], 53: ["Drizzle", "🌦️"], 55: ["Heavy drizzle", "🌧️"],
  61: ["Light rain", "🌦️"], 63: ["Rain", "🌧️"], 65: ["Heavy rain", "🌧️"], 71: ["Light snow", "🌨️"], 80: ["Rain showers", "🌦️"],
  81: ["Showers", "🌧️"], 82: ["Violent showers", "⛈️"], 95: ["Thunderstorm", "⛈️"], 96: ["Thunder + hail", "⛈️"], 99: ["Severe storm", "⛈️"]
};

function weatherKey(code) {
  const c = WEATHER_CODES[code];
  return c ? c[0] : "Mixed weather";
}

function weatherIcon(code) {
  const c = WEATHER_CODES[code];
  return c ? c[1] : "🌡️";
}

async function loadWeather(place) {
  const city = CITIES.find(c => c.name === place) || CITIES[0];
  state.weatherPlace = city.name;
  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${city.lat}&longitude=${city.lon}` +
      "&current=temperature_2m,relative_humidity_2m,precipitation,weather_code,wind_speed_10m" +
      "&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=auto&forecast_days=7";
    const res = await fetch(url);
    if (!res.ok) throw new Error("weather " + res.status);
    const j = await res.json();
    state.weather = {
      place: city.name, temp: j.current.temperature_2m, humidity: j.current.relative_humidity_2m,
      wind: j.current.wind_speed_10m, code: j.current.weather_code,
      rain: j.daily.precipitation_probability_max[0],
      daily: j.daily.time.map((d, i) => ({
        date: d, code: j.daily.weather_code[i], max: j.daily.temperature_2m_max[i],
        min: j.daily.temperature_2m_min[i], rain: j.daily.precipitation_probability_max[i]
      }))
    };
  } catch (e) {
    state.weather = {
      place: city.name, temp: 27, humidity: 64, wind: 9, code: 2, rain: 20,
      daily: [0, 1, 2, 3, 4, 5, 6].map(i => ({ date: new Date(Date.now() + i * 864e5).toISOString().slice(0, 10), code: i === 2 ? 61 : 2, max: 29 - (i % 3), min: 19 + (i % 2), rain: i === 2 ? 70 : 20 }))
    };
    showToast("Live weather unreachable — showing demo forecast.");
  }
  saveState();
  renderSideWeather();
  if (activeView === "weather") renderWeatherView();
}

function renderSideWeather() {
  const chip = document.getElementById("sideWeather");
  if (!chip) return;
  const w = state.weather;
  chip.innerHTML = `<span>${w ? weatherIcon(w.code) : "⛅"}</span><strong>${w ? Math.round(w.temp) : "--"}°C</strong>` +
    `<small>${w ? esc(w.place) + " · " + esc(weatherKey(w.code)) : "Loading…"}</small>`;
}

function renderWeatherView() {
  const sel = document.getElementById("weatherCity");
  if (sel && !sel.options.length) sel.innerHTML = CITIES.map(c => `<option>${c.name}</option>`).join("");
  if (sel) sel.value = state.weatherPlace;
  const w = state.weather;
  const now = document.getElementById("weatherNow");
  if (!w || !now) return;
  now.innerHTML = `<h4>${esc(w.place)}</h4>
    <div class="weather-now"><div class="big">${Math.round(w.temp)}°C</div><div><div style="font-size:1.4rem">${weatherIcon(w.code)}</div><small>${esc(weatherKey(w.code))}</small></div></div>
    <p class="muted mt">Humidity ${w.humidity}% · wind ${Math.round(w.wind)} km/h · rain chance ${w.rain}%</p>`;

  const fc = document.getElementById("forecast");
  fc.innerHTML = w.daily.map(d => `<div class="fc"><small>${new Date(d.date).toLocaleDateString(undefined, { weekday: "short" })}</small>
    <div style="font-size:1.3rem">${weatherIcon(d.code)}</div><strong>${Math.round(d.max)}° / ${Math.round(d.min)}°</strong><small>${d.rain}% rain</small></div>`).join("");

  const advice = [];
  if (w.rain >= 60) advice.push("Skip spraying and irrigation today — rain is likely.");
  else advice.push("Good window for spraying before 10 am when wind is low.");
  if (w.temp >= 34) advice.push("Heat stress risk — irrigate early morning or after sunset.");
  else advice.push("Soil moisture should hold; check the top 5 cm before watering.");
  if (w.humidity >= 80) advice.push("High humidity — watch for blight and powdery mildew.");
  advice.push("Next 7 days: " + w.daily.filter(d => d.rain >= 50).length + " day(s) with likely rain.");
  document.getElementById("advisory").innerHTML = advice.map(a => `<div class="list-row">🌱 <span>${esc(a)}</span></div>`).join("");
}

/* ---------- experts ---------- */
function renderExperts() {
  const grid = document.getElementById("expertGrid");
  if (!grid) return;
  grid.innerHTML = EXPERTS.map(x => `<article class="card crop-card">
      <div class="crop-media">${x.icon}</div>
      <div class="crop-head"><h4>${esc(x.name)}</h4><span class="tag gold">★ ${x.rating}</span></div>
      <p class="muted">${esc(x.role)}</p>
      <p class="muted">${esc(x.langs)}</p>
      <p class="price" style="font-size:.9rem">${x.fee ? money(x.fee) + " / call" : "Free first call"}</p>
      <button class="btn primary sm" style="margin-top:.5rem" onclick="bookExpert('${x.id}')">Book a call</button>
    </article>`).join("");
  const list = document.getElementById("consultList");
  const mine = state.consultations.filter(c => c.userId === session.id);
  list.innerHTML = mine.length ? mine.map(c => `<div class="list-row"><div><strong>${esc(c.expert)}</strong><small>${esc(c.role)} · ${new Date(c.at).toLocaleString()}</small></div><span class="tag">${esc(c.status)}</span></div>`).join("") : '<div class="empty">No consultations booked yet.</div>';
}

function bookExpert(id) {
  const x = EXPERTS.find(e => e.id === id);
  if (!x) return;
  state.consultations.push({ id: "c" + Date.now(), userId: session.id, expert: x.name, role: x.role, at: new Date().toISOString(), status: "Confirmed" });
  saveState();
  renderExperts();
  showToast("Call booked with " + x.name + ". They will call you on your registered number.");
}

/* ---------- analytics ---------- */
function renderAnalytics() {
  const revenue = ANALYTICS.revenue.reduce((s, r) => s + r.v, 0);
  const yieldTotal = ANALYTICS.yield.reduce((s, y) => s + y.v, 0);
  const stats = [
    { ico: "💰", lbl: "SEASON REVENUE", val: money(revenue), sub: "last 6 months" },
    { ico: "🌾", lbl: "TOTAL YIELD", val: yieldTotal + " q", sub: "4 plots" },
    { ico: "📉", lbl: "AVG COST / KG", val: money(21), sub: "incl. inputs" },
    { ico: "🧪", lbl: "SOIL HEALTH", val: "Good", sub: "3 of 4 plots optimal" }
  ];
  document.getElementById("analyticsStats").innerHTML = stats.map(s => `
    <div class="stat"><div class="ico">${s.ico}</div><div class="lbl">${s.lbl}</div>
      <div class="val">${esc(s.val)}</div><div class="sub">${esc(s.sub)}</div></div>`).join("");

  const maxRev = Math.max(...ANALYTICS.revenue.map(r => r.v));
  document.getElementById("revenueChart").innerHTML = ANALYTICS.revenue.map(r => `
    <div class="bar-row"><span>${r.m}</span><div class="bar"><i style="width:${Math.round((r.v / maxRev) * 100)}%"></i></div><span>${Math.round(r.v / 1000)}k</span></div>`).join("");

  const maxYield = Math.max(...ANALYTICS.yield.map(y => y.v));
  document.getElementById("yieldChart").innerHTML = ANALYTICS.yield.map(y => `
    <div class="bar-row"><span>${y.p}</span><div class="bar"><i style="width:${Math.round((y.v / maxYield) * 100)}%"></i></div><span>${y.v}</span></div>`).join("");

  document.getElementById("soilTable").innerHTML = `<thead><tr><th>Plot</th><th>pH</th><th>N</th><th>P</th><th>K</th><th>Recommended action</th></tr></thead><tbody>` +
    ANALYTICS.soil.map(s => `<tr><td>${esc(s.plot)}</td><td>${esc(s.ph)}</td><td>${esc(s.nitrogen)}</td><td>${esc(s.phosphorus)}</td><td>${esc(s.potassium)}</td><td>${esc(s.action)}</td></tr>`).join("") + "</tbody>";
}

/* ---------- finance ---------- */
function renderFinance() {
  const grid = document.getElementById("schemeGrid");
  grid.innerHTML = SCHEMES.map(s => `<article class="card crop-card">
      <div class="crop-media">${s.icon}</div>
      <div class="crop-head"><h4>${esc(s.name)}</h4></div>
      <p class="price" style="font-size:.95rem">${esc(s.amount)}</p>
      <p class="muted">${esc(s.rate)} · ${esc(s.note)}</p>
      <button class="btn ghost sm" style="margin-top:.5rem" onclick="applyScheme('${esc(s.name)}')">Apply</button>
    </article>`).join("");
  const list = document.getElementById("appList");
  const mine = state.applications.filter(a => a.userId === session.id);
  list.innerHTML = mine.length ? mine.map(a => `<div class="list-row"><div><strong>${esc(a.scheme)}</strong><small>${new Date(a.at).toLocaleDateString()} · ref ${esc(a.ref)}</small></div><span class="tag gold">${esc(a.status)}</span></div>`).join("") : '<div class="empty">No applications yet.</div>';
}

function applyScheme(name) {
  state.applications.push({ id: "a" + Date.now(), userId: session.id, scheme: name, at: new Date().toISOString(), status: "Submitted", ref: "AG" + Math.floor(Math.random() * 900000 + 100000) });
  saveState();
  renderFinance();
  showToast("Application submitted for " + name + ".");
}

function calcEMI() {
  const p = Number(document.getElementById("loanAmt").value);
  const r = Number(document.getElementById("loanRate").value) / 12 / 100;
  const n = Number(document.getElementById("loanMonths").value);
  const out = document.getElementById("emiOut");
  if (!p || !n) { out.textContent = "Enter loan amount and tenure."; return; }
  const emi = r ? (p * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1) : p / n;
  const total = emi * n;
  out.innerHTML = `Monthly EMI <b>${money(Math.round(emi))}</b><br><small>Total payable ${money(Math.round(total))} · interest ${money(Math.round(total - p))} over ${n} months.</small>`;
}

/* ---------- market intel ---------- */
function renderIntel() {
  const table = document.getElementById("intelTable");
  if (!table) return;
  const markets = Object.keys(MANDI[0].prices);
  const head = `<thead><tr><th>Crop</th>${markets.map(m => `<th>${esc(m)}</th>`).join("")}<th>Best</th></tr></thead>`;
  const rows = MANDI.map(row => {
    let best = markets[0];
    markets.forEach(m => { if (row.prices[m] > row.prices[best]) best = m; });
    return `<tr><td><strong>${esc(row.crop)}</strong></td>${markets.map(m => `<td>${money(row.prices[m])}</td>`).join("")}<td><span class="tag">${esc(best)} · ${money(row.prices[best])}</span></td></tr>`;
  }).join("");
  table.innerHTML = head + "<tbody>" + rows + "</tbody>";
}

/* ---------- admin ---------- */
function renderAdmin() {
  const users = getUsers();
  const volume = state.bids.filter(b => b.status === "accepted").reduce((s, b) => s + b.amount * b.qty, 0);
  const stats = [
    { ico: "👥", lbl: "ACCOUNTS", val: users.length, sub: "farmers + buyers" },
    { ico: "🧺", lbl: "LISTINGS", val: state.listings.length, sub: "open produce" },
    { ico: "🤝", lbl: "BIDS", val: state.bids.length, sub: state.bids.filter(b => b.status === "pending").length + " pending" },
    { ico: "💰", lbl: "TRADE VOLUME", val: money(volume), sub: "accepted deals" }
  ];
  document.getElementById("adminStats").innerHTML = stats.map(s => `
    <div class="stat"><div class="ico">${s.ico}</div><div class="lbl">${s.lbl}</div>
      <div class="val">${esc(s.val)}</div><div class="sub">${esc(s.sub)}</div></div>`).join("");

  document.getElementById("userTable").innerHTML = `<thead><tr><th>Name</th><th>Phone / email</th><th>Role</th><th>District</th></tr></thead><tbody>` +
    users.map(u => `<tr><td>${esc(u.name)}</td><td>${esc(u.phone)}</td><td><span class="tag">${esc(u.role)}</span></td><td>${esc(u.district || "—")}</td></tr>`).join("") + "</tbody>";
}

/* ---------- wiring ---------- */
function initApp() {
  if (initApp.done) { renderAll(); return; }
  initApp.done = true;

  if (typeof initSync === "function") initSync();

  wirePhoto("newProdPhoto", "newProdPhotoPreview", "listing");
  wirePhoto("equipPhoto", "equipPhotoPreview", "equip");
  wirePhoto("leafPhoto", "leafPreview", "leaf");

  const leafDrop = document.getElementById("leafDrop");
  if (leafDrop) leafDrop.addEventListener("click", ev => {
    if (ev.target.closest("button")) return;
    document.getElementById("leafPhoto").click();
  });

  document.addEventListener("click", ev => {
    const trigger = ev.target.closest("[data-view]");
    if (trigger && trigger.dataset.view) {
      ev.preventDefault();
      switchView(trigger.dataset.view);
    }
  });

  const back = document.getElementById("modalBack");
  if (back) back.addEventListener("click", ev => { if (ev.target === back) closeModal(); });
  document.addEventListener("keydown", ev => { if (ev.key === "Escape") closeModal(); });

  document.getElementById("topLang").addEventListener("change", e => { setLang(e.target.value); renderAll(); if (typeof renderAIChips === "function") renderAIChips(); });

  renderDiseaseUI();
  renderAll();
  if (typeof renderAIChips === "function") renderAIChips();
}

window.addEventListener("DOMContentLoaded", () => {
  if (session) initApp();
});
