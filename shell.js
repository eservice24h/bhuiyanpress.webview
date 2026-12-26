// shell.js — ভূইয়া অফসেট প্রিন্টিং প্রেস (কমন হেডার, ৩-লাইন ড্রয়ার, ফুটার, API ও Storage হেল্পার)

const BOPP_SCRIPT_URL = 'YOUR_GOOGLE_APPS_SCRIPT_WEB_APP_URL';
const BOPP_ADMIN_PIN = '1234';
const BOPP_PIN_STORAGE_KEY = 'bopp_admin_pin_v1';

const BOPP_STORAGE = {
  SERVICES: 'bopp_services_v4',
  ORDERS: 'bopp_orders_v2',
  REQUESTS: 'bopp_order_requests_v1',
  TEAM: 'bopp_team_profiles_v1',
  PAYMENT_METHODS: 'bopp_payment_methods_v1'
};

const BOPP_DEFAULT_20_SERVICES = [
  'পোস্টার',
  'ভিজিটিং কার্ড',
  'বিয়ের কার্ড',
  'লিফলেট',
  'ক্যাশ মেমো',
  'মানি রিসিট',
  'ক্যালেন্ডার',
  'খাম',
  'দাওয়াত কার্ড',
  'র‍্যাফেল ড্র কুপন',
  'টিকেট',
  'প্রোগ্রাম বুকলেট',
  'ম্যাগাজিন',
  'সাইনবোর্ড ও ব্যানার',
  'সিল',
  'স্টিকার ও লেবেল',
  'স্কুল ডায়েরি',
  'কাস্টমাইজড ফটো ফ্রেম',
  'রেস্টুরেন্ট মেনু কার্ড',
  'প্লাস্টিক আইডি কার্ড'
];

const BOPP_DEFAULT_5_TEAM_PROFILES = [
  {
    id: 'TM-1',
    name: 'নাম যুক্ত করুন',
    role: 'ফাউন্ডার ও স্বত্বাধিকারী',
    photo: 'images/founder.jpg',
    bio: 'অফসেট প্রিন্টিং পরিচালনা, কাগজ ও কালির মান নিয়ন্ত্রণ এবং কাস্টমার সার্ভিস তদারকি করেন।',
    phone: '+8801725324370',
    visible: true
  },
  {
    id: 'TM-2',
    name: 'নাম যুক্ত করুন',
    role: 'সিনিয়র গ্রাফিক্স ডিজাইনার',
    photo: 'images/designer.jpg',
    bio: 'ভিজিটিং কার্ড, দাওয়াত কার্ড, ক্যাশ মেমো, ব্যানার এবং সোশ্যাল মিডিয়া পোস্ট ডিজাইন করেন।',
    phone: '+8801725324370',
    visible: true
  },
  {
    id: 'TM-3',
    name: 'নাম যুক্ত করুন',
    role: 'প্রিন্টিং সুপারভাইজার',
    photo: 'images/team-3.jpg',
    bio: 'অফসেট মেশিন অপারেশন, প্লেট সেটিং ও প্রিন্ট কোয়ালিটি চেক করেন।',
    phone: '+8801725324370',
    visible: true
  },
  {
    id: 'TM-4',
    name: 'নাম যুক্ত করুন',
    role: 'অ্যাকাউন্টস ও বিলিং',
    photo: 'images/team-4.jpg',
    bio: 'ইনভয়েস তৈরি, কিস্তি/জমা হিসাব এবং কাস্টমার রেকর্ড সংরক্ষণ করেন।',
    phone: '+8801725324370',
    visible: true
  },
  {
    id: 'TM-5',
    name: 'নাম যুক্ত করুন',
    role: 'ডেলিভারি ও সাপোর্ট',
    photo: 'images/team-5.jpg',
    bio: 'অর্ডার ডেলিভারি সমন্বয় ও কাস্টমার সাপোর্ট প্রদান করেন।',
    phone: '+8801725324370',
    visible: true
  }
];

const BOPP_DEFAULT_PAYMENT_METHODS = {
  bkash: {
    label: 'বিকাশ (bKash)',
    number: '01700-000000',
    accountType: 'Personal / Merchant',
    note: 'Send Money বা Payment করার পর রেফারেন্সে ইনভয়েস নম্বর লিখুন।'
  },
  nagad: {
    label: 'নগদ (Nagad)',
    number: '01700-000000',
    accountType: 'Personal',
    note: 'পেমেন্ট শেষে ট্রানজেকশন আইডি সংরক্ষণ করুন।'
  },
  rocket: {
    label: 'রকেট (Rocket)',
    number: '01700-000000-0',
    accountType: 'Personal',
    note: 'চেক ডিজিটসহ সঠিক নাম্বারে টাকা পাঠান।'
  },
  bank: {
    label: 'ব্যাংক অ্যাকাউন্ট',
    bankName: 'ব্যাংকের নাম যুক্ত করুন',
    accountName: 'ভূইয়া অফসেট প্রিন্টিং প্রেস',
    accountNumber: '0000000000000',
    branch: 'পলাশ শাখা, নরসিংদী',
    routingNumber: '',
    note: 'অনলাইন ট্রান্সফার বা ডিপোজিট স্লিপের ছবি শেয়ার করুন।'
  },
  cash: {
    label: 'সরাসরি ক্যাশ',
    officeAddress: 'South Side Of BIDC more, Vagger Para, Palash-1610, Narsingdi.',
    note: 'অফিসে এসে সরাসরি ক্যাশ জমা দিয়ে ক্যাশ মেমো বুঝে নিন।'
  }
};

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (m) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[m]));
}

function normalizePhone(phone) {
  return String(phone ?? '').replace(/\D/g, '');
}

function formatBDT(amount) {
  return '৳ ' + Number(amount || 0).toLocaleString('en-IN');
}

function todayISO() {
  return new Date().toISOString().split('T')[0];
}

function getInvoicePrefix(year = new Date().getFullYear()) {
  return `BOP-${year}-`;
}

function normalizeInvoiceQuery(raw, year = new Date().getFullYear()) {
  const clean = String(raw || '').trim().toUpperCase();
  if (!clean) return '';
  if (/^BOP-\d{4}-\d+$/i.test(clean)) return clean;
  const digits = clean.replace(/\D/g, '');
  return digits ? `${getInvoicePrefix(year)}${digits}` : clean;
}

function getNextInvoiceNo(orders = [], year = new Date().getFullYear()) {
  const prefix = getInvoicePrefix(year);
  let maxSerial = 2000;
  (orders || []).forEach((o) => {
    const match = String(o.invoiceNo || '').match(/^BOP-(\d{4})-(\d+)$/i);
    if (match && Number(match[1]) === Number(year)) {
      maxSerial = Math.max(maxSerial, parseInt(match[2], 10));
    }
  });
  return `${prefix}${maxSerial + 1}`;
}

function getAdminPin() {
  try {
    return localStorage.getItem(BOPP_PIN_STORAGE_KEY) || BOPP_ADMIN_PIN;
  } catch (_) {
    return BOPP_ADMIN_PIN;
  }
}

function setAdminPin(newPin) {
  const clean = String(newPin || '').trim();
  if (clean.length < 4) return false;
  try {
    localStorage.setItem(BOPP_PIN_STORAGE_KEY, clean);
    return true;
  } catch (_) {
    return false;
  }
}

function numberToBanglaWords(num) {
  const n = Math.floor(Math.max(0, Number(num || 0)));
  if (n === 0) return 'শূন্য টাকা মাত্র';

  const units = ['', 'এক', 'দুই', 'তিন', 'চার', 'পাঁচ', 'ছয়', 'সাত', 'আট', 'নয়'];
  const teens = [
    'দশ', 'এগারো', 'বারো', 'তেরো', 'চৌদ্দ', 'পনেরো',
    'ষোল', 'সতেরো', 'আঠারো', 'উনিশ'
  ];
  const tens = ['', '', 'বিশ', 'ত্রিশ', 'চল্লিশ', 'পঞ্চাশ', 'ষাট', 'সত্তর', 'আশি', 'নব্বই'];

  function twoDigits(x) {
    if (x < 10) return units[x];
    if (x < 20) return teens[x - 10];
    const t = Math.floor(x / 10);
    const u = x % 10;
    return u ? `${tens[t]} ${units[u]}` : tens[t];
  }

  function threeDigits(x) {
    const h = Math.floor(x / 100);
    const rem = x % 100;
    const parts = [];
    if (h) parts.push(`${units[h]} শত`);
    if (rem) parts.push(twoDigits(rem));
    return parts.join(' ');
  }

  let rem = n;
  const crore = Math.floor(rem / 10000000);
  rem %= 10000000;
  const lakh = Math.floor(rem / 100000);
  rem %= 100000;
  const thousand = Math.floor(rem / 1000);
  rem %= 1000;

  const out = [];
  if (crore) out.push(`${twoDigits(crore)} কোটি`);
  if (lakh) out.push(`${twoDigits(lakh)} লাখ`);
  if (thousand) out.push(`${twoDigits(thousand)} হাজার`);
  if (rem) out.push(threeDigits(rem));

  return `${out.join(' ')} টাকা মাত্র`;
}

function getDefaultServices() {
  return BOPP_DEFAULT_20_SERVICES.map((name, idx) => ({
    id: `SRV-${idx + 1}`,
    name,
    category: 'প্রিন্টিং',
    price: 'আলোচনা সাপেক্ষে',
    quality: 'স্ট্যান্ডার্ড অফসেট কোয়ালিটি',
    piece: 'প্রয়োজন অনুযায়ী',
    description: `${name} — মানসম্মত প্রিন্টিং ও দ্রুত ডেলিভারি।`,
    images: Array.from({ length: 8 }, (_, i) => `images/${idx + 1}-${i + 1}.jpg`),
    imagePrices: Array.from({ length: 8 }, () => 'আলোচনা সাপেক্ষে'),
    visibleToCustomer: true
  }));
}

function getDefaultOrders() {
  const year = new Date().getFullYear();
  return [
    {
      invoiceNo: `BOP-${year}-2001`,
      date: todayISO(),
      customerName: 'মোঃ রফিকুল ইসলাম',
      phone: '01711-223344',
      email: 'rafiq@example.com',
      address: 'পলাশ বাজার, নরসিংদী',
      product: 'ভিজিটিং কার্ড',
      quantity: '১০০০ পিছ',
      totalAmount: 900,
      status: 'ডেলিভারড',
      items: [{ name: 'ভিজিটিং কার্ড', qty: '১০০০ পিছ', price: 900 }],
      payments: [
        { amount: 500, date: todayISO(), note: 'অগ্রিম জমা' },
        { amount: 400, date: todayISO(), note: 'ডেলিভারির সময় পরিশোধ' }
      ]
    },
    {
      invoiceNo: `BOP-${year}-2002`,
      date: todayISO(),
      customerName: 'সুমাইয়া এন্টারপ্রাইজ',
      phone: '01819-556677',
      email: 'sumaiya.ent@example.com',
      address: 'বিআইডিসি মোড়, পলাশ, নরসিংদী',
      product: 'ক্যাশ মেমো',
      quantity: '২০ বই',
      totalAmount: 2400,
      status: 'প্রিন্টিং চলছে',
      items: [{ name: 'ক্যাশ মেমো', qty: '২০ বই', price: 2400 }],
      payments: [
        { amount: 1000, date: todayISO(), note: 'অগ্রিম জমা (বিকাশ)' }
      ]
    }
  ];
}

function loadLocal(key, fallback = []) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (_) {
    return fallback;
  }
}

function saveLocal(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (_) {
    return false;
  }
}

function getServicesData() {
  let s = loadLocal(BOPP_STORAGE.SERVICES, null);
  if (!Array.isArray(s) || s.length === 0) {
    s = getDefaultServices();
    saveLocal(BOPP_STORAGE.SERVICES, s);
  }
  return s.map((item, idx) => ({
    ...item,
    images: Array.from({ length: 8 }, (_, i) => item.images?.[i] || `images/${idx + 1}-${i + 1}.jpg`),
    imagePrices: Array.from({ length: 8 }, (_, i) => item.imagePrices?.[i] || item.price || 'আলোচনা সাপেক্ষে')
  }));
}

function getTeamProfilesData() {
  let list = loadLocal(BOPP_STORAGE.TEAM, null);
  if (!Array.isArray(list) || list.length < 5) {
    list = BOPP_DEFAULT_5_TEAM_PROFILES.map((p, i) => (list && list[i] ? { ...p, ...list[i] } : { ...p }));
    saveLocal(BOPP_STORAGE.TEAM, list);
  }
  return list;
}

function getPaymentMethodsData() {
  const saved = loadLocal(BOPP_STORAGE.PAYMENT_METHODS, null);
  if (!saved || typeof saved !== 'object') {
    saveLocal(BOPP_STORAGE.PAYMENT_METHODS, BOPP_DEFAULT_PAYMENT_METHODS);
    return { ...BOPP_DEFAULT_PAYMENT_METHODS };
  }
  return {
    bkash: { ...BOPP_DEFAULT_PAYMENT_METHODS.bkash, ...(saved.bkash || {}) },
    nagad: { ...BOPP_DEFAULT_PAYMENT_METHODS.nagad, ...(saved.nagad || {}) },
    rocket: { ...BOPP_DEFAULT_PAYMENT_METHODS.rocket, ...(saved.rocket || {}) },
    bank: { ...BOPP_DEFAULT_PAYMENT_METHODS.bank, ...(saved.bank || {}) },
    cash: { ...BOPP_DEFAULT_PAYMENT_METHODS.cash, ...(saved.cash || {}) }
  };
}

function getOrderPaid(order) {
  return (order.payments || []).reduce((sum, p) => sum + Number(p.amount || 0), 0);
}

function getOrderDue(order) {
  return Math.max(0, Number(order.totalAmount || 0) - getOrderPaid(order));
}

async function boppApiGet(action = 'all') {
  if (!BOPP_SCRIPT_URL || BOPP_SCRIPT_URL.startsWith('YOUR_')) return null;
  const res = await fetch(`${BOPP_SCRIPT_URL}?action=${encodeURIComponent(action)}`);
  return res.json();
}

async function boppApiPost(action, data) {
  if (!BOPP_SCRIPT_URL || BOPP_SCRIPT_URL.startsWith('YOUR_')) {
    return { ok: false, offline: true };
  }
  const res = await fetch(BOPP_SCRIPT_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify({ action, data })
  });
  return res.json();
}

function showToast(msg, type = 'success') {
  let host = document.getElementById('toastContainer');
  if (!host) {
    host = document.createElement('div');
    host.id = 'toastContainer';
    host.className = 'fixed bottom-5 right-5 z-[100] flex flex-col gap-2 no-print';
    document.body.appendChild(host);
  }
  const tone = {
    success: 'bg-emerald-600 text-white',
    error: 'bg-rose-600 text-white',
    info: 'bg-navy-900 text-white'
  }[type] || 'bg-navy-900 text-white';

  const el = document.createElement('div');
  el.className = `${tone} px-4 py-3 rounded-xl shadow-xl text-sm font-semibold flex items-center gap-2 fade-in`;
  el.innerHTML = `<i class="fa-solid ${type === 'error' ? 'fa-circle-xmark' : 'fa-circle-check'}"></i><span>${escapeHtml(msg)}</span>`;
  host.appendChild(el);
  setTimeout(() => el.remove(), 3000);
}

function renderShellHeader(active = 'home') {
  const host = document.getElementById('site-header');
  if (!host) return;

  const navLink = (href, key, icon, label) => {
    const cls = active === key
      ? 'px-4 py-2 rounded-lg bg-royal-600 text-white shadow flex items-center gap-2'
      : 'px-4 py-2 rounded-lg text-slate-300 hover:text-white hover:bg-navy-800 transition-colors flex items-center gap-2';
    return `<a href="${href}" class="${cls}"><i class="fa-solid ${icon}"></i><span>${label}</span></a>`;
  };

  const drawerLink = (href, key, icon, label) => {
    const cls = active === key
      ? 'block px-4 py-3 rounded-xl bg-navy-800 text-amber-400'
      : 'block px-4 py-3 rounded-xl hover:bg-navy-800 text-slate-200 hover:text-amber-400 transition-colors';
    return `<a href="${href}" class="${cls}"><i class="fa-solid ${icon} w-5 text-center mr-2 text-amber-400"></i>${label}</a>`;
  };

  host.innerHTML = `
    <header class="sticky top-0 z-40 w-full bg-navy-900/95 backdrop-blur-md text-white shadow-lg border-b border-slate-800 no-print">
      <div class="site-container h-16 md:h-20 flex items-center justify-between">
        <a href="index.html" class="flex items-center gap-3 min-w-0">
          <div class="w-10 h-10 md:w-11 md:h-11 rounded-xl bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center text-navy-950 shadow-md shrink-0">
            <i class="fa-solid fa-print text-xl"></i>
          </div>
          <div class="truncate">
            <p class="text-base sm:text-lg md:text-xl font-bold leading-tight text-white truncate">ভূইয়া অফসেট প্রিন্টিং প্রেস</p>
            <p class="text-[11px] text-amber-400 font-medium hidden sm:block">মানসম্মত প্রিন্টিং ও দ্রুত ডেলিভারির নির্ভরযোগ্য প্রতিষ্ঠান</p>
          </div>
        </a>

        <div class="flex items-center gap-2 sm:gap-3 shrink-0">
          <nav class="hidden md:flex items-center gap-2 bg-navy-950/70 p-1.5 rounded-xl border border-slate-700/60 text-sm font-semibold">
            ${navLink('index.html', 'home', 'fa-house', 'হোম')}
            ${navLink('services.html', 'services', 'fa-layer-group', 'সেবাসমূহ')}
            ${navLink('about.html', 'about', 'fa-circle-info', 'সম্পর্কে ও পেমেন্ট')}
            ${navLink('team.html', 'team', 'fa-users', 'টিম')}
            ${navLink('admin.html', 'admin', 'fa-lock', 'অ্যাডমিন')}
          </nav>

          <button id="menuOpenBtn" type="button" aria-label="মেনু খুলুন" class="p-2.5 rounded-xl bg-navy-800 hover:bg-royal-600 text-white border border-slate-700/70 transition-colors flex items-center justify-center">
            <svg class="w-6 h-6" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24" stroke-linecap="round" stroke-linejoin="round">
              <line x1="3" y1="6" x2="21" y2="6"></line>
              <line x1="3" y1="12" x2="21" y2="12"></line>
              <line x1="3" y1="18" x2="21" y2="18"></line>
            </svg>
          </button>
        </div>
      </div>
    </header>

    <div id="menuBackdrop" class="hidden fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm no-print"></div>
    <aside id="menuDrawer" class="fixed top-0 right-0 z-[60] h-full w-72 sm:w-80 bg-navy-950 text-white shadow-2xl transform translate-x-full transition-transform duration-300 ease-in-out flex flex-col border-l border-slate-800 no-print">
      <div class="p-5 border-b border-slate-800 flex items-center justify-between">
        <span class="font-bold text-base flex items-center gap-2">
          <i class="fa-solid fa-print text-amber-400"></i> মেনু
        </span>
        <button id="menuCloseBtn" type="button" aria-label="মেনু বন্ধ করুন" class="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-navy-800">
          <i class="fa-solid fa-xmark text-lg"></i>
        </button>
      </div>
      <nav class="flex-1 p-4 space-y-1.5 overflow-y-auto text-sm font-semibold">
        ${drawerLink('index.html', 'home', 'fa-house', 'হোম (Home)')}
        ${drawerLink('index.html#socialMediaHighlight', 'social', 'fa-share-nodes', 'সোশ্যাল মিডিয়া ডিজাইন')}
        ${drawerLink('services.html', 'services', 'fa-layer-group', 'আমাদের সেবাসমূহ')}
        ${drawerLink('about.html', 'about', 'fa-circle-info', 'আমাদের সম্পর্কে ও পেমেন্ট')}
        ${drawerLink('team.html', 'team', 'fa-users', 'ফাউন্ডার ও টিম প্রোফাইল')}
        <div class="pt-3 mt-3 border-t border-slate-800">
          <a href="admin.html" class="block px-4 py-3 rounded-xl bg-royal-600/20 border border-royal-600/40 hover:bg-royal-600 text-white transition-colors">
            <i class="fa-solid fa-lock w-5 text-center mr-2 text-amber-400"></i> অ্যাডমিন ড্যাশবোর্ড
          </a>
        </div>
      </nav>
      <div class="p-4 border-t border-slate-800 text-xs text-slate-400 space-y-1.5 bg-navy-900/50">
        <p class="font-semibold text-white">ভূইয়া অফসেট প্রিন্টিং প্রেস</p>
        <p>South Side Of BIDC more, Vagger Para, Palash-1610, Narsingdi.</p>
        <p><a href="tel:+8801725324370" class="hover:text-white">+880 1725 324 370</a></p>
        <p><a href="mailto:bhuiyanpress1@gmail.com" class="hover:text-white">bhuiyanpress1@gmail.com</a></p>
      </div>
    </aside>
  `;

  const drawer = document.getElementById('menuDrawer');
  const backdrop = document.getElementById('menuBackdrop');
  const openMenu = () => {
    backdrop?.classList.remove('hidden');
    drawer?.classList.remove('translate-x-full');
  };
  const closeMenu = () => {
    backdrop?.classList.add('hidden');
    drawer?.classList.add('translate-x-full');
  };

  document.getElementById('menuOpenBtn')?.addEventListener('click', openMenu);
  document.getElementById('menuCloseBtn')?.addEventListener('click', closeMenu);
  backdrop?.addEventListener('click', closeMenu);
  drawer?.querySelectorAll('a').forEach((a) => a.addEventListener('click', closeMenu));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeMenu();
  });
}

function renderShellFooter() {
  const host = document.getElementById('site-footer');
  if (!host) return;
  const year = new Date().getFullYear();

  host.innerHTML = `
    <footer class="w-full bg-navy-950 text-slate-300 mt-auto border-t border-slate-800 no-print">
      <div class="site-container py-10">
        <div class="grid grid-cols-1 md:grid-cols-3 gap-8 text-sm">
          <div>
            <div class="flex items-center gap-3 mb-3">
              <div class="w-9 h-9 rounded-xl bg-amber-500 text-navy-950 flex items-center justify-center">
                <i class="fa-solid fa-print"></i>
              </div>
              <h4 class="text-white font-bold text-base">ভূইয়া অফসেট প্রিন্টিং প্রেস</h4>
            </div>
            <p class="text-slate-400">সর্বোচ্চ মান, আকর্ষণীয় ডিজাইন এবং সময়মতো ডেলিভারির প্রতিশ্রুতি।</p>
          </div>
          <div>
            <h4 class="text-white font-bold mb-2">যোগাযোগ</h4>
            <p class="text-slate-400"><i class="fa-solid fa-location-dot text-amber-400 mr-1.5"></i> South Side Of BIDC more, Vagger Para, Palash-1610, Narsingdi.</p>
            <p class="text-slate-400 mt-1"><i class="fa-solid fa-phone text-amber-400 mr-1.5"></i> <a href="tel:+8801725324370" class="hover:text-amber-400">+880 1725 324 370</a></p>
            <p class="text-slate-400 mt-1"><i class="fa-solid fa-envelope text-amber-400 mr-1.5"></i> <a href="mailto:bhuiyanpress1@gmail.com" class="hover:text-amber-400">bhuiyanpress1@gmail.com</a></p>
          </div>
          <div>
            <h4 class="text-white font-bold mb-2">দ্রুত লিংক</h4>
            <ul class="space-y-1.5">
              <li><a href="index.html" class="hover:text-amber-400">হোম</a></li>
              <li><a href="services.html" class="hover:text-amber-400">আমাদের সেবাসমূহ</a></li>
              <li><a href="about.html" class="hover:text-amber-400">আমাদের সম্পর্কে ও পেমেন্ট</a></li>
              <li><a href="team.html" class="hover:text-amber-400">ফাউন্ডার ও টিম প্রোফাইল</a></li>
              <li><a href="admin.html" class="hover:text-amber-400">অ্যাডমিন ড্যাশবোর্ড</a></li>
            </ul>
          </div>
        </div>
        <div class="border-t border-slate-800 mt-8 pt-5 text-center text-xs text-slate-500">
          &copy; <span>${year}</span> ভূইয়া অফসেট প্রিন্টিং প্রেস। সর্বস্বত্ব সংরক্ষিত।
        </div>
      </div>
    </footer>
  `;
}
