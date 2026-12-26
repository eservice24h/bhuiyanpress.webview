/* ==========================================================================
   ভূইয়া অফসেট প্রিন্টিং প্রেস (Bhuiyan Offset Printing Press)
   ডেটা স্টোরেজ: ১৪ প্রিন্টিং আইটেম + আলাদা সোশ্যাল মিডিয়া ডিজাইন সার্ভিস
   File: assets/js/storage.js
   ========================================================================== */

export const STORAGE_KEYS = {
  SERVICES: "bhuiyan_press_services_v3",
  ORDERS: "bhuiyan_press_orders_v1",
  USERS: "bhuiyan_press_users_v1",
  PRINT_LOGS: "bhuiyan_press_print_logs_v1",
  PRESS_INFO: "bhuiyan_press_info_v1"
};

export const DEFAULT_PRESS_INFO = {
  name: "ভূইয়া অফসেট প্রিন্টিং প্রেস",
  phone: "+880 1725 324 370",
  email: "bhuiyanpress1@gmail.com",
  address: "South Side Of BIDC more, Vagger Para, Palash-1610, Narsingdi."
};

function makeGallery(prefix, count = 20) {
  return Array.from({ length: count }, (_, i) => ({
    url: `assets/images/${prefix}-${i + 1}.jpg`,
    caption: `ডিজাইন #${i + 1}`
  }));
}

export const DEFAULT_SERVICES = [
  { id: "srv-poster", name: "পোস্টার", section: "print", description: "প্রচারণা ও বিজ্ঞাপনের জন্য স্পষ্ট কালার পোস্টার প্রিন্ট।", visible: true, gallery: makeGallery("poster", 20), variants: [{ id: "v-poster-1", quality: "আর্ট পেপার সিঙ্গেল সাইড", qty: 100, unit: "পিস", price: 2200, note: "স্ট্যান্ডার্ড" }] },
  { id: "srv-card", name: "ভিজিটিং কার্ড", section: "print", description: "ম্যাট, গ্লসি ও স্পট ইউভি ফিনিশিংয়ের নানা ডিজাইন।", visible: true, gallery: makeGallery("card", 20), variants: [{ id: "v-card-1", quality: "আর্ট কার্ড ম্যাট", qty: 1000, unit: "পিস", price: 1200, note: "ডাবল সাইড" }] },
  { id: "srv-wedding", name: "বিয়ের কার্ড", section: "print", description: "ফয়েল, এমবস ও আধুনিক ডিজাইনের বিয়ের কার্ড।", visible: true, gallery: makeGallery("wedding", 20), variants: [{ id: "v-wed-1", quality: "গোল্ড ফয়েল কালেকশন", qty: 100, unit: "পিস", price: 3200, note: "খামসহ" }] },
  { id: "srv-leaflet", name: "লিফলেট", section: "print", description: "অফসেট বা আর্ট পেপারে ঝকঝকে লিফলেট প্রিন্টিং।", visible: true, gallery: makeGallery("leaflet", 20), variants: [{ id: "v-leaf-1", quality: "অফসেট পেপার", qty: 1000, unit: "পিস", price: 1600, note: "দ্রুত ডেলিভারি" }] },
  { id: "srv-diary", name: "স্কুল ডায়েরি", section: "print", description: "শিক্ষাপ্রতিষ্ঠানের সিলেবাস ও কাস্টম কভারসহ ডায়েরি।", visible: true, gallery: makeGallery("diary", 20), variants: [{ id: "v-diary-1", quality: "হার্ড কভার বাইন্ডিং", qty: 200, unit: "পিস", price: 14000, note: "লোগোসহ" }] },
  { id: "srv-invitation", name: "দাওয়াত কার্ড", section: "print", description: "পারিবারিক ও প্রাতিষ্ঠানিক অনুষ্ঠানের দাওয়াত কার্ড।", visible: true, gallery: makeGallery("invitation", 20), variants: [{ id: "v-inv-1", quality: "আর্ট কার্ড", qty: 100, unit: "পিস", price: 1800, note: "এনভেলপসহ" }] },
  { id: "srv-raffle", name: "র‍্যাফেল ড্র-কুপন", section: "print", description: "সিরিয়াল নম্বর ও পারফোরেশনসহ কুপন বই।", visible: true, gallery: makeGallery("raffle", 20), variants: [{ id: "v-raf-1", quality: "নাম্বারিং ও পারফোরেশন", qty: 1000, unit: "পিস", price: 2400, note: "বই আকারে" }] },
  { id: "srv-ticket", name: "টিকেট", section: "print", description: "ইভেন্ট, মেলা ও পরিবহনের জন্য নাম্বারযুক্ত টিকেট।", visible: true, gallery: makeGallery("ticket", 20), variants: [{ id: "v-tkt-1", quality: "স্ট্যান্ডার্ড টিকেট", qty: 1000, unit: "পিস", price: 1900, note: "সিরিয়ালসহ" }] },
  { id: "srv-booklet", name: "প্রোগ্রাম বুকলেট", section: "print", description: "সেমিনার, অনুষ্ঠান ও বার্ষিক প্রোগ্রামের বুকলেট।", visible: true, gallery: makeGallery("booklet", 20), variants: [{ id: "v-bk-1", quality: "সেন্টার পিন বাইন্ডিং", qty: 100, unit: "পিস", price: 6500, note: "কালার কভার" }] },
  { id: "srv-frame", name: "কাস্টমাইজড ফটো ফ্রেম", section: "print", description: "উপহার ও স্মৃতি সংরক্ষণের জন্য কাস্টম ফটো ফ্রেম।", visible: true, gallery: makeGallery("frame", 20), variants: [{ id: "v-fr-1", quality: "A4 ফ্রেম", qty: 1, unit: "পিস", price: 650, note: "গ্লাসসহ" }] },
  { id: "srv-magazine", name: "ম্যাগাজিন", section: "print", description: "উচ্চমানের আর্ট পেপারে ম্যাগাজিন ও স্মরণিকা প্রিন্ট।", visible: true, gallery: makeGallery("magazine", 20), variants: [{ id: "v-mag-1", quality: "পারফেক্ট বাইন্ডিং", qty: 200, unit: "পিস", price: 24000, note: "গ্লসি কভার" }] },
  { id: "srv-signboard", name: "সাইনবোর্ড / ব্যানার", section: "print", description: "দোকান ও প্রতিষ্ঠানের আউটডোর সাইনবোর্ড ও ব্যানার।", visible: true, gallery: makeGallery("banner", 20), variants: [{ id: "v-bn-1", quality: "ফ্লেক্স ব্যানার", qty: 1, unit: "স্কয়ার ফিট", price: 45, note: "আইলেটসহ" }] },
  {
    id: "srv-seal", name: "সিল", section: "print", description: "সেল্ফ-ইংক, ফ্ল্যাশ, পকেট, কাঠ/রাবার, ডেট ও PAID/RECEIVED স্ট্যাম্প।", visible: true, gallery: makeGallery("seal", 20),
    variants: [
      { id: "v-sl-1", quality: "সেল্ফ-ইংক সিল", qty: 1, unit: "পিস", price: 450, note: "কাস্টম টেক্সট" },
      { id: "v-sl-2", quality: "ফ্ল্যাশ / প্রি-ইংক সিল", qty: 1, unit: "পিস", price: 650, note: "দীর্ঘস্থায়ী কালি" },
      { id: "v-sl-3", quality: "পকেট সিল", qty: 1, unit: "পিস", price: 500, note: "সহজে বহনযোগ্য" },
      { id: "v-sl-4", quality: "কাঠ বা রাবারের সিল", qty: 1, unit: "পিস", price: 250, note: "হ্যান্ডমেড" },
      { id: "v-sl-5", quality: "ডেট স্ট্যাম্প", qty: 1, unit: "পিস", price: 550, note: "তারিখ পরিবর্তনযোগ্য" },
      { id: "v-sl-6", quality: '"PAID" / "RECEIVED" স্ট্যাম্প', qty: 1, unit: "পিস", price: 350, note: "লাল কালি" }
    ]
  },
  { id: "srv-sticker", name: "স্টিকার / লেবেল", section: "print", description: "প্রোডাক্ট ব্র্যান্ডিং ও সিলিংয়ের জন্য ডাই-কাট স্টিকার।", visible: true, gallery: makeGallery("sticker", 20), variants: [{ id: "v-stk-1", quality: "পিভিসি ওয়াটারপ্রুফ স্টিকার", qty: 500, unit: "পিস", price: 2200, note: "ডাই-কাট" }] },
  {
    id: "srv-social", name: "সোশ্যাল মিডিয়া ডিজাইন সার্ভিস", section: "social", description: "রাজনৈতিক পোস্টার, কভার, ব্যানার ও ক্যাম্পেইন ডিজাইন প্যাকেজ।", visible: true, gallery: makeGallery("social", 20),
    variants: [
      { id: "v-soc-1", quality: "সিঙ্গেল পোস্ট ডিজাইন", qty: 1, unit: "পিস", price: 500, note: "HD রেজোলিউশন" },
      { id: "v-soc-2", quality: "ক্যাম্পেইন প্যাক", qty: 10, unit: "পিস", price: 3500, note: "রিসাইজসহ" }
    ]
  }
];

export const DEFAULT_ORDERS = [
  {
    invoice: "INV-1001", date: "2026-12-10", customerName: "করিম ট্রেডার্স", phone: "01711000001",
    email: "karim@example.com", address: "Palash Bazar, Narsingdi", serviceName: "পোস্টার",
    variantName: "আর্ট পেপার সিঙ্গেল সাইড", quantity: 100, unitLabel: "পিস", totalAmount: 2200,
    status: "Delivered", createdBy: "admin",
    payments: [
      { id: "pay-1", date: "2026-12-10", amount: 1200, note: "অগ্রিম", by: "admin" },
      { id: "pay-2", date: "2026-12-15", amount: 1000, note: "পরিশোধ", by: "admin" }
    ]
  }
];

export function normalizePhone(phone = "") { return String(phone).replace(/\D/g, ""); }
function readJson(key, fallback) { try { const r = localStorage.getItem(key); return r ? JSON.parse(r) : fallback; } catch { return fallback; } }
function writeJson(key, value) { localStorage.setItem(key, JSON.stringify(value)); }

export function ensureSeedData() {
  if (!localStorage.getItem(STORAGE_KEYS.PRESS_INFO)) writeJson(STORAGE_KEYS.PRESS_INFO, DEFAULT_PRESS_INFO);
  if (!localStorage.getItem(STORAGE_KEYS.SERVICES)) writeJson(STORAGE_KEYS.SERVICES, DEFAULT_SERVICES);
  if (!localStorage.getItem(STORAGE_KEYS.ORDERS)) writeJson(STORAGE_KEYS.ORDERS, DEFAULT_ORDERS);
  if (!localStorage.getItem(STORAGE_KEYS.PRINT_LOGS)) writeJson(STORAGE_KEYS.PRINT_LOGS, []);
}

export function getPressInfo() { ensureSeedData(); return readJson(STORAGE_KEYS.PRESS_INFO, DEFAULT_PRESS_INFO); }
export function savePressInfo(info) { writeJson(STORAGE_KEYS.PRESS_INFO, { ...DEFAULT_PRESS_INFO, ...info }); }

export function getServices() { ensureSeedData(); return readJson(STORAGE_KEYS.SERVICES, DEFAULT_SERVICES); }
export function saveServices(services) { writeJson(STORAGE_KEYS.SERVICES, services); }

export function upsertService(service) {
  const list = getServices();
  const idx = list.findIndex((s) => s.id === service.id);
  if (idx >= 0) list[idx] = { ...list[idx], ...service };
  else list.push({ id: service.id || "srv-" + Date.now(), section: service.section === "social" ? "social" : "print", visible: true, gallery: [], variants: [], ...service });
  saveServices(list);
  return list;
}

export function toggleServiceVisibility(id) { const list = getServices().map((s) => (s.id === id ? { ...s, visible: !s.visible } : s)); saveServices(list); return list; }
export function deleteService(id) { const list = getServices().filter((s) => s.id !== id); saveServices(list); return list; }

export function getOrders() { ensureSeedData(); return readJson(STORAGE_KEYS.ORDERS, DEFAULT_ORDERS); }
export function saveOrders(orders) { writeJson(STORAGE_KEYS.ORDERS, orders); }
export function getOrderByInvoice(invoiceNo) { const t = String(invoiceNo || "").trim().toUpperCase(); return getOrders().find((o) => String(o.invoice).toUpperCase() === t) || null; }

export function calcPaidAmount(order) { return (Array.isArray(order?.payments) ? order.payments : []).reduce((s, p) => s + (Number(p.amount) || 0), 0); }
export function calcDueAmount(order) { return Math.max(0, (Number(order?.totalAmount) || 0) - calcPaidAmount(order)); }

export function generateNextInvoiceNumber() {
  let maxNum = 1000;
  for (const o of getOrders()) {
    const m = String(o.invoice || "").match(/(\d+)$/);
    if (m) maxNum = Math.max(maxNum, parseInt(m[1], 10));
  }
  return `INV-${maxNum + 1}`;
}

export function createOrder(orderInput) {
  const orders = getOrders();
  const invoice = (orderInput.invoice || generateNextInvoiceNumber()).trim().toUpperCase();
  const advance = Number(orderInput.advanceAmount) || 0;
  const payments = advance > 0 ? [{ id: "pay-" + Date.now(), date: orderInput.date || new Date().toISOString().slice(0, 10), amount: advance, note: "অগ্রিম জমা", by: orderInput.createdBy || "admin" }] : [];
  const newOrder = {
    invoice, date: orderInput.date || new Date().toISOString().slice(0, 10),
    customerName: String(orderInput.customerName || "").trim(), phone: String(orderInput.phone || "").trim(),
    email: String(orderInput.email || "").trim(), address: String(orderInput.address || "").trim(),
    serviceName: String(orderInput.serviceName || "").trim(), variantName: String(orderInput.variantName || "").trim(),
    quantity: Number(orderInput.quantity) || 1, unitLabel: String(orderInput.unitLabel || "পিস").trim(),
    totalAmount: Number(orderInput.totalAmount) || 0, status: orderInput.status || "Pending",
    createdBy: orderInput.createdBy || "admin", payments
  };
  orders.unshift(newOrder);
  saveOrders(orders);
  return newOrder;
}

export function addOrderPayment(invoiceNo, payment) {
  const orders = getOrders();
  const idx = orders.findIndex((o) => o.invoice === invoiceNo);
  if (idx === -1) return null;
  const amount = Number(payment.amount) || 0;
  if (amount <= 0) return orders[idx];
  orders[idx].payments = Array.isArray(orders[idx].payments) ? orders[idx].payments : [];
  orders[idx].payments.push({ id: "pay-" + Date.now(), date: payment.date || new Date().toISOString().slice(0, 10), amount, note: String(payment.note || "ধাপে ধাপে পরিশোধ").trim(), by: payment.by || "admin" });
  saveOrders(orders);
  return orders[idx];
}

export function updateOrderStatus(invoiceNo, status) {
  const orders = getOrders();
  const idx = orders.findIndex((o) => o.invoice === invoiceNo);
  if (idx === -1) return null;
  orders[idx].status = status;
  saveOrders(orders);
  return orders[idx];
}

export function deleteOrder(invoiceNo) { saveOrders(getOrders().filter((o) => o.invoice !== invoiceNo)); }

export function lookupCustomerByPhone(phone) {
  const norm = normalizePhone(phone);
  if (norm.length < 6) return { found: false, profile: null, previousDue: 0, unpaidOrders: [] };
  const matches = getOrders().filter((o) => normalizePhone(o.phone) === norm);
  if (!matches.length) return { found: false, profile: null, previousDue: 0, unpaidOrders: [] };
  const latest = matches[0];
  const unpaidOrders = [];
  let previousDue = 0;
  for (const o of matches) {
    const due = calcDueAmount(o);
    if (due > 0) { previousDue += due; unpaidOrders.push({ invoice: o.invoice, date: o.date, due }); }
  }
  return { found: true, profile: { customerName: latest.customerName, phone: latest.phone, email: latest.email || "", address: latest.address || "" }, previousDue, unpaidOrders };
}

export function getCustomersSummary() {
  const map = new Map();
  for (const o of getOrders()) {
    const key = normalizePhone(o.phone) || o.customerName;
    if (!map.has(key)) map.set(key, { customerName: o.customerName, phone: o.phone, email: o.email || "", address: o.address || "", orderCount: 0, totalAmount: 0, paidAmount: 0, dueAmount: 0 });
    const r = map.get(key);
    r.orderCount += 1; r.totalAmount += Number(o.totalAmount) || 0; r.paidAmount += calcPaidAmount(o); r.dueAmount += calcDueAmount(o);
  }
  return Array.from(map.values()).sort((a, b) => b.dueAmount - a.dueAmount);
}

export function logPrintAction(invoiceNo, user) {
  const logs = readJson(STORAGE_KEYS.PRINT_LOGS, []);
  logs.unshift({ invoice: invoiceNo, by: user?.username || "unknown", role: user?.role || "unknown", at: new Date().toISOString() });
  writeJson(STORAGE_KEYS.PRINT_LOGS, logs.slice(0, 200));
}

export function exportAllData() {
  return JSON.stringify({ exportedAt: new Date().toISOString(), pressInfo: getPressInfo(), services: getServices(), orders: getOrders(), printLogs: readJson(STORAGE_KEYS.PRINT_LOGS, []) }, null, 2);
}

export function importAllData(jsonText) {
  const parsed = JSON.parse(jsonText);
  if (parsed.pressInfo) savePressInfo(parsed.pressInfo);
  if (Array.isArray(parsed.services)) saveServices(parsed.services);
  if (Array.isArray(parsed.orders)) saveOrders(parsed.orders);
  if (Array.isArray(parsed.printLogs)) writeJson(STORAGE_KEYS.PRINT_LOGS, parsed.printLogs);
}
