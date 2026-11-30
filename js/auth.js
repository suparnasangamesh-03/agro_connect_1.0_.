/* auth.js — demo accounts, session and role-based navigation */

const DEMO_ACCOUNTS = [
  { id: "demo-farmer", name: "Ramesh Gowda", phone: "9000000001", password: "1234", role: "farmer", district: "Shivamogga" },
  { id: "demo-buyer", name: "Priya Traders", phone: "9000000002", password: "1234", role: "buyer", district: "Bengaluru" },
  { id: "demo-admin", name: "Platform Admin", phone: "9000000003", password: "1234", role: "admin", district: "Bengaluru" }
];

const ROLE_META = {
  farmer: { label: "Farmer", avatar: "🧑‍🌾" },
  buyer: { label: "Buyer", avatar: "🛒" },
  admin: { label: "Admin", avatar: "🛠️" }
};

let session = null;
let authMode = "signin";
let pickedRole = "farmer";

function getUsers() {
  try {
    const raw = localStorage.getItem("agri.users.v1");
    if (raw) return JSON.parse(raw);
  } catch (e) {}
  return JSON.parse(JSON.stringify(DEMO_ACCOUNTS));
}

function saveUsers(users) {
  try { localStorage.setItem("agri.users.v1", JSON.stringify(users)); } catch (e) {}
}

function startSession(user) {
  session = { id: user.id, name: user.name, role: user.role, district: user.district || "Shivamogga" };
  try { localStorage.setItem("agri.session.v1", JSON.stringify(session)); } catch (e) {}
  enterApp();
}

function enterApp() {
  document.getElementById("authScreen").classList.add("hidden");
  document.getElementById("appShell").classList.remove("hidden");
  const meta = ROLE_META[session.role] || ROLE_META.farmer;
  document.getElementById("userName").textContent = session.name;
  document.getElementById("userRole").textContent = meta.label;
  document.getElementById("userAvatar").textContent = meta.avatar;
  applyRole();
  if (typeof initApp === "function") initApp();
  switchView("dashboard");
  renderAll();
  loadWeather(state.weatherPlace);
  showToast("Signed in as " + session.name);
}

function applyRole() {
  document.querySelectorAll("[data-roles]").forEach(el => {
    const roles = el.dataset.roles.split(",");
    el.classList.toggle("hidden", !roles.includes(session.role));
  });
}

function logout() {
  session = null;
  try { localStorage.removeItem("agri.session.v1"); } catch (e) {}
  document.getElementById("appShell").classList.add("hidden");
  document.getElementById("authScreen").classList.remove("hidden");
  const form = document.getElementById("authForm");
  if (form) form.reset();
  pickedRole = "farmer";
  document.querySelectorAll("#rolePick .chip").forEach((b, i) => b.classList.toggle("active", i === 0));
  showToast("Signed out");
}

function setAuthMode(mode) {
  authMode = mode;
  document.querySelectorAll("[data-auth-tab]").forEach(b => b.classList.toggle("active", b.dataset.authTab === mode));
  const signup = mode === "signup";
  document.getElementById("authTitle").textContent = signup ? "Create account" : "Sign in";
  document.getElementById("authSub").textContent = signup ? "Create a farmer or buyer account in seconds." : "Sign in to your AgriConnect account.";
  document.getElementById("authSubmit").textContent = signup ? "Create account" : "Sign in";
  document.getElementById("nameField").hidden = !signup;
  document.getElementById("authPassword").autocomplete = signup ? "new-password" : "current-password";
  document.getElementById("authErr").textContent = "";
}

function submitAuth(ev) {
  if (ev) ev.preventDefault();
  const phone = document.getElementById("authPhone").value.trim();
  const password = document.getElementById("authPassword").value;
  const err = document.getElementById("authErr");
  err.textContent = "";
  const users = getUsers();

  if (authMode === "signup") {
    const name = document.getElementById("authName").value.trim();
    if (!name) return (err.textContent = "Please enter your name.");
    if (password.length < 4) return (err.textContent = "Password must be at least 4 characters.");
    if (!(users.some(u => u.phone === phone) === false)) return (err.textContent = "That phone or email is already registered.");
    const user = { id: "u" + Date.now(), name, phone, password, role: pickedRole, district: "Shivamogga" };
    users.push(user);
    saveUsers(users);
    return startSession(user);
  }

  const user = users.find(u => (u.phone === phone || String(u.name).toLowerCase() === phone.toLowerCase()) && u.password === password);
  if (!user) {
    err.textContent = "No account matches those details. Try a demo account below.";
    return;
  }
  startSession(user);
}

function initAuth() {
  fillLanguageSelect(document.getElementById("authLang"));
  setAuthMode("signin");

  document.querySelectorAll("[data-auth-tab]").forEach(btn => {
    btn.addEventListener("click", () => setAuthMode(btn.dataset.authTab));
  });

  document.getElementById("authForm").addEventListener("submit", submitAuth);

  document.querySelectorAll("#rolePick .chip").forEach(btn => {
    btn.addEventListener("click", () => {
      pickedRole = btn.dataset.role;
      document.querySelectorAll("#rolePick .chip").forEach(b => b.classList.toggle("active", b === btn));
    });
  });

  document.querySelectorAll("[data-demo]").forEach(btn => {
    btn.addEventListener("click", () => {
      const role = btn.dataset.demo;
      const user = getUsers().find(u => u.role === role) || DEMO_ACCOUNTS.find(u => u.role === role);
      setAuthMode("signin");
      document.getElementById("authPhone").value = user.phone;
      document.getElementById("authPassword").value = user.password;
      startSession(user);
    });
  });

  const authLang = document.getElementById("authLang");
  if (authLang) authLang.addEventListener("change", e => setLang(e.target.value));

  document.getElementById("logoutBtn").addEventListener("click", logout);
  document.getElementById("userPill").addEventListener("click", () => {
    document.getElementById("userMenu").classList.toggle("hidden");
  });

  document.addEventListener("click", ev => {
    const menu = document.getElementById("userMenu");
    const pill = document.getElementById("userPill");
    if (!menu || menu.classList.contains("hidden")) return;
    if (!menu.contains(ev.target) && !pill.contains(ev.target)) menu.classList.add("hidden");
  });

  try {
    const saved = JSON.parse(localStorage.getItem("agri.session.v1") || "null");
    if (saved && saved.id) {
      const user = getUsers().find(u => u.id === saved.id);
      if (user) return startSession(user);
    }
  } catch (e) {}
  setAuthMode("signin");
}

document.addEventListener("DOMContentLoaded", initAuth);
