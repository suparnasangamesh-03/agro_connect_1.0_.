/* data.js — seed data and persistent state */

const TOOLS = [
  { view: "disease", icon: "🍃", title: "Crop Disease Detection", desc: "Screen a leaf photo for disease and get treatment options." },
  { view: "weather", icon: "🌦️", title: "Weather", desc: "7-day hyperlocal forecast with irrigation and spraying advice." },
  { view: "market", icon: "🛒", title: "Marketplace", desc: "Sell direct to buyers and accept the best live bid." },
  { view: "experts", icon: "👩‍🌾", title: "Expert Connect", desc: "Talk to agronomists and market advisors in your language." },
  { view: "analytics", icon: "📈", title: "Farm Analytics", desc: "Track revenue, yield and soil health across your plots." },
  { view: "finance", icon: "💰", title: "Financial Support", desc: "Government schemes, crop loans and subsidies in one place." }
];

const SYMPTOMS = [
  { id: "spots", label: "Dark spots on leaves" },
  { id: "yellow", label: "Yellowing leaves" },
  { id: "holes", label: "Holes or chewed edges" },
  { id: "powder", label: "White powder coating" },
  { id: "wilting", label: "Wilting / drooping" },
  { id: "curl", label: "Curling or mosaic pattern" },
  { id: "rust", label: "Orange rust pustules" },
  { id: "rot", label: "Fruit or stem rot" }
];

const DISEASES = [
  { name: "Early blight", crops: "Tomato, potato", symptoms: ["spots", "yellow"], severity: "Moderate", organic: "Remove infected leaves, spray neem oil 3 ml/litre weekly, mulch to stop soil splash.", chemical: "Mancozeb 75% WP at 2 g/litre, repeat after 10 days." },
  { name: "Late blight", crops: "Tomato, potato", symptoms: ["spots", "rot", "wilting"], severity: "High", organic: "Destroy affected plants, improve airflow, copper octanoate spray.", chemical: "Metalaxyl + Mancozeb 2 g/litre every 7 days while humid." },
  { name: "Leaf rust", crops: "Wheat, coffee", symptoms: ["rust", "yellow"], severity: "Moderate", organic: "Sulphur dust, remove volunteer plants, balanced potash.", chemical: "Propiconazole 25% EC 1 ml/litre at first pustules." },
  { name: "Powdery mildew", crops: "Grapes, cucurbits", symptoms: ["powder", "curl"], severity: "Low", organic: "Milk spray (1:9 water), sulphur dust in early morning.", chemical: "Wettable sulphur 2 g/litre or hexaconazole 1 ml/litre." },
  { name: "Bacterial leaf spot", crops: "Chilli, tomato", symptoms: ["spots", "holes"], severity: "Moderate", organic: "Copper hydroxide spray, avoid overhead irrigation, rotate crops.", chemical: "Streptocycline 0.5 g + copper oxychloride 2 g/litre." },
  { name: "Yellow mosaic virus", crops: "Okra, beans", symptoms: ["yellow", "curl"], severity: "High", organic: "Control whitefly with yellow sticky traps and neem soap.", chemical: "Imidacloprid 0.3 ml/litre for the vector, remove infected plants." },
  { name: "Fall armyworm", crops: "Maize, sorghum", symptoms: ["holes", "rot"], severity: "High", organic: "Hand-pick larvae, apply Bacillus thuringiensis, sand in whorls.", chemical: "Emamectin benzoate 0.4 g/litre in the whorl at dusk." },
  { name: "Root rot", crops: "Pulses, cotton", symptoms: ["wilting", "yellow"], severity: "High", organic: "Trichoderma viride 5 g/kg seed, improve drainage.", chemical: "Carbendazim 1 g/litre drench around the collar." },
  { name: "Anthracnose", crops: "Mango, chilli", symptoms: ["spots", "rot"], severity: "Moderate", organic: "Prune and burn debris, Bordeaux mixture 1%.", chemical: "Carbendazim 1 g/litre at 15-day intervals." },
  { name: "Downy mildew", crops: "Grapes, millet", symptoms: ["yellow", "powder"], severity: "Moderate", organic: "Copper-based spray, keep canopy open.", chemical: "Metalaxyl 2 g/litre, alternate with mancozeb." },
  { name: "Citrus canker", crops: "Citrus", symptoms: ["spots", "holes"], severity: "Moderate", organic: "Copper oxychloride 3 g/litre, remove infected twigs.", chemical: "Streptomycin sulphate 0.5 g/litre, 3 sprays at 15 days." },
  { name: "Stem borer", crops: "Rice, sugarcane", symptoms: ["wilting", "holes"], severity: "High", organic: "Release Trichogramma cards, remove dead hearts.", chemical: "Cartap hydrochloride 2 g/litre at egg hatch." }
];

const EXPERTS = [
  { id: "e1", name: "Dr. Lakshmi Rao", role: "Plant pathologist", langs: "EN · ಕನ್ನಡ · हिन्दी", fee: 0, rating: 4.9, icon: "🧪" },
  { id: "e2", name: "Suresh Patil", role: "Agronomist · soil health", langs: "EN · हिन्दी · मराठी", fee: 0, rating: 4.8, icon: "🌱" },
  { id: "e3", name: "Meena Kumari", role: "Market advisor", langs: "EN · தமிழ் · తెలుగు", fee: 49, rating: 4.7, icon: "📊" },
  { id: "e4", name: "Arjun Nair", role: "Irrigation engineer", langs: "EN · മലയാളം", fee: 99, rating: 4.6, icon: "💧" },
  { id: "e5", name: "Fatima Sheikh", role: "Livestock & dairy", langs: "EN · हिन्दी · اردو", fee: 0, rating: 4.8, icon: "🐄" },
  { id: "e6", name: "Vikram Singh", role: "Farm finance", langs: "EN · हिन्दी · ਪੰਜਾਬੀ", fee: 49, rating: 4.5, icon: "💰" }
];

const SCHEMES = [
  { name: "Kisan Credit Card", amount: "Up to ₹3,00,000", rate: "4% effective", note: "Short-term crop loans with interest subvention.", icon: "💳" },
  { name: "PM-KISAN", amount: "₹6,000 / year", rate: "Direct benefit", note: "Three instalments to small and marginal farmers.", icon: "🏛️" },
  { name: "PMFBY crop insurance", amount: "Up to sum insured", rate: "2% premium", note: "Covers yield loss from natural calamities.", icon: "🛡️" },
  { name: "Soil Health Card", amount: "Free testing", rate: "—", note: "Nutrient status and fertiliser recommendations.", icon: "🧪" },
  { name: "Drip irrigation subsidy", amount: "Up to ₹55,000/ha", rate: "45–55% subsidy", note: "Micro-irrigation for water-stressed plots.", icon: "💧" },
  { name: "Kisan Drone scheme", amount: "Up to ₹10,00,000", rate: "40–50% subsidy", note: "Spraying drones for farmer groups and FPOs.", icon: "🚁" }
];

const CITIES = [
  { name: "Shivamogga", lat: 13.93, lon: 75.57 },
  { name: "Bengaluru", lat: 12.97, lon: 77.59 },
  { name: "Mysuru", lat: 12.30, lon: 76.64 },
  { name: "Hubballi", lat: 15.36, lon: 75.12 },
  { name: "Belagavi", lat: 15.85, lon: 74.50 },
  { name: "Davanagere", lat: 14.46, lon: 75.92 },
  { name: "Kalaburagi", lat: 17.33, lon: 76.83 },
  { name: "Mangaluru", lat: 12.87, lon: 74.84 }
];

const MANDI = [
  { crop: "Tomato", unit: "kg", prices: { Shivamogga: 24, Bengaluru: 31, Mysuru: 28, Hubballi: 22 } },
  { crop: "Onion", unit: "kg", prices: { Shivamogga: 19, Bengaluru: 26, Mysuru: 23, Hubballi: 21 } },
  { crop: "Potato", unit: "kg", prices: { Shivamogga: 17, Bengaluru: 22, Mysuru: 20, Hubballi: 18 } },
  { crop: "Ragi", unit: "kg", prices: { Shivamogga: 36, Bengaluru: 39, Mysuru: 37, Hubballi: 35 } },
  { crop: "Sona Masoori Rice", unit: "kg", prices: { Shivamogga: 52, Bengaluru: 58, Mysuru: 55, Hubballi: 50 } },
  { crop: "Coffee Arabica", unit: "kg", prices: { Shivamogga: 320, Bengaluru: 348, Mysuru: 335, Hubballi: 310 } },
  { crop: "Arecanut", unit: "kg", prices: { Shivamogga: 410, Bengaluru: 425, Mysuru: 415, Hubballi: 395 } },
  { crop: "Groundnut", unit: "kg", prices: { Shivamogga: 62, Bengaluru: 68, Mysuru: 64, Hubballi: 60 } }
];

const ANALYTICS = {
  revenue: [{ m: "Apr", v: 12400 }, { m: "May", v: 15600 }, { m: "Jun", v: 13800 }, { m: "Jul", v: 18900 }, { m: "Aug", v: 17400 }, { m: "Sep", v: 21200 }],
  yield: [{ p: "Plot A", v: 42 }, { p: "Plot B", v: 35 }, { p: "Plot C", v: 28 }, { p: "Plot D", v: 19 }],
  soil: [
    { plot: "Plot A", ph: "6.8", nitrogen: "Medium", phosphorus: "High", potassium: "Medium", action: "Add 20 kg urea/acre" },
    { plot: "Plot B", ph: "7.4", nitrogen: "Low", phosphorus: "Medium", potassium: "High", action: "Apply FYM 2 t/acre" },
    { plot: "Plot C", ph: "6.2", nitrogen: "High", phosphorus: "Low", potassium: "Low", action: "Add DAP 50 kg/acre" },
    { plot: "Plot D", ph: "7.9", nitrogen: "Low", phosphorus: "Low", potassium: "Medium", action: "Gypsum + green manure" }
  ]
};

const DEFAULT_STATE = {
  listings: [
    { id: "l1", crop: "Tomato (hybrid)", qty: 800, minPrice: 26, district: "Shivamogga", farmerId: "demo-farmer", farmerName: "Ramesh Gowda", photo: "", created: "2026-11-28T09:00:00Z" },
    { id: "l2", crop: "Ragi (organic)", qty: 1200, minPrice: 34, district: "Mysuru", farmerId: "demo-farmer2", farmerName: "Lakshmi Devi", photo: "", created: "2026-11-29T07:30:00Z" },
    { id: "l3", crop: "Sona Masoori paddy", qty: 2500, minPrice: 48, district: "Davanagere", farmerId: "demo-farmer3", farmerName: "Basavaraj", photo: "", created: "2026-11-27T12:00:00Z" },
    { id: "l4", crop: "Onion (red)", qty: 600, minPrice: 18, district: "Hubballi", farmerId: "demo-farmer4", farmerName: "Shantamma", photo: "", created: "2026-11-30T06:15:00Z" }
  ],
  bids: [
    { id: "b1", listingId: "l1", buyerId: "demo-bidder", buyerName: "GreenMart Retail", amount: 28, qty: 300, status: "pending", created: "2026-11-29T10:00:00Z" },
    { id: "b2", listingId: "l1", buyerId: "demo-bidder2", buyerName: "Fresh Bazaar", amount: 27, qty: 500, status: "pending", created: "2026-11-29T15:20:00Z" },
    { id: "b3", listingId: "l3", buyerId: "demo-farmer", buyerName: "Ramesh Gowda", amount: 50, qty: 200, status: "pending", created: "2026-11-30T04:40:00Z" }
  ],
  wallets: { "demo-buyer": 120000, "demo-bidder": 80000, "demo-bidder2": 60000 },
  points: { "demo-farmer": 250 },
  consultations: [],
  applications: [],
  equipment: [
    { id: "eq1", name: "Power weeder 5 HP", price: 32000, points: 500, photo: "", seller: "Karnataka Farm Tools" },
    { id: "eq2", name: "Battery knapsack sprayer", price: 2800, points: 250, photo: "", seller: "AgriMart" },
    { id: "eq3", name: "Drip kit — 1 acre", price: 18500, points: 400, photo: "", seller: "Jain Irrigation" }
  ],
  scans: [],
  weather: null,
  weatherPlace: "Shivamogga"
};

let state = loadState();

function loadState() {
  try {
    const raw = localStorage.getItem("agri.state.v1");
    if (raw) return Object.assign({}, DEFAULT_STATE, JSON.parse(raw));
  } catch (e) {}
  return JSON.parse(JSON.stringify(DEFAULT_STATE));
}

function saveState() {
  try { localStorage.setItem("agri.state.v1", JSON.stringify(state)); } catch (e) { showToast("Storage is full — remove a photo and try again."); }
}
