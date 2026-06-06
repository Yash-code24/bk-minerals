const LS_KEY = "bk_minerals_pro_state_v1";
const SESSION_KEY = "bk_minerals_pro_session_v1";
const FIREBASE_KEY = "bk_minerals_pro_firebase_config_v1";
const WHATSAPP_NUMBER = "+919730159575";

// 👇 Paste your Firebase web configuration here so all devices use it automatically.
const FIREBASE_CONFIG = {
  apiKey: "AIzaSyB9CWJNF6HraV92XWDLVnOLvPy53YnmRdo",
  authDomain: "bk-minerals-pro-15c0a.firebaseapp.com",
  projectId: "bk-minerals-pro-15c0a",
  storageBucket: "bk-minerals-pro-15c0a.firebasestorage.app",
  messagingSenderId: "1059213465761",
  appId: "1:1059213465761:web:10b6e7974096c8edf538e0"
};

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

const seed = {
  users: [
    { id: "u-master", name: "Master Owner", mobile: "9730159575", password: "admin123", role: "super-admin", active: true, address: {} },
    { id: "u-admin", name: "BK Admin", mobile: "8888888888", password: "admin123", role: "admin", active: true, address: {} },
    { id: "u-dist-karad", name: "Karad Aqua Distributor", mobile: "7777777777", password: "dist123", role: "distributor", active: true, assignedTaluka: "Karad", address: {} },
    { id: "u-dist-patan", name: "Patan Water Partner", mobile: "6666666666", password: "dist123", role: "taluka-distributor", active: true, assignedTaluka: "Patan", address: {} },
    { id: "u-customer", name: "Sample Customer", mobile: "5555555555", password: "user123", role: "customer", active: true, address: { district: "Satara", taluka: "Karad", village: "Shanivar Peth", line: "Market road" } }
  ],
  districts: [{ id: "d-satara", name: "Satara" }, { id: "d-pune", name: "Pune" }],
  talukas: [
    { id: "t-karad", district: "Satara", name: "Karad" },
    { id: "t-patan", district: "Satara", name: "Patan" },
    { id: "t-wai", district: "Satara", name: "Wai" },
    { id: "t-haveli", district: "Pune", name: "Haveli" }
  ],
  villages: [
    { id: "v-shanivar", district: "Satara", taluka: "Karad", name: "Shanivar Peth" },
    { id: "v-malkapur", district: "Satara", taluka: "Karad", name: "Malkapur" },
    { id: "v-koyna", district: "Satara", taluka: "Patan", name: "Koyna Nagar" },
    { id: "v-panchgani", district: "Satara", taluka: "Wai", name: "Panchgani" },
    { id: "v-katraj", district: "Pune", taluka: "Haveli", name: "Katraj" }
  ],
  products: [
    { id: "p-1l", name: "1L Mineral Water Bottle", category: "Bottle", price: 20, active: true, offer: "Popular", image: "" },
    { id: "p-20l", name: "20L Water Jar", category: "Jar", price: 80, active: true, offer: "Featured", image: "" },
    { id: "p-500ml", name: "500ml Pack of 24", category: "Bottle", price: 240, active: true, offer: "Latest", image: "" },
    { id: "p-label", name: "Custom Label Bottle", category: "Custom", price: 32, active: true, offer: "Special", image: "" }
  ],
  orders: [],
  complaints: [],
  notifications: [],
  carts: {},
  settings: { language: "en" }
};

let state = loadState();
let currentUser = null;
let currentView = "dashboard";
let firebaseStore = null;

const viewsByRole = {
  "customer": [
    ["dashboard", "Dashboard", "fa-house"],
    ["products", "Products", "fa-box-open"],
    ["cart", "Cart", "fa-cart-shopping"],
    ["orders", "Orders", "fa-truck"],
    ["profile", "Profile", "fa-user"],
    ["help", "Help", "fa-headset"],
    ["partner", "Distributor Partner", "fa-handshake"]
  ],
  "user": [],
  "distributor": [
    ["dashboard", "Dashboard", "fa-chart-line"],
    ["assignedOrders", "Orders", "fa-clipboard-list"],
    ["customers", "Customers", "fa-users"],
    ["reports", "Reports", "fa-chart-pie"],
    ["profile", "Profile", "fa-id-card"]
  ],
  "taluka-distributor": [],
  "admin": [
    ["dashboard", "Dashboard", "fa-chart-line"],
    ["area", "Areas", "fa-map-location-dot"],
    ["distributors", "Distributors", "fa-people-carry-box"],
    ["manageProducts", "Products", "fa-boxes-stacked"],
    ["manageOrders", "Orders", "fa-truck-fast"],
    ["users", "Users", "fa-users-gear"],
    ["complaints", "Complaints", "fa-message"],
    ["notifications", "Notifications", "fa-bell"]
  ],
  "super-admin": [
    ["dashboard", "Dashboard", "fa-chart-line"],
    ["admins", "Admins", "fa-user-shield"],
    ["area", "Areas", "fa-map-location-dot"],
    ["distributors", "Distributors", "fa-people-carry-box"],
    ["manageProducts", "Products", "fa-boxes-stacked"],
    ["manageOrders", "Orders", "fa-truck-fast"],
    ["users", "Users", "fa-users-gear"],
    ["complaints", "Complaints", "fa-message"],
    ["notifications", "Notifications", "fa-bell"],
    ["settings", "Settings", "fa-gear"]
  ]
};
viewsByRole.user = viewsByRole.customer;
viewsByRole["taluka-distributor"] = viewsByRole.distributor;

const i18n = {
  en: { Dashboard: "Dashboard", Products: "Products", Cart: "Cart", Orders: "Orders", Profile: "Profile", Help: "Help" },
  mr: { Dashboard: "डॅशबोर्ड", Products: "उत्पादने", Cart: "कार्ट", Orders: "ऑर्डर", Profile: "प्रोफाइल", Help: "मदत" }
};

const uiTranslations = {
  mr: {
    "Dashboard": "\u0921\u0945\u0936\u092c\u094b\u0930\u094d\u0921",
    "Products": "\u0909\u0924\u094d\u092a\u093e\u0926\u0928\u0947",
    "Cart": "\u0915\u093e\u0930\u094d\u091f",
    "Orders": "\u0911\u0930\u094d\u0921\u0930",
    "Profile": "\u092a\u094d\u0930\u094b\u092b\u093e\u0907\u0932",
    "Help": "\u092e\u0926\u0924",
    "Distributor Partner": "\u0935\u093f\u0924\u0930\u0915 \u092d\u093e\u0917\u0940\u0926\u093e\u0930",
    "Areas": "\u0915\u094d\u0937\u0947\u0924\u094d\u0930\u0947",
    "Distributors": "\u0935\u093f\u0924\u0930\u0915",
    "Customers": "\u0917\u094d\u0930\u093e\u0939\u0915",
    "Reports": "\u0905\u0939\u0935\u093e\u0932",
    "Users": "\u0935\u093e\u092a\u0930\u0915\u0930\u094d\u0924\u0947",
    "Complaints": "\u0924\u0915\u094d\u0930\u093e\u0930\u0940",
    "Notifications": "\u0938\u0942\u091a\u0928\u093e",
    "Settings": "\u0938\u0947\u091f\u093f\u0902\u0917\u094d\u091c",
    "Open Orders": "\u091a\u093e\u0932\u0942 \u0911\u0930\u094d\u0921\u0930",
    "Delivered": "\u0935\u093f\u0924\u0930\u093f\u0924",
    "Cart Items": "\u0915\u093e\u0930\u094d\u091f \u0935\u0938\u094d\u0924\u0942",
    "Featured and Popular Products": "\u0935\u0948\u0936\u093f\u0937\u094d\u091f\u094d\u092f\u092a\u0942\u0930\u094d\u0923 \u0906\u0923\u093f \u0932\u094b\u0915\u092a\u094d\u0930\u093f\u092f \u0909\u0924\u094d\u092a\u093e\u0926\u0928\u0947",
    "View All": "\u0938\u0930\u094d\u0935 \u092a\u0939\u093e",
    "Quick 20L Jar Order": "\u091d\u091f\u092a\u091f 20L \u091c\u093e\u0930 \u0911\u0930\u094d\u0921\u0930",
    "Expert Label Designer": "\u0924\u091c\u094d\u091e \u0932\u0947\u092c\u0932 \u0921\u093f\u091d\u093e\u092f\u0928\u0930",
    "Add": "\u091c\u094b\u0921\u093e",
    "Cart is empty.": "\u0915\u093e\u0930\u094d\u091f \u0930\u093f\u0915\u093e\u092e\u0947 \u0906\u0939\u0947.",
    "Delivery Address": "\u0935\u093f\u0924\u0930\u0923 \u092a\u0924\u094d\u0924\u093e",
    "District": "\u091c\u093f\u0932\u094d\u0939\u093e",
    "Taluka": "\u0924\u093e\u0932\u0941\u0915\u093e",
    "Village / Peth": "\u0917\u093e\u0935 / \u092a\u0947\u0920",
    "Address Line": "\u092a\u0924\u094d\u0924\u093e",
    "Final Amount": "\u0905\u0902\u0924\u093f\u092e \u0930\u0915\u094d\u0915\u092e",
    "Place Order": "\u0911\u0930\u094d\u0921\u0930 \u0926\u094d\u092f\u093e",
    "Order History and Tracking": "\u0911\u0930\u094d\u0921\u0930 \u0907\u0924\u093f\u0939\u093e\u0938 \u0906\u0923\u093f \u091f\u094d\u0930\u0945\u0915\u093f\u0902\u0917",
    "Personal Details": "\u0935\u0948\u092f\u0915\u094d\u0924\u093f\u0915 \u092e\u093e\u0939\u093f\u0924\u0940",
    "Full Name": "\u092a\u0942\u0930\u094d\u0923 \u0928\u093e\u0935",
    "Mobile": "\u092e\u094b\u092c\u093e\u0907\u0932",
    "Save Profile": "\u092a\u094d\u0930\u094b\u092b\u093e\u0907\u0932 \u0938\u0947\u0935\u094d\u0939 \u0915\u0930\u093e",
    "Submit Complaint": "\u0924\u0915\u094d\u0930\u093e\u0930 \u0928\u094b\u0902\u0926\u0935\u093e",
    "Subject": "\u0935\u093f\u0937\u092f",
    "Message": "\u0938\u0902\u0926\u0947\u0936",
    "Submit": "\u0938\u092c\u092e\u093f\u091f",
    "WhatsApp Support": "\u0935\u094d\u0939\u0949\u091f\u094d\u0938\u0905\u0945\u092a \u0938\u092a\u094b\u0930\u094d\u091f",
    "Complaint Status": "\u0924\u0915\u094d\u0930\u093e\u0930 \u0938\u094d\u0925\u093f\u0924\u0940",
    "Total Orders": "\u090f\u0915\u0942\u0923 \u0911\u0930\u094d\u0921\u0930",
    "Pending": "\u092a\u094d\u0930\u0932\u0902\u092c\u093f\u0924",
    "Revenue": "\u092e\u0939\u0938\u0942\u0932",
    "Assigned Taluka Orders": "\u0928\u0947\u092e\u0932\u0947\u0932\u094d\u092f\u093e \u0924\u093e\u0932\u0941\u0915\u094d\u092f\u093e\u091a\u094d\u092f\u093e \u0911\u0930\u094d\u0921\u0930",
    "Assigned Customers": "\u0928\u0947\u092e\u0932\u0947\u0932\u0947 \u0917\u094d\u0930\u093e\u0939\u0915",
    "Today": "\u0906\u091c",
    "Week": "\u0906\u0920\u0935\u0921\u093e",
    "Month": "\u092e\u0939\u093f\u0928\u093e",
    "Monthly Report": "\u092e\u093e\u0938\u093f\u0915 \u0905\u0939\u0935\u093e\u0932",
    "Taluka Wise Sales": "\u0924\u093e\u0932\u0941\u0915\u093e\u0928\u0941\u0938\u093e\u0930 \u0935\u093f\u0915\u094d\u0930\u0940",
    "Top Products": "\u091f\u0949\u092a \u0909\u0924\u094d\u092a\u093e\u0926\u0928\u0947",
    "Recent Orders": "\u0928\u0935\u0940\u0928\u0924\u092e \u0911\u0930\u094d\u0921\u0930",
    "Add Distributor": "\u0935\u093f\u0924\u0930\u0915 \u091c\u094b\u0921\u093e",
    "Add Product": "\u0909\u0924\u094d\u092a\u093e\u0926\u0928 \u091c\u094b\u0921\u093e",
    "Complaint Management": "\u0924\u0915\u094d\u0930\u093e\u0930 \u0935\u094d\u092f\u0935\u0938\u094d\u0925\u093e\u092a\u0928",
    "Reply": "\u0909\u0924\u094d\u0924\u0930",
    "Resolve": "\u0938\u094b\u0921\u0935\u093e",
    "Send Broadcast": "\u092c\u094d\u0930\u0949\u0921\u0915\u093e\u0938\u094d\u091f \u092a\u093e\u0920\u0935\u093e",
    "Notification Log": "\u0938\u0942\u091a\u0928\u093e \u0932\u0949\u0917",
    "Send": "\u092a\u093e\u0920\u0935\u093e",
    "Add Admin": "\u0905\u0945\u0921\u092e\u093f\u0928 \u091c\u094b\u0921\u093e",
    "Global Settings": "\u0917\u094d\u0932\u094b\u092c\u0932 \u0938\u0947\u091f\u093f\u0902\u0917\u094d\u091c",
    "Export Backup": "\u092c\u0945\u0915\u0905\u092a \u0928\u093f\u0930\u094d\u092f\u093e\u0924",
    "Reset Local Data": "\u0932\u094b\u0915\u0932 \u0921\u0947\u091f\u093e \u0930\u093f\u0938\u0947\u091f",
    "Become Distributor Partner": "\u0935\u093f\u0924\u0930\u0915 \u092d\u093e\u0917\u0940\u0926\u093e\u0930 \u0935\u094d\u0939\u093e",
    "Contact Super Admin": "\u0938\u0941\u092a\u0930 \u0905\u0945\u0921\u092e\u093f\u0928\u0936\u0940 \u0938\u0902\u092a\u0930\u094d\u0915 \u0915\u0930\u093e",
    "Customers who want to become distributor partners can contact the Super Admin directly on WhatsApp. Your name and mobile number will be added automatically.": "\u091c\u0947 \u0917\u094d\u0930\u093e\u0939\u0915 \u0935\u093f\u0924\u0930\u0915 \u092d\u093e\u0917\u0940\u0926\u093e\u0930 \u0935\u094d\u0939\u093e\u092f\u091a\u0947 \u0906\u0939\u0947\u0924 \u0924\u0947 \u0935\u094d\u0939\u0949\u091f\u094d\u0938\u0905\u0945\u092a\u0935\u0930 \u0925\u0947\u091f \u0938\u0941\u092a\u0930 \u0905\u0945\u0921\u092e\u093f\u0928\u0936\u0940 \u0938\u0902\u092a\u0930\u094d\u0915 \u0915\u0930\u0942 \u0936\u0915\u0924\u093e\u0924. \u0924\u0941\u092e\u091a\u0947 \u0928\u093e\u0935 \u0906\u0923\u093f \u092e\u094b\u092c\u093e\u0907\u0932 \u0928\u0902\u092c\u0930 \u0906\u092a\u094b\u0906\u092a \u091c\u094b\u0921\u0932\u0947 \u091c\u093e\u0924\u0940\u0932.",
    "Order": "\u0911\u0930\u094d\u0921\u0930",
    "Customer": "\u0917\u094d\u0930\u093e\u0939\u0915",
    "Address": "\u092a\u0924\u094d\u0924\u093e",
    "Items": "\u0935\u0938\u094d\u0924\u0942",
    "Total": "\u090f\u0915\u0942\u0923",
    "Status": "\u0938\u094d\u0925\u093f\u0924\u0940",
    "Distributor": "\u0935\u093f\u0924\u0930\u0915",
    "Actions": "\u0915\u0943\u0924\u0940",
    "Product": "\u0909\u0924\u094d\u092a\u093e\u0926\u0928",
    "Qty": "\u092a\u094d\u0930\u092e\u093e\u0923",
    "Subtotal": "\u0909\u092a\u090f\u0915\u0942\u0923",
    "Remove": "\u0915\u093e\u0922\u093e",
    "Invoice": "\u091a\u0932\u0928",
    "Reorder": "\u092a\u0941\u0928\u094d\u0939\u093e \u0911\u0930\u094d\u0921\u0930",
    "Name": "\u0928\u093e\u0935",
    "Role": "\u092d\u0942\u092e\u093f\u0915\u093e",
    "Parent": "\u092a\u0945\u0930\u0947\u0902\u091f",
    "Price": "\u0915\u093f\u0902\u092e\u0924",
    "Category": "\u0936\u094d\u0930\u0947\u0923\u0940",
    "Offer": "\u0911\u092b\u0930",
    "Active": "\u0938\u0915\u094d\u0930\u093f\u092f",
    "Blocked": "\u092c\u094d\u0932\u0949\u0915",
    "Call": "\u0915\u0949\u0932",
    "WhatsApp": "\u0935\u094d\u0939\u0949\u091f\u094d\u0938\u0905\u0945\u092a",
    "Block": "\u092c\u094d\u0932\u0949\u0915",
    "Unblock": "\u0905\u0928\u092c\u094d\u0932\u0949\u0915",
    "Reset": "\u0930\u093f\u0938\u0947\u091f",
    "Edit": "\u0938\u0902\u092a\u093e\u0926\u093f\u0924 \u0915\u0930\u093e",
    "Delete": "\u0921\u093f\u0932\u093f\u091f",
    "Save": "\u0938\u0947\u0935\u094d\u0939",
    "Pending": "\u092a\u094d\u0930\u0932\u0902\u092c\u093f\u0924",
    "Accepted": "\u0938\u094d\u0935\u0940\u0915\u0943\u0924",
    "Out for Delivery": "\u0935\u093f\u0924\u0930\u0923\u093e\u0938\u093e\u0920\u0940 \u0928\u093f\u0918\u093e\u0932\u0947",
    "Cancelled": "\u0930\u0926\u094d\u0926",
    "Open": "\u0909\u0918\u0921\u0947",
    "Replied": "\u0909\u0924\u094d\u0924\u0930 \u0926\u093f\u0932\u0947",
    "Resolved": "\u0938\u094b\u0921\u0935\u0932\u0947",
    "Search products": "\u0909\u0924\u094d\u092a\u093e\u0926\u0928\u0947 \u0936\u094b\u0927\u093e",
    "Delivery, payment, product quality": "\u0935\u093f\u0924\u0930\u0923, \u092a\u0947\u092e\u0947\u0902\u091f, \u0909\u0924\u094d\u092a\u093e\u0926\u0928 \u0917\u0941\u0923\u0935\u0924\u094d\u0924\u093e",
    "No orders found.": "\u0911\u0930\u094d\u0921\u0930 \u0938\u093e\u092a\u0921\u0932\u0947 \u0928\u093e\u0939\u0940\u0924.",
    "No users found.": "\u0935\u093e\u092a\u0930\u0915\u0930\u094d\u0924\u0947 \u0938\u093e\u092a\u0921\u0932\u0947 \u0928\u093e\u0939\u0940\u0924.",
    "No complaints found.": "\u0924\u0915\u094d\u0930\u093e\u0930\u0940 \u0938\u093e\u092a\u0921\u0932\u094d\u092f\u093e \u0928\u093e\u0939\u0940\u0924.",
    "No data available.": "\u0921\u0947\u091f\u093e \u0909\u092a\u0932\u092c\u094d\u0927 \u0928\u093e\u0939\u0940."
  }
};

window.addEventListener("DOMContentLoaded", async () => {
  setTimeout(() => {
    $("#splash").classList.add("hidden");
    $("#app").hidden = false;
  }, 550);
  bindAuth();
  bindGlobal();
  
  // App initialization flow: Connect to DB -> Fetch Data -> Restore Session with latest data
  await initFirebaseFromConfig(false);
  restoreSession();
});

function loadState() {
  const raw = localStorage.getItem(LS_KEY);
  if (!raw) return structuredClone(seed);
  const parsed = JSON.parse(raw);
  return { ...structuredClone(seed), ...parsed };
}

function saveState(sync = true) {
  localStorage.setItem(LS_KEY, JSON.stringify(state));
  if (sync && firebaseStore) syncToFirebase();
}

function restoreSession() {
  const userId = localStorage.getItem(SESSION_KEY);
  currentUser = state.users.find(u => u.id === userId && u.active);
  currentUser ? showApp() : showAuth();
}

function bindAuth() {
  $$("[data-auth-tab]").forEach(btn => btn.addEventListener("click", () => {
    $$("[data-auth-tab]").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    $("#loginForm").classList.toggle("hidden", btn.dataset.authTab !== "login");
    $("#registerForm").classList.toggle("hidden", btn.dataset.authTab !== "register");
  }));

  $("#loginForm").addEventListener("submit", e => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget));
    const user = state.users.find(u => u.mobile === cleanMobile(data.mobile) && u.password === data.password);
    if (!user) return toast("Invalid mobile number or password.");
    if (!user.active) return toast("This account is blocked or inactive.");
    currentUser = user;
    localStorage.setItem(SESSION_KEY, user.id);
    showApp();
  });

  $("#registerForm").addEventListener("submit", e => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget));
    const mobile = cleanMobile(data.mobile);
    if (!/^\d{10}$/.test(mobile)) return toast("Enter a valid 10 digit mobile number.");
    if (state.users.some(u => u.mobile === mobile)) return toast("Mobile number already registered.");
    const user = { id: uid("u"), name: data.name.trim(), mobile, password: data.password, role: "customer", active: true, address: {} };
    state.users.push(user);
    saveState();
    currentUser = user;
    localStorage.setItem(SESSION_KEY, user.id);
    toast("Account created successfully.");
    showApp();
  });
}

function bindGlobal() {
  $("#logoutBtn").addEventListener("click", () => {
    localStorage.removeItem(SESSION_KEY);
    currentUser = null;
    showAuth();
  });
  $("#languageSelect").addEventListener("change", e => {
    state.settings.language = e.target.value;
    saveState(false);
    renderNav();
    render();
  });
  $("#firebaseBtn").addEventListener("click", () => {
    if (!canManageDatabase()) return toast("Database control is available only for Admin and Super Admin.");
    openFirebaseModal();
  });
  
  const menuBtn = document.getElementById("menuToggle");
  const sideNav = document.querySelector(".side-nav");
  const overlay = document.getElementById("navOverlay");

  if(menuBtn && sideNav && overlay){
    menuBtn.addEventListener("click", () => {
      sideNav.classList.toggle("open");
      overlay.classList.toggle("hidden");
    });
    overlay.addEventListener("click", () => {
      sideNav.classList.remove("open");
      overlay.classList.add("hidden");
    });
  }
}

function showAuth() {
  $("#authScreen").classList.remove("hidden");
  $("#mainScreen").classList.add("hidden");
}

function showApp() {
  $("#authScreen").classList.add("hidden");
  $("#mainScreen").classList.remove("hidden");
  $("#languageSelect").value = state.settings.language || "en";
  $("#firebaseBtn").classList.toggle("hidden", !canManageDatabase());
  currentView = firstViewForRole();
  renderNav();
  render();
}

function firstViewForRole() {
  return (viewsByRole[currentUser.role] || viewsByRole.customer)[0][0];
}

function renderNav() {
  const nav = $("#navItems");
  nav.innerHTML = "";
  (viewsByRole[currentUser.role] || []).forEach(([id, label, icon]) => {
    const btn = document.createElement("button");
    btn.className = `nav-btn ${id === currentView ? "active" : ""}`;
    btn.type = "button";
    btn.innerHTML = `<i class="fa-solid ${icon}"></i><span>${t(label)}</span>`;
    btn.addEventListener("click", () => {
      currentView = id;
      renderNav();
      render();
      if(window.innerWidth <= 900){
        document.querySelector(".side-nav")?.classList.remove("open");
        document.getElementById("navOverlay")?.classList.add("hidden");
      }
    });
    nav.appendChild(btn);
  });
}

function render() {
  $("#roleLabel").textContent = `${currentUser.name} / ${roleName(currentUser.role)}`;
  const label = (viewsByRole[currentUser.role] || []).find(v => v[0] === currentView)?.[1] || "Dashboard";
  $("#pageTitle").textContent = t(label);
  const map = {
    dashboard: renderDashboard,
    products: renderProducts,
    cart: renderCart,
    orders: renderCustomerOrders,
    profile: renderProfile,
    help: renderHelp,
    partner: renderPartner,
    assignedOrders: renderAssignedOrders,
    customers: renderDistributorCustomers,
    reports: renderReports,
    area: renderArea,
    distributors: renderDistributors,
    manageProducts: renderManageProducts,
    manageOrders: renderManageOrders,
    users: renderUsers,
    complaints: renderComplaints,
    notifications: renderNotifications,
    admins: renderAdmins,
    settings: renderSettings
  };
  const renderer = map[currentView] || renderDashboard;
  $("#view").innerHTML = renderer();
  afterRender();
  applyTranslations($("#view"));
}

function afterRender() {
  $$("[data-action]").filter(el => !["qty", "status"].includes(el.dataset.action)).forEach(el => el.addEventListener("click", handleAction));
  $$('[data-action="qty"]').forEach(el => el.addEventListener("input", () => updateQty(el)));
  $$('[data-action="status"]').forEach(el => el.addEventListener("change", () => updateOrderStatus(el.dataset.id, el.value)));
  $$("[data-filter]").forEach(el => el.addEventListener("input", render));
  $$("form[data-form]").forEach(form => form.addEventListener("submit", handleForm));
  wireAddressFilters(document);
}

function renderDashboard() {
  if (isCustomer()) return customerDashboard();
  if (isDistributor()) return distributorDashboard();
  return adminDashboard();
}

function customerDashboard() {
  const products = state.products.filter(p => p.active);
  return `
    <div class="grid stats">
      ${stat("Open Orders", ordersForUser().filter(o => o.status !== "Delivered" && o.status !== "Cancelled").length, "fa-truck")}
      ${stat("Delivered", ordersForUser().filter(o => o.status === "Delivered").length, "fa-circle-check")}
      ${stat("Cart Items", cart().reduce((n, i) => n + i.qty, 0), "fa-cart-shopping")}
      ${stat("Complaints", state.complaints.filter(c => c.userId === currentUser.id).length, "fa-headset")}
    </div>
    <div class="toolbar">
      <button class="primary-btn" data-action="quickOrder" type="button"><i class="fa-solid fa-bolt"></i> Quick 20L Jar Order</button>
      <button class="ghost-btn" data-action="labelDesigner" type="button"><i class="fa-brands fa-whatsapp"></i> Expert Label Designer</button>
    </div>
    <div class="panel">
      <div class="panel-head"><h3>Featured and Popular Products</h3><button class="ghost-btn" data-action="gotoProducts" type="button">View All</button></div>
      <div class="panel-body products">${products.slice(0, 4).map(productCard).join("")}</div>
    </div>`;
}

function distributorDashboard() {
  const orders = assignedOrders();
  return `
    <div class="grid stats">
      ${stat("Total Orders", orders.length, "fa-clipboard-list")}
      ${stat("Pending", orders.filter(o => o.status === "Pending").length, "fa-clock")}
      ${stat("Delivered", orders.filter(o => o.status === "Delivered").length, "fa-circle-check")}
      ${stat("Revenue", money(sum(orders.filter(o => o.status !== "Cancelled").map(o => o.total))), "fa-indian-rupee-sign")}
    </div>
    <div class="panel">
      <div class="panel-head"><h3>New Orders For ${currentUser.assignedTaluka}</h3></div>
      ${ordersTable(orders.slice(0, 8), true)}
    </div>`;
}

function adminDashboard() {
  const activeOrders = state.orders.filter(o => o.status !== "Cancelled");
  return `
    <div class="grid stats">
      ${stat("Revenue", money(sum(activeOrders.map(o => o.total))), "fa-indian-rupee-sign")}
      ${stat("Orders", state.orders.length, "fa-truck")}
      ${stat("Users", state.users.filter(u => isCustomerRole(u.role)).length, "fa-users")}
      ${stat("Distributors", state.users.filter(u => isDistributorRole(u.role)).length, "fa-people-carry-box")}
    </div>
    <div class="grid two">
      <div class="panel"><div class="panel-head"><h3>Taluka Wise Sales</h3></div>${simpleList(talukaSales())}</div>
      <div class="panel"><div class="panel-head"><h3>Top Products</h3></div>${simpleList(productSales())}</div>
    </div>
    <div class="panel"><div class="panel-head"><h3>Recent Orders</h3></div>${ordersTable(state.orders.slice(-6).reverse(), false)}</div>`;
}

function renderProducts() {
  return `
    <div class="toolbar"><input id="productSearch" placeholder="Search products" oninput="window.__bkSearch=this.value"></div>
    <div class="products">${state.products.filter(p => p.active && matches(p.name + p.category, window.__bkSearch)).map(productCard).join("")}</div>`;
}

function productCard(p) {
  return `
    <article class="card product-card">
      <div class="product-img">${p.image ? `<img src="${esc(p.image)}" alt="${esc(p.name)}">` : `<i class="fa-solid fa-bottle-water"></i>`}</div>
      <h3>${esc(p.name)}</h3>
      <p class="muted">${esc(p.category)} ${p.offer ? "/ " + esc(p.offer) : ""}</p>
      <p class="price">${money(p.price)}</p>
      <div class="actions">
        ${isCustomer() ? `<button class="primary-btn" data-action="addCart" data-id="${p.id}" type="button"><i class="fa-solid fa-cart-plus"></i> Add</button>` : ""}
      </div>
    </article>`;
}

function renderCart() {
  const items = cart().map(i => ({ ...i, product: state.products.find(p => p.id === i.productId) })).filter(i => i.product);
  const total = sum(items.map(i => i.qty * i.product.price));
  return `
    <div class="grid two">
      <div class="panel"><div class="panel-head"><h3>Cart</h3></div>${items.length ? cartTable(items) : empty("Cart is empty.")}</div>
      <div class="panel">
        <div class="panel-head"><h3>Delivery Address</h3></div>
        <div class="panel-body">
          <form data-form="placeOrder" class="form-grid">
            ${addressFields(currentUser.address)}
            <label class="full">Address Line<textarea name="line" required>${esc(currentUser.address?.line || "")}</textarea></label>
            <div class="card full"><span class="muted">Final Amount</span><strong style="display:block;font-size:28px">${money(total)}</strong></div>
            <button class="primary-btn full" ${items.length ? "" : "disabled"} type="submit"><i class="fa-solid fa-paper-plane"></i> Place Order</button>
          </form>
        </div>
      </div>
    </div>`;
}

function cartTable(items) {
  return `<div class="table-wrap"><table><thead><tr><th>Product</th><th>Qty</th><th>Subtotal</th><th></th></tr></thead><tbody>
    ${items.map(i => `<tr><td>${esc(i.product.name)}</td><td><input data-action="qty" data-id="${i.product.id}" type="number" min="1" value="${i.qty}" style="width:86px"></td><td>${money(i.qty * i.product.price)}</td><td><button class="mini-btn danger" data-action="removeCart" data-id="${i.product.id}">Remove</button></td></tr>`).join("")}
  </tbody></table></div>`;
}

function renderCustomerOrders() {
  return `<div class="panel"><div class="panel-head"><h3>Order History and Tracking</h3></div>${ordersTable(ordersForUser().slice().reverse(), false)}</div>`;
}

function renderProfile() {
  return `
    <div class="panel"><div class="panel-head"><h3>Personal Details</h3></div><div class="panel-body">
      <form data-form="profile" class="form-grid">
        <label>Full Name<input name="name" value="${esc(currentUser.name)}" required></label>
        <label>Mobile<input name="mobile" value="${esc(currentUser.mobile)}" readonly></label>
        ${addressFields(currentUser.address)}
        <label class="full">Address Line<textarea name="line">${esc(currentUser.address?.line || "")}</textarea></label>
        <button class="primary-btn full" type="submit"><i class="fa-solid fa-floppy-disk"></i> Save Profile</button>
      </form>
    </div></div>`;
}

function renderHelp() {
  const mine = state.complaints.filter(c => c.userId === currentUser.id).reverse();
  return `
    <div class="grid two">
      <div class="panel"><div class="panel-head"><h3>Submit Complaint</h3></div><div class="panel-body">
        <form data-form="complaint" class="grid">
          <label>Subject<input name="subject" required placeholder="Delivery, payment, product quality"></label>
          <label>Message<textarea name="message" required></textarea></label>
          <button class="primary-btn" type="submit"><i class="fa-solid fa-paper-plane"></i> Submit</button>
          <button class="ghost-btn" data-action="supportWhatsApp" type="button"><i class="fa-brands fa-whatsapp"></i> WhatsApp Support</button>
        </form>
      </div></div>
      <div class="panel"><div class="panel-head"><h3>Complaint Status</h3></div>${complaintsTable(mine, false)}</div>
    </div>`;
}

function renderPartner() {
  return `
    <div class="panel">
      <div class="panel-head"><h3>Become Distributor Partner</h3></div>
      <div class="panel-body grid">
        <p class="muted">Customers who want to become distributor partners can contact the Super Admin directly on WhatsApp. Your name and mobile number will be added automatically.</p>
        <button class="primary-btn" data-action="partnerWhatsApp" type="button"><i class="fa-brands fa-whatsapp"></i> Contact Super Admin</button>
      </div>
    </div>`;
}

function renderAssignedOrders() {
  return `<div class="panel"><div class="panel-head"><h3>Assigned Taluka Orders</h3><span class="badge">${esc(currentUser.assignedTaluka || "Unassigned")}</span></div>${ordersTable(assignedOrders().slice().reverse(), true)}</div>`;
}

function renderDistributorCustomers() {
  const ids = new Set(assignedOrders().map(o => o.userId));
  const customers = state.users.filter(u => ids.has(u.id));
  return `<div class="panel"><div class="panel-head"><h3>Assigned Customers</h3></div>${usersTable(customers, false)}</div>`;
}

function renderReports() {
  const orders = assignedOrders();
  return `
    <div class="grid stats">
      ${stat("Today", orders.filter(o => sameDay(o.createdAt, new Date())).length, "fa-calendar-day")}
      ${stat("Week", orders.filter(o => daysAgo(o.createdAt) <= 7).length, "fa-calendar-week")}
      ${stat("Month", orders.filter(o => daysAgo(o.createdAt) <= 31).length, "fa-calendar")}
      ${stat("Revenue", money(sum(orders.map(o => o.total))), "fa-indian-rupee-sign")}
    </div>
    <div class="panel"><div class="panel-head"><h3>Monthly Report</h3></div>${ordersTable(orders, false)}</div>`;
}

function renderArea() {
  return `
    <div class="toolbar">
      <button class="primary-btn" data-action="areaModal" data-kind="district" type="button"><i class="fa-solid fa-plus"></i> District</button>
      <button class="primary-btn" data-action="areaModal" data-kind="taluka" type="button"><i class="fa-solid fa-plus"></i> Taluka</button>
      <button class="primary-btn" data-action="areaModal" data-kind="village" type="button"><i class="fa-solid fa-plus"></i> Village</button>
    </div>
    <div class="grid three">
      <div class="panel"><div class="panel-head"><h3>Districts</h3></div>${areaList("districts")}</div>
      <div class="panel"><div class="panel-head"><h3>Talukas</h3></div>${areaList("talukas")}</div>
      <div class="panel"><div class="panel-head"><h3>Villages</h3></div>${areaList("villages")}</div>
    </div>`;
}

function areaList(key) {
  const rows = state[key].map(x => `<tr><td>${esc(x.name)}</td><td>${esc([x.district, x.taluka].filter(Boolean).join(" / "))}</td><td><button class="mini-btn danger" data-action="deleteArea" data-key="${key}" data-id="${x.id}">Delete</button></td></tr>`).join("");
  return `<div class="table-wrap"><table><thead><tr><th>Name</th><th>Parent</th><th></th></tr></thead><tbody>${rows}</tbody></table></div>`;
}

function renderDistributors() {
  return `
    <div class="toolbar"><button class="primary-btn" data-action="userModal" data-role="distributor" type="button"><i class="fa-solid fa-plus"></i> Add Distributor</button></div>
    <div class="panel">${usersTable(state.users.filter(u => isDistributorRole(u.role)), true)}</div>`;
}

function renderManageProducts() {
  return `
    <div class="toolbar"><button class="primary-btn" data-action="productModal" type="button"><i class="fa-solid fa-plus"></i> Add Product</button></div>
    <div class="panel">${productsTable()}</div>`;
}

function renderManageOrders() {
  return `<div class="panel"><div class="panel-head"><h3>All Orders</h3></div>${ordersTable(state.orders.slice().reverse(), true, true)}</div>`;
}

function renderUsers() {
  return `<div class="panel"><div class="panel-head"><h3>Customers and Users</h3></div>${usersTable(state.users.filter(u => isCustomerRole(u.role)), true)}</div>`;
}

function renderComplaints() {
  return `<div class="panel"><div class="panel-head"><h3>Complaint Management</h3></div>${complaintsTable(state.complaints.slice().reverse(), true)}</div>`;
}

function renderNotifications() {
  return `
    <div class="grid two">
      <div class="panel"><div class="panel-head"><h3>Send Broadcast</h3></div><div class="panel-body">
        <form data-form="notification" class="grid">
          <label>Title<input name="title" required></label>
          <label>Message<textarea name="message" required></textarea></label>
          <button class="primary-btn" type="submit"><i class="fa-solid fa-bell"></i> Send</button>
        </form>
      </div></div>
      <div class="panel"><div class="panel-head"><h3>Notification Log</h3></div>${simpleList(state.notifications.slice().reverse().map(n => ({ label: n.title, value: n.message })))}</div>
    </div>`;
}

function renderAdmins() {
  return `
    <div class="toolbar"><button class="primary-btn" data-action="userModal" data-role="admin" type="button"><i class="fa-solid fa-user-plus"></i> Add Admin</button></div>
    <div class="panel">${usersTable(state.users.filter(u => ["admin", "super-admin"].includes(u.role)), true)}</div>`;
}

function renderSettings() {
  return `
    <div class="grid two">
      <div class="panel"><div class="panel-head"><h3>Global Settings</h3></div><div class="panel-body grid">
        <button class="ghost-btn" data-action="exportData" type="button"><i class="fa-solid fa-download"></i> Export Backup</button>
        <button class="ghost-btn" data-action="resetSeed" type="button"><i class="fa-solid fa-rotate"></i> Reset Local Data</button>
      </div></div>
      <div class="panel"><div class="panel-head"><h3>Firebase Synchronization</h3></div><div class="panel-body"><p class="muted">Firebase is properly integrated! Add your FIREBASE_CONFIG in app.js and data will be automatically synced and retrieved across all your devices.</p></div></div>
    </div>`;
}

function ordersTable(orders, allowStatus, allowReassign = false) {
  if (!orders.length) return empty("No orders found.");
  return `<div class="table-wrap"><table><thead><tr><th>Order</th><th>Customer</th><th>Address</th><th>Items</th><th>Total</th><th>Status</th><th>Distributor</th><th>Actions</th></tr></thead><tbody>
    ${orders.map(o => {
      const user = state.users.find(u => u.id === o.userId) || {};
      const dist = state.users.find(u => u.id === o.distributorId) || {};
      return `<tr>
        <td><strong>${o.id}</strong><br><span class="muted">${fmt(o.createdAt)}</span></td>
        <td>${esc(user.name || o.customerName)}<br><span class="muted">${esc(user.mobile || "")}</span></td>
        <td>${esc(o.address.district)} / ${esc(o.address.taluka)} / ${esc(o.address.village)}<br><span class="muted">${esc(o.address.line || "")}</span></td>
        <td>${o.items.map(i => `${esc(i.name)} x ${i.qty}`).join("<br>")}</td>
        <td>${money(o.total)}</td>
        <td><span class="badge ${o.status.replaceAll(" ", ".")}">${esc(o.status)}</span></td>
        <td>${esc(dist.name || "Unassigned")}</td>
        <td><div class="actions">
          ${allowStatus ? statusButtons(o) : ""}
          ${allowReassign ? `<button class="mini-btn" data-action="reassign" data-id="${o.id}">Reassign</button>` : ""}
          <button class="mini-btn" data-action="invoice" data-id="${o.id}">Invoice</button>
          ${isCustomer() ? `<button class="mini-btn" data-action="reorder" data-id="${o.id}">Reorder</button>` : ""}
        </div></td>
      </tr>`;
    }).join("")}
  </tbody></table></div>`;
}

function statusButtons(o) {
  const next = ["Pending", "Accepted", "Out for Delivery", "Delivered", "Cancelled"].filter(s => s !== o.status);
  return `<select data-action="status" data-id="${o.id}">${[`<option value="${esc(o.status)}">${esc(o.status)}</option>`, ...next.map(s => `<option value="${esc(s)}">${esc(s)}</option>`)].join("")}</select>`;
}

function usersTable(users, manage) {
  if (!users.length) return empty("No users found.");
  return `<div class="table-wrap"><table><thead><tr><th>Name</th><th>Mobile</th><th>Role</th><th>Taluka</th><th>Status</th><th>Actions</th></tr></thead><tbody>
    ${users.map(u => `<tr><td>${esc(u.name)}</td><td>${esc(u.mobile)}</td><td>${roleName(u.role)}</td><td>${esc(u.assignedTaluka || "-")}</td><td><span class="badge">${u.active ? "Active" : "Blocked"}</span></td><td><div class="actions">
      ${u.mobile ? `<button class="mini-btn" data-action="call" data-mobile="${u.mobile}">Call</button><button class="mini-btn" data-action="wa" data-mobile="${u.mobile}" data-name="${esc(u.name)}">WhatsApp</button>` : ""}
      ${manage && u.id !== currentUser.id ? `<button class="mini-btn" data-action="toggleUser" data-id="${u.id}">${u.active ? "Block" : "Unblock"}</button><button class="mini-btn" data-action="resetPass" data-id="${u.id}">Reset</button>` : ""}
    </div></td></tr>`).join("")}
  </tbody></table></div>`;
}

function productsTable() {
  return `<div class="table-wrap"><table><thead><tr><th>Product</th><th>Category</th><th>Price</th><th>Offer</th><th>Status</th><th>Actions</th></tr></thead><tbody>
    ${state.products.map(p => `<tr><td>${esc(p.name)}</td><td>${esc(p.category)}</td><td>${money(p.price)}</td><td>${esc(p.offer || "-")}</td><td>${p.active ? "Active" : "Inactive"}</td><td><button class="mini-btn" data-action="productModal" data-id="${p.id}">Edit</button><button class="mini-btn danger" data-action="deleteProduct" data-id="${p.id}">Delete</button></td></tr>`).join("")}
  </tbody></table></div>`;
}

function complaintsTable(items, manage) {
  if (!items.length) return empty("No complaints found.");
  return `<div class="table-wrap"><table><thead><tr><th>Subject</th><th>User</th><th>Status</th><th>Reply</th><th>Actions</th></tr></thead><tbody>
    ${items.map(c => {
      const user = state.users.find(u => u.id === c.userId) || {};
      return `<tr><td><strong>${esc(c.subject)}</strong><br><span class="muted">${esc(c.message)}</span></td><td>${esc(user.name || "-")}</td><td><span class="badge">${esc(c.status)}</span></td><td>${esc(c.reply || "-")}</td><td>${manage ? `<button class="mini-btn" data-action="replyComplaint" data-id="${c.id}">Reply</button><button class="mini-btn" data-action="resolveComplaint" data-id="${c.id}">Resolve</button>` : ""}</td></tr>`;
    }).join("")}
  </tbody></table></div>`;
}

function handleAction(e) {
  const el = e.currentTarget;
  const action = el.dataset.action;
  if (action === "addCart") return addCart(el.dataset.id);
  if (action === "removeCart") return removeCart(el.dataset.id);
  if (action === "qty") return updateQty(el);
  if (action === "quickOrder") return quickOrder();
  if (action === "gotoProducts") { currentView = "products"; renderNav(); return render(); }
  if (action === "labelDesigner") return labelDesigner();
  if (action === "supportWhatsApp") return supportWhatsApp();
  if (action === "partnerWhatsApp") return partnerWhatsApp();
  if (action === "invoice") return openInvoice(el.dataset.id);
  if (action === "reorder") return reorder(el.dataset.id);
  if (action === "status") return updateOrderStatus(el.dataset.id, el.value);
  if (action === "reassign") return reassignOrder(el.dataset.id);
  if (action === "call") return location.href = `tel:${el.dataset.mobile}`;
  if (action === "wa") return openWhatsApp(el.dataset.mobile, `Hello ${el.dataset.name}, this is BK Minerals.`);
  if (action === "toggleUser") return toggleUser(el.dataset.id);
  if (action === "resetPass") return resetPass(el.dataset.id);
  if (action === "replyComplaint") return replyComplaint(el.dataset.id);
  if (action === "resolveComplaint") return resolveComplaint(el.dataset.id);
  if (action === "areaModal") return openAreaModal(el.dataset.kind);
  if (action === "deleteArea") return deleteArea(el.dataset.key, el.dataset.id);
  if (action === "userModal") return openUserModal(el.dataset.role);
  if (action === "productModal") return openProductModal(el.dataset.id);
  if (action === "deleteProduct") return deleteProduct(el.dataset.id);
  if (action === "exportData") return exportData();
  if (action === "resetSeed") return resetSeed();
}

function handleForm(e) {
  e.preventDefault();
  const form = e.currentTarget;
  const data = Object.fromEntries(new FormData(form));
  const type = form.dataset.form;
  if (type === "placeOrder") return placeOrder(data);
  if (type === "profile") return saveProfile(data);
  if (type === "complaint") return submitComplaint(data);
  if (type === "notification") return sendNotification(data);
  if (type === "complaintReply") return saveComplaintReply(data, form.dataset.id);
  if (type === "area") return saveArea(data, form.dataset.kind);
  if (type === "user") return saveUser(data, form.dataset.role);
  if (type === "product") return saveProduct(data, form.dataset.id);
  if (type === "firebase") return saveFirebaseConfig(data.config);
}

function addCart(productId) {
  const c = cart();
  const item = c.find(i => i.productId === productId);
  item ? item.qty++ : c.push({ productId, qty: 1 });
  state.carts[currentUser.id] = c;
  saveState();
  toast("Added to cart.");
}

function removeCart(productId) {
  state.carts[currentUser.id] = cart().filter(i => i.productId !== productId);
  saveState();
  render();
}

function updateQty(input) {
  const item = cart().find(i => i.productId === input.dataset.id);
  if (item) item.qty = Math.max(1, Number(input.value || 1));
  saveState();
  render();
}

function quickOrder() {
  addCart("p-20l");
  currentView = "cart";
  renderNav();
  render();
}

function placeOrder(data) {
  const items = cart().map(i => {
    const p = state.products.find(product => product.id === i.productId);
    return p ? { productId: p.id, name: p.name, price: p.price, qty: i.qty } : null;
  }).filter(Boolean);
  if (!items.length) return toast("Cart is empty.");
  const address = pickAddress(data);
  const distributor = findDistributor(address.taluka);
  if (!distributor) return toast(`No active distributor assigned to ${address.taluka}. Add one from Admin Panel.`);
  const order = {
    id: uid("ORD"),
    userId: currentUser.id,
    customerName: currentUser.name,
    address,
    items,
    subtotal: sum(items.map(i => i.qty * i.price)),
    total: sum(items.map(i => i.qty * i.price)),
    distributorId: distributor.id,
    status: "Pending",
    createdAt: new Date().toISOString(),
    history: [{ status: "Pending", at: new Date().toISOString() }]
  };
  state.orders.push(order);
  state.carts[currentUser.id] = [];
  currentUser.address = address;
  pushNotification("New Order", `${order.id} assigned to ${distributor.name}`);
  saveState();
  toast(`Order routed to ${distributor.name}.`);
  openInvoice(order.id);
}

function updateOrderStatus(orderId, status) {
  const order = state.orders.find(o => o.id === orderId);
  if (!order) return;
  if (isDistributor() && order.distributorId !== currentUser.id) return toast("Unauthorized order access blocked.");
  order.status = status;
  order.history.push({ status, at: new Date().toISOString() });
  pushNotification("Order Update", `${order.id} is ${status}`);
  saveState();
  render();
}

function reassignOrder(orderId) {
  const order = state.orders.find(o => o.id === orderId);
  const options = state.users.filter(u => isDistributorRole(u.role) && u.active).map(u => `<option value="${u.id}" ${u.id === order.distributorId ? "selected" : ""}>${esc(u.name)} / ${esc(u.assignedTaluka || "-")}</option>`).join("");
  modal("Reassign Distributor", `<form data-form="reassignInline" class="grid"><label>Distributor<select id="reassignSelect">${options}</select></label><button class="primary-btn" id="saveReassign" type="button">Save</button></form>`);
  $("#saveReassign").addEventListener("click", () => {
    order.distributorId = $("#reassignSelect").value;
    order.history.push({ status: "Reassigned", at: new Date().toISOString() });
    saveState();
    closeModal();
    render();
  });
}

function saveProfile(data) {
  currentUser.name = data.name.trim();
  currentUser.address = pickAddress(data);
  saveState();
  toast("Profile updated.");
  render();
}

function submitComplaint(data) {
  state.complaints.push({ id: uid("CMP"), userId: currentUser.id, subject: data.subject, message: data.message, status: "Open", reply: "", createdAt: new Date().toISOString() });
  pushNotification("Complaint Submitted", data.subject);
  saveState();
  toast("Complaint submitted.");
  render();
}

function sendNotification(data) {
  pushNotification(data.title, data.message);
  saveState();
  toast("Broadcast saved and queued.");
  render();
}

function pushNotification(title, message) {
  state.notifications.push({ id: uid("N"), title, message, createdAt: new Date().toISOString() });
}

function labelDesigner() {
  openWhatsApp(WHATSAPP_NUMBER, `Hello BK Minerals,\n\nI want customized bottle label design.\n\nName: ${currentUser.name}\nMobile: ${currentUser.mobile}`);
}

function supportWhatsApp() {
  openWhatsApp(WHATSAPP_NUMBER, `Hello BK Minerals,\n\nI need support.\n\nName: ${currentUser.name}\nMobile: ${currentUser.mobile}`);
}

function partnerWhatsApp() {
  openWhatsApp(WHATSAPP_NUMBER, `Hello Super Admin,\n\nI want to become a BK Minerals distributor partner.\n\nName: ${currentUser.name}\nMobile: ${currentUser.mobile}\nCurrent Address: ${currentUser.address?.line || ""}, ${currentUser.address?.village || ""}, ${currentUser.address?.taluka || ""}, ${currentUser.address?.district || ""}\n\nPlease contact me for distributor partner registration.`);
}

function openWhatsApp(number, message) {
  window.open(`https://wa.me/${number}?text=${encodeURIComponent(message)}`, "_blank", "noopener");
}

function openInvoice(orderId) {
  const order = state.orders.find(o => o.id === orderId);
  if (!order) return;
  const user = state.users.find(u => u.id === order.userId) || {};
  const dist = state.users.find(u => u.id === order.distributorId) || {};
  const invoice = `
    <div class="invoice" id="invoiceDoc">
      <h1>BK Minerals Pro</h1>
      <p><strong>Invoice:</strong> ${order.id}<br><strong>Date:</strong> ${fmt(order.createdAt)}</p>
      <hr>
      <p><strong>Customer:</strong> ${esc(user.name || order.customerName)}<br><strong>Mobile:</strong> ${esc(user.mobile || "")}<br><strong>Address:</strong> ${esc(order.address.line || "")}, ${esc(order.address.village)}, ${esc(order.address.taluka)}, ${esc(order.address.district)}</p>
      <p><strong>Distributor:</strong> ${esc(dist.name || "Unassigned")}</p>
      <table><thead><tr><th>Product</th><th>Qty</th><th>Rate</th><th>Total</th></tr></thead><tbody>
      ${order.items.map(i => `<tr><td>${esc(i.name)}</td><td>${i.qty}</td><td>${money(i.price)}</td><td>${money(i.price * i.qty)}</td></tr>`).join("")}
      </tbody></table>
      <h2>Total: ${money(order.total)}</h2>
    </div>`;
  modal("Invoice", `${invoice}<div class="panel-body actions"><button class="primary-btn" id="printInvoice" type="button"><i class="fa-solid fa-file-pdf"></i> Download PDF</button></div>`);
  $("#printInvoice").addEventListener("click", () => {
    const w = window.open("", "_blank");
    w.document.write(`<!doctype html><title>${order.id}</title><style>body{font-family:Arial,sans-serif;padding:24px}table{width:100%;border-collapse:collapse}th,td{border:1px solid #ccc;padding:8px;text-align:left}@media print{button{display:none}}</style>${invoice}<script>window.onload=()=>window.print()<\/script>`);
    w.document.close();
  });
}

function reorder(orderId) {
  const order = state.orders.find(o => o.id === orderId);
  state.carts[currentUser.id] = order.items.map(i => ({ productId: i.productId, qty: i.qty }));
  saveState();
  currentView = "cart";
  renderNav();
  render();
}

function toggleUser(userId) {
  const user = state.users.find(u => u.id === userId);
  if (user) user.active = !user.active;
  saveState();
  render();
}

function resetPass(userId) {
  const user = state.users.find(u => u.id === userId);
  if (user) user.password = "123456";
  saveState();
  toast("Password reset to 123456.");
}

function replyComplaint(id) {
  const c = state.complaints.find(x => x.id === id);
  if (!c) return;
  modal("Reply", `
    <form data-form="complaintReply" data-id="${c.id}" class="grid">
      <label>Subject<input value="${esc(c.subject)}" readonly></label>
      <label>Message<textarea readonly>${esc(c.message)}</textarea></label>
      <label>Reply<textarea name="reply" required>${esc(c.reply || "")}</textarea></label>
      <button class="primary-btn" type="submit"><i class="fa-solid fa-paper-plane"></i> Send</button>
    </form>`);
}

function saveComplaintReply(data, id) {
  const c = state.complaints.find(x => x.id === id);
  if (!c) return;
  c.reply = data.reply;
  c.status = "Replied";
  pushNotification("Complaint Update", c.subject);
  saveState();
  closeModal();
  render();
}

function resolveComplaint(id) {
  const c = state.complaints.find(x => x.id === id);
  c.status = "Resolved";
  pushNotification("Complaint Resolved", c.subject);
  saveState();
  render();
}

function openAreaModal(kind) {
  const parent = kind === "district" ? "" : kind === "taluka" ? `<label>District<select name="district">${opts(state.districts.map(d => d.name))}</select></label>` : `<label>District<select name="district" data-address="district">${opts(state.districts.map(d => d.name))}</select></label><label>Taluka<select name="taluka" data-address="taluka"></select></label>`;
  modal(`Add ${kind}`, `<form data-form="area" data-kind="${kind}" class="grid">${parent}<label>Name<input name="name" required></label><button class="primary-btn" type="submit">Save</button></form>`);
  wireAddressFilters($("#modalRoot"));
}

function saveArea(data, kind) {
  const key = kind === "district" ? "districts" : `${kind}s`;
  state[key].push({ id: uid(kind[0]), name: data.name.trim(), district: data.district || undefined, taluka: data.taluka || undefined });
  saveState();
  closeModal();
  render();
}

function deleteArea(key, id) {
  state[key] = state[key].filter(x => x.id !== id);
  saveState();
  render();
}

function openUserModal(role) {
  const taluka = isDistributorRole(role) ? `<label>Assigned Taluka<select name="assignedTaluka" required>${opts(state.talukas.map(t => t.name))}</select></label>` : "";
  modal(`Add ${roleName(role)}`, `<form data-form="user" data-role="${role}" class="form-grid"><label>Name<input name="name" required></label><label>Mobile<input name="mobile" required></label><label>Password<input name="password" value="123456" required></label>${taluka}<button class="primary-btn full" type="submit">Save</button></form>`);
}

function saveUser(data, role) {
  const mobile = cleanMobile(data.mobile);
  if (state.users.some(u => u.mobile === mobile)) return toast("Mobile number already exists.");
  state.users.push({ id: uid("u"), name: data.name, mobile, password: data.password, role, active: true, assignedTaluka: data.assignedTaluka || "", address: {} });
  saveState();
  closeModal();
  render();
}

function openProductModal(id) {
  const p = state.products.find(x => x.id === id) || { name: "", category: "", price: "", offer: "", image: "", active: true };
  modal(id ? "Edit Product" : "Add Product", `<form data-form="product" data-id="${id || ""}" class="form-grid">
    <label>Name<input name="name" value="${esc(p.name)}" required></label>
    <label>Category<input name="category" value="${esc(p.category)}" required></label>
    <label>Price<input name="price" type="number" value="${esc(p.price)}" required></label>
    <label>Offer<input name="offer" value="${esc(p.offer || "")}"></label>
    <label class="full">Image URL<input name="image" value="${esc(p.image || "")}"></label>
    <label><select name="active"><option value="true" ${p.active ? "selected" : ""}>Active</option><option value="false" ${!p.active ? "selected" : ""}>Inactive</option></select></label>
    <button class="primary-btn full" type="submit">Save</button>
  </form>`);
}

function saveProduct(data, id) {
  const product = id ? state.products.find(p => p.id === id) : { id: uid("p") };
  Object.assign(product, { name: data.name, category: data.category, price: Number(data.price), offer: data.offer, image: data.image, active: data.active === "true" });
  if (!id) state.products.push(product);
  saveState();
  closeModal();
  render();
}

function deleteProduct(id) {
  state.products = state.products.filter(p => p.id !== id);
  saveState();
  render();
}

function openFirebaseModal() {
  const cfg = localStorage.getItem(FIREBASE_KEY) || "";
  modal("Firebase Settings", `<form data-form="firebase" class="grid">
    <p class="muted">For all devices to connect automatically, put your Firebase configuration directly in the <strong>app.js</strong> file (FIREBASE_CONFIG variable). Alternatively, test configuration locally below.</p>
    <label>Firebase Config JSON<textarea name="config" placeholder='{"apiKey":"...","authDomain":"...","projectId":"..."}'>${esc(cfg)}</textarea></label>
    <button class="primary-btn" type="submit"><i class="fa-solid fa-plug"></i> Save and Connect</button>
  </form>`);
}

async function saveFirebaseConfig(config) {
  if (config.trim()) {
    localStorage.setItem(FIREBASE_KEY, config.trim());
  } else {
    localStorage.removeItem(FIREBASE_KEY);
  }
  closeModal();
  await initFirebaseFromConfig(true);
  if (currentUser) {
    render();
  } else {
    restoreSession();
  }
}

// Fixed Firebase Logic: Connects AND Reads existing data
async function initFirebaseFromConfig(showToast) {
  let config;
  const raw = localStorage.getItem(FIREBASE_KEY);
  
  if (FIREBASE_CONFIG && FIREBASE_CONFIG.apiKey) {
    config = FIREBASE_CONFIG;
  } else if (raw) {
    config = JSON.parse(raw);
  }

  if (!config) {
    $("#syncBadge").textContent = "Local mode";
    return;
  }
  
  try {
    const { initializeApp } = await import("https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js");
    const { getFirestore, doc, setDoc, getDocs, collection } = await import("https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js");
    const app = initializeApp(config);
    firebaseStore = { db: getFirestore(app), doc, setDoc, getDocs, collection };
    $("#syncBadge").textContent = "Firestore sync";
    
    // FETCH DATA on startup to sync multiple devices
    await fetchFromFirebase();
    
    if (showToast) toast("Firebase connected.");
  } catch (err) {
    firebaseStore = null;
    $("#syncBadge").textContent = "Local mode";
    if (showToast) toast(`Firebase connection failed: ${err.message}`);
  }
}

async function fetchFromFirebase() {
  if (!firebaseStore) return;
  const { db, getDocs, collection } = firebaseStore;
  const collections = ["users", "districts", "talukas", "villages", "products", "orders", "complaints", "notifications"];
  let dataFound = false;
  
  for (const col of collections) {
    try {
      const snap = await getDocs(collection(db, col));
      if (!snap.empty) {
        dataFound = true;
        state[col] = snap.docs.map(doc => doc.data());
      }
    } catch(e) {
      console.warn("Error reading collection:", col, e);
    }
  }
  
  if (dataFound) {
    // Save downloaded database to local device fast loading
    localStorage.setItem(LS_KEY, JSON.stringify(state));
    // Re-bind logged in user with fresh data
    if (currentUser) {
      currentUser = state.users.find(u => u.id === currentUser.id && u.active) || null;
      if (!currentUser) {
        localStorage.removeItem(SESSION_KEY);
        showAuth();
      }
    }
  } else {
    // Entire database is empty, push the default local app state
    await syncToFirebase();
  }
}

// Optimized to execute writes simultaneously
async function syncToFirebase() {
  if (!firebaseStore) return;
  const { db, doc, setDoc } = firebaseStore;
  const collections = ["users", "districts", "talukas", "villages", "products", "orders", "complaints", "notifications"];
  const promises = [];
  
  for (const col of collections) {
    for (const item of state[col]) {
      if (item && item.id) {
        promises.push(setDoc(doc(db, col, item.id), stripUndefined(item)).catch(e => console.warn(e)));
      }
    }
  }
  await Promise.all(promises);
}

function exportData() {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `bk-minerals-backup-${Date.now()}.json`;
  a.click();
}

function resetSeed() {
  if (!confirm("Reset local data to initial seeded state?")) return;
  state = structuredClone(seed);
  saveState(false);
  localStorage.removeItem(SESSION_KEY);
  currentUser = null;
  showAuth();
}

function addressFields(address = {}) {
  return `
    <label>District<select name="district" data-address="district" required>${opts(state.districts.map(d => d.name), address.district)}</select></label>
    <label>Taluka<select name="taluka" data-address="taluka" data-selected="${esc(address.taluka || "")}" required></select></label>
    <label>Village / Peth<select name="village" data-address="village" data-selected="${esc(address.village || "")}" required></select></label>`;
}

function wireAddressFilters(root) {
  const district = root.querySelector('[data-address="district"]');
  const taluka = root.querySelector('[data-address="taluka"]');
  const village = root.querySelector('[data-address="village"]');
  if (!district || !taluka) return;
  const fillTalukas = () => {
    const selected = taluka.dataset.selected;
    taluka.innerHTML = opts(state.talukas.filter(t => t.district === district.value).map(t => t.name), selected);
    taluka.dataset.selected = "";
    fillVillages();
  };
  const fillVillages = () => {
    if (!village) return;
    const selected = village.dataset.selected;
    village.innerHTML = opts(state.villages.filter(v => v.district === district.value && v.taluka === taluka.value).map(v => v.name), selected);
    village.dataset.selected = "";
  };
  district.addEventListener("change", fillTalukas);
  taluka.addEventListener("change", fillVillages);
  fillTalukas();
}

function modal(title, body) {
  $("#modalRoot").innerHTML = `<div class="modal"><div class="panel-head"><h3>${esc(title)}</h3><button class="icon-btn" id="closeModal" type="button"><i class="fa-solid fa-xmark"></i></button></div><div class="panel-body">${body}</div></div>`;
  $("#modalRoot").classList.remove("hidden");
  $("#closeModal").addEventListener("click", closeModal);
  $$("form[data-form]", $("#modalRoot")).forEach(form => form.addEventListener("submit", handleForm));
  applyTranslations($("#modalRoot"));
}

function closeModal() {
  $("#modalRoot").classList.add("hidden");
  $("#modalRoot").innerHTML = "";
}

function stat(label, value, icon) {
  return `<div class="card stat"><div><span>${esc(label)}</span><strong>${value}</strong></div><i class="fa-solid ${icon}"></i></div>`;
}

function simpleList(items) {
  if (!items.length) return empty("No data available.");
  return `<div class="panel-body grid">${items.map(i => `<div class="stat"><div><span>${esc(i.label)}</span><strong>${esc(String(i.value))}</strong></div></div>`).join("")}</div>`;
}

function talukaSales() {
  return state.talukas.map(t => ({ label: t.name, value: money(sum(state.orders.filter(o => o.address?.taluka === t.name).map(o => o.total))) }));
}

function productSales() {
  const totals = {};
  state.orders.flatMap(o => o.items).forEach(i => totals[i.name] = (totals[i.name] || 0) + i.qty);
  return Object.entries(totals).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([label, value]) => ({ label, value }));
}

function empty(text) { return `<div class="empty">${esc(text)}</div>`; }
function opts(values, selected = "") { return values.map(v => `<option value="${esc(v)}" ${v === selected ? "selected" : ""}>${esc(v)}</option>`).join(""); }
function cart() { return state.carts[currentUser.id] || []; }
function ordersForUser() { return state.orders.filter(o => o.userId === currentUser.id); }
function assignedOrders() { return state.orders.filter(o => o.distributorId === currentUser.id && o.address?.taluka === currentUser.assignedTaluka); }
function findDistributor(taluka) { return state.users.find(u => isDistributorRole(u.role) && u.active && u.assignedTaluka === taluka); }
function pickAddress(data) { return { district: data.district, taluka: data.taluka, village: data.village, line: data.line || "" }; }
function isCustomer() { return isCustomerRole(currentUser.role); }
function isDistributor() { return isDistributorRole(currentUser.role); }
function isCustomerRole(role) { return ["customer", "user"].includes(role); }
function isDistributorRole(role) { return ["distributor", "taluka-distributor"].includes(role); }
function canManageDatabase() { return currentUser && ["admin", "super-admin"].includes(currentUser.role); }
function roleName(role) { return role.split("-").map(s => s[0].toUpperCase() + s.slice(1)).join(" "); }
function money(n) { return `Rs ${Number(n || 0).toLocaleString("en-IN")}`; }
function sum(nums) { return nums.reduce((a, b) => a + Number(b || 0), 0); }
function uid(prefix) { return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`; }
function cleanMobile(m) { return String(m || "").replace(/\D/g, ""); }
function fmt(date) { return new Date(date).toLocaleString("en-IN"); }
function daysAgo(date) { return (Date.now() - new Date(date).getTime()) / 86400000; }
function sameDay(a, b) { const d = new Date(a); return d.toDateString() === b.toDateString(); }
function matches(text, q = "") { return String(text).toLowerCase().includes(String(q || "").toLowerCase()); }
function t(label) { return uiTranslations[state.settings.language]?.[label] || i18n[state.settings.language]?.[label] || label; }
function applyTranslations(root = document) {
  const dictionary = uiTranslations[state.settings.language] || {};
  if (!Object.keys(dictionary).length) return;
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      if (!node.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
      if (["SCRIPT", "STYLE"].includes(node.parentElement?.tagName)) return NodeFilter.FILTER_REJECT;
      return NodeFilter.FILTER_ACCEPT;
    }
  });
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  nodes.forEach(node => {
    const raw = node.nodeValue;
    const trimmed = raw.trim();
    const translated = dictionary[trimmed];
    if (!translated) return;
    node.nodeValue = raw.replace(trimmed, translated);
  });
  $$("input[placeholder], textarea[placeholder]", root).forEach(field => {
    const translated = dictionary[field.placeholder];
    if (translated) field.placeholder = translated;
  });
}
function esc(value) {
  return String(value ?? "").replace(/[&<>"']/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" }[ch]));
}
function stripUndefined(value) {
  if (Array.isArray(value)) return value.map(stripUndefined);
  if (!value || typeof value !== "object") return value;
  return Object.fromEntries(
    Object.entries(value)
      .filter(([, item]) => item !== undefined)
      .map(([key, item]) => [key, stripUndefined(item)])
  );
}
function toast(message) {
  const el = document.createElement("div");
  el.className = "toast";
  el.textContent = message;
  $("#toastRoot").appendChild(el);
  setTimeout(() => el.remove(), 3200);
}