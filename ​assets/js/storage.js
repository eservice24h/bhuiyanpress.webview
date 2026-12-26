/* ==========================================================================
   ভূইয়া অফসেট প্রিন্টিং প্রেস (Bhuiyan Offset Printing Press)
   ডেটা স্টোরেজ, কাস্টমার অটো-ফিল, বকেয়া হিসাব ও ব্যাকআপ হেল্পার
   File: assets/js/storage.js
   ========================================================================== */

export const STORAGE_KEYS = {
  SERVICES: "bhuiyan_press_services_v1",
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

export const DEFAULT_SERVICES = [
  {
    id: "srv-card",
    name: "ভিজিটিং কার্ড",
    unit: "১০০০ পিস",
    price: 1200,
    description: "ম্যাট বা গ্লসি লেমিনেশনসহ মানসম্মত অফসেট প্রিন্ট।",
    visible: true
  },
  {
    id: "srv-memo",
    name: "ক্যাশ মেমো / প্যাড",
    unit: "১০০ পিস বই",
    price: 2500,
    description: "ডুপ্লিকেট বা ট্রিপ্লিকেট কার্বনলেস কাগজে বাঁধাইসহ।",
    visible: true
  },
  {
    id: "srv-leaflet",
    name: "লিফলেট / ফ্লায়ার",
    unit: "১০০০ পিস",
    price: 1800,
    description: "আর্ট পেপার বা অফসেট পেপারে রঙিন প্রিন্ট।",
    visible: true
  },
  {
    id: "srv-poster",
    name: "পোস্টার / ফেস্টুন",
    unit: "১০০ পিস",
    price: 2200,
    description: "বিজ্ঞাপন ও প্রচারণার জন্য স্পষ্ট কালার আউটপুট।",
    visible: true
  },
  {
    id: "srv-wedding",
    name: "বিয়ের কার্ড",
    unit: "১০০ পিস",
    price: 3000,
    description: "ফয়েল ও এমবস ডিজাইনের এক্সক্লুসিভ কালেকশন।",
    visible: true
  },
  {
    id: "srv-box",
    name: "প্যাকেজিং বক্স",
    unit: "৫০০ পিস",
    price: 5500,
    description: "ডাই-কাটিং ও ভাঁজসহ প্রোডাক্ট বক্স।",
    visible: false
  }
];

export const DEFAULT_ORDERS = [
  {
    invoice: "INV-1001",
    date: "2026-12-10",
    customerName: "করিম ট্রেডার্স",
    phone: "01711000001",
    email: "karim@example.com",
    address: "Palash Bazar, Narsingdi",
    serviceName: "ক্যাশ মেমো / প্যাড",
    quantity: 20,
    unitLabel: "বই",
    totalAmount: 5000,
    status: "Delivered",
    createdBy: "admin",
    payments: [
      { id: "pay-1", date: "2026-12-10", amount: 2000, note: "অগ্রিম", by: "admin" },
      { id: "pay-2", date: "2026-12-15", amount: 3000, note: "ডেলিভারির সময় পরিশোধ", by: "admin" }
    ]
  },
  {
    invoice: "INV-1002",
    date: "2026-12-20",
    customerName: "রহিম এন্টারপ্রাইজ",
    phone: "01811000002",
    email: "",
    address: "Ghorashal, Palash, Narsingdi",
    serviceName: "ভিজিটিং কার্ড",
    quantity: 2000,
    unitLabel: "পিস",
    totalAmount: 2400,
    status: "Printing",
    createdBy: "admin",
    payments: [
      { id: "pay-3", date: "2026-12-20", amount: 1000, note: "অগ্রিম", by: "admin" }
    ]
  }
];

export function normalizePhone(phone = "") {
  return String(phone).replace(/\D/g, "");
}

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

export function ensureSeedData() {
  if (!localStorage.getItem(STORAGE_KEYS.PRESS_INFO)) {
    writeJson(STORAGE_KEYS.PRESS_INFO, DEFAULT_PRESS_INFO);
  }
  if (!localStorage.getItem(STORAGE_KEYS.SERVICES)) {
    writeJson(STORAGE_KEYS.SERVICES, DEFAULT_SERVICES);
  }
  if (!localStorage.getItem(STORAGE_KEYS.ORDERS)) {
    writeJson(STORAGE_KEYS.ORDERS, DEFAULT_ORDERS);
  }
  if (!localStorage.getItem(STORAGE_KEYS.PRINT_LOGS)) {
    writeJson(STORAGE_KEYS.PRINT_LOGS, []);
  }
}

export function getPressInfo() {
  ensureSeedData();
  return readJson(STORAGE_KEYS.PRESS_INFO, DEFAULT_PRESS_INFO);
}

export function savePressInfo(info) {
  writeJson(STORAGE_KEYS.PRESS_INFO, { ...DEFAULT_PRESS_INFO, ...info });
}

/* ---------- Services ---------- */
export function getServices() {
  ensureSeedData();
  return readJson(STORAGE_KEYS.SERVICES, DEFAULT_SERVICES);
}

export function saveServices(services) {
  writeJson(STORAGE_KEYS.SERVICES, services);
}

export function upsertService(service) {
  const list = getServices();
  const idx = list.findIndex((s) => s.id === service.id);
  if (idx >= 0) {
    list[idx] = { ...list[idx], ...service };
  } else {
    list.push({
      id: service.id || "srv-" + Date.now(),
      visible: true,
      ...service
    });
  }
  saveServices(list);
  return list;
}

export function toggleServiceVisibility(id) {
  const list = getServices().map((s) =>
    s.id === id ? { ...s, visible: !s.visible } : s
  );
  saveServices(list);
  return list;
}

export function deleteService(id) {
  const list = getServices().filter((s) => s.id !== id);
  saveServices(list);
  return list;
}

/* ---------- Orders & Payments ---------- */
export function getOrders() {
  ensureSeedData();
  return readJson(STORAGE_KEYS.ORDERS, DEFAULT_ORDERS);
}

export function saveOrders(orders) {
  writeJson(STORAGE_KEYS.ORDERS, orders);
}

export function getOrderByInvoice(invoiceNo) {
  const target = String(invoiceNo || "").trim().toUpperCase();
  return getOrders().find((o) => String(o.invoice).toUpperCase() === target) || null;
}

export function calcPaidAmount(order) {
  const list = Array.isArray(order?.payments) ? order.payments : [];
  return list.reduce((sum, p) => sum + (Number(p.amount) || 0), 0);
}

export function calcDueAmount(order) {
  const total = Number(order?.totalAmount) || 0;
  return Math.max(0, total - calcPaidAmount(order));
}

export function generateNextInvoiceNumber() {
  const orders = getOrders();
  let maxNum = 1000;
  for (const o of orders) {
    const match = String(o.invoice || "").match(/(\d+)$/);
    if (match) {
      const n = parseInt(match[1], 10);
      if (n > maxNum) maxNum = n;
    }
  }
  return `INV-${maxNum + 1}`;
}

export function createOrder(orderInput) {
  const orders = getOrders();
  const invoice = (orderInput.invoice || generateNextInvoiceNumber()).trim().toUpperCase();
  const initialAdvance = Number(orderInput.advanceAmount) || 0;
  const payments = [];

  if (initialAdvance > 0) {
    payments.push({
      id: "pay-" + Date.now(),
      date: orderInput.date || new Date().toISOString().slice(0, 10),
      amount: initialAdvance,
      note: orderInput.advanceNote || "অগ্রিম জমা",
      by: orderInput.createdBy || "admin"
    });
  }

  const newOrder = {
    invoice,
    date: orderInput.date || new Date().toISOString().slice(0, 10),
    customerName: String(orderInput.customerName || "").trim(),
    phone: String(orderInput.phone || "").trim(),
    email: String(orderInput.email || "").trim(),
    address: String(orderInput.address || "").trim(),
    serviceName: String(orderInput.serviceName || "").trim(),
    quantity: Number(orderInput.quantity) || 1,
    unitLabel: String(orderInput.unitLabel || "পিস").trim(),
    totalAmount: Number(orderInput.totalAmount) || 0,
    status: orderInput.status || "Pending",
    createdBy: orderInput.createdBy || "admin",
    payments
  };

  orders.unshift(newOrder);
  saveOrders(orders);
  return newOrder;
}

export function addOrderPayment(invoiceNo, payment) {
  const orders = getOrders();
  const idx = orders.findIndex((o) => o.invoice === invoiceNo);
  if (idx === -1) return null;

  const order = orders[idx];
  const amount = Number(payment.amount) || 0;
  if (amount <= 0) return order;

  order.payments = Array.isArray(order.payments) ? order.payments : [];
  order.payments.push({
    id: "pay-" + Date.now(),
    date: payment.date || new Date().toISOString().slice(0, 10),
    amount,
    note: String(payment.note || "ধাপে ধাপে পরিশোধ").trim(),
    by: payment.by || "admin"
  });

  orders[idx] = order;
  saveOrders(orders);
  return order;
}

export function updateOrderStatus(invoiceNo, status) {
  const orders = getOrders();
  const idx = orders.findIndex((o) => o.invoice === invoiceNo);
  if (idx === -1) return null;
  orders[idx].status = status;
  saveOrders(orders);
  return orders[idx];
}

export function deleteOrder(invoiceNo) {
  const orders = getOrders().filter((o) => o.invoice !== invoiceNo);
  saveOrders(orders);
}

/* ---------- Customer Lookup & Previous Due ---------- */
export function lookupCustomerByPhone(phone) {
  const norm = normalizePhone(phone);
  if (norm.length < 6) {
    return { found: false, profile: null, previousDue: 0, unpaidOrders: [] };
  }

  const matches = getOrders().filter((o) => normalizePhone(o.phone) === norm);
  if (!matches.length) {
    return { found: false, profile: null, previousDue: 0, unpaidOrders: [] };
  }

  const latest = matches[0];
  const unpaidOrders = [];
  let previousDue = 0;

  for (const o of matches) {
    const due = calcDueAmount(o);
    if (due > 0) {
      previousDue += due;
      unpaidOrders.push({ invoice: o.invoice, date: o.date, due });
    }
  }

  return {
    found: true,
    profile: {
      customerName: latest.customerName,
      phone: latest.phone,
      email: latest.email || "",
      address: latest.address || ""
    },
    previousDue,
    unpaidOrders
  };
}

export function getCustomersSummary() {
  const map = new Map();
  for (const o of getOrders()) {
    const key = normalizePhone(o.phone) || o.customerName;
    if (!map.has(key)) {
      map.set(key, {
        customerName: o.customerName,
        phone: o.phone,
        email: o.email || "",
        address: o.address || "",
        orderCount: 0,
        totalAmount: 0,
        paidAmount: 0,
        dueAmount: 0
      });
    }
    const row = map.get(key);
    const paid = calcPaidAmount(o);
    const due = calcDueAmount(o);
    row.orderCount += 1;
    row.totalAmount += Number(o.totalAmount) || 0;
    row.paidAmount += paid;
    row.dueAmount += due;
    if (!row.email && o.email) row.email = o.email;
  }
  return Array.from(map.values()).sort((a, b) => b.dueAmount - a.dueAmount);
}

/* ---------- Print Logs & Backup ---------- */
export function logPrintAction(invoiceNo, user) {
  const logs = readJson(STORAGE_KEYS.PRINT_LOGS, []);
  logs.unshift({
    invoice: invoiceNo,
    by: user?.username || "unknown",
    role: user?.role || "unknown",
    at: new Date().toISOString()
  });
  writeJson(STORAGE_KEYS.PRINT_LOGS, logs.slice(0, 200));
}

export function exportAllData() {
  return JSON.stringify(
    {
      exportedAt: new Date().toISOString(),
      pressInfo: getPressInfo(),
      services: getServices(),
      orders: getOrders(),
      printLogs: readJson(STORAGE_KEYS.PRINT_LOGS, [])
    },
    null,
    2
  );
}

export function importAllData(jsonText) {
  const parsed = JSON.parse(jsonText);
  if (parsed.pressInfo) savePressInfo(parsed.pressInfo);
  if (Array.isArray(parsed.services)) saveServices(parsed.services);
  if (Array.isArray(parsed.orders)) saveOrders(parsed.orders);
  if (Array.isArray(parsed.printLogs)) writeJson(STORAGE_KEYS.PRINT_LOGS, parsed.printLogs);
}
