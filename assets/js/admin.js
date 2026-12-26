/* ==========================================================================
   ভূইয়া অফসেট প্রিন্টিং প্রেস (Bhuiyan Offset Printing Press)
   অ্যাডমিন ও স্টাফ ড্যাশবোর্ড: অর্ডার, পেমেন্ট, সার্ভিস (গ্যালারি+ভ্যারিয়েন্ট), স্টাফ
   File: assets/js/admin.js
   ========================================================================== */

import { renderLayout } from "./layout.js";
import { getSession, login, logout, isAdmin, isStaffOrAdmin, listStaffAccounts, createStaffAccount, toggleUserActive, deleteUserAccount, changeOwnPassword } from "./auth.js";
import { getServices, upsertService, toggleServiceVisibility, deleteService, getOrders, createOrder, addOrderPayment, updateOrderStatus, deleteOrder, calcPaidAmount, calcDueAmount, generateNextInvoiceNumber, lookupCustomerByPhone, getCustomersSummary, exportAllData, importAllData } from "./storage.js";

function escapeHtml(v = "") { return String(v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;"); }
function formatMoney(n = 0) { return `৳ ${Number(n || 0).toLocaleString("en-BD")}`; }
function todayISO() { return new Date().toISOString().slice(0, 10); }

function parseGalleryLines(text = "", prefix = "custom") {
  return String(text).split(/\r?\n/).map((l) => l.trim()).filter(Boolean).slice(0, 20).map((line, i) => {
    const [url, caption] = line.split("|").map((s) => (s || "").trim());
    return { url: url || `assets/images/${prefix}-${i + 1}.jpg`, caption: caption || `ডিজাইন #${i + 1}` };
  });
}

function parseVariantLines(text = "") {
  return String(text).split(/\r?\n/).map((l) => l.trim()).filter(Boolean).map((line, i) => {
    const [quality, qty, unit, price, note] = line.split("|").map((s) => (s || "").trim());
    return { id: `v-${Date.now()}-${i}`, quality: quality || `প্যাকেজ ${i + 1}`, qty: Number(qty) || 1, unit: unit || "পিস", price: Number(price) || 0, note: note || "" };
  });
}

function renderLoginView(root) {
  root.innerHTML = `
    <div class="section">
      <div class="card" style="max-width:440px; margin:24px auto;">
        <h2>অ্যাডমিন / স্টাফ লগইন</h2>
        <div id="login-error" class="alert alert-danger hidden"></div>
        <form id="admin-login-form">
          <div class="form-group"><label>ইউজারনেম</label><input type="text" id="login-username" class="input" required /></div>
          <div class="form-group"><label>পিন</label><input type="password" id="login-pin" class="input" required /></div>
          <button type="submit" class="btn btn-primary" style="width:100%;">লগইন</button>
        </form>
      </div>
    </div>
  `;
  document.getElementById("admin-login-form")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const res = login(document.getElementById("login-username").value, document.getElementById("login-pin").value);
    if (!res.ok) { const b = document.getElementById("login-error"); b.textContent = res.message; b.classList.remove("hidden"); return; }
    initAdminPage();
  });
}

function renderDashboard(root) {
  const session = getSession();
  const adminUser = isAdmin();
  const orders = getOrders();
  const totalBill = orders.reduce((s, o) => s + (Number(o.totalAmount) || 0), 0);
  const totalPaid = orders.reduce((s, o) => s + calcPaidAmount(o), 0);
  const totalDue = orders.reduce((s, o) => s + calcDueAmount(o), 0);

  root.innerHTML = `
    <div class="section">
      <div class="flex-between flex-wrap mb-16">
        <div><h2 style="margin:0;">ড্যাশবোর্ড</h2><div class="text-muted">${escapeHtml(session.username)} (${escapeHtml(session.role)})</div></div>
        <div class="flex gap-8"><a href="index.html" class="btn btn-outline btn-sm">হোম</a><button type="button" id="admin-logout-btn" class="btn btn-danger btn-sm">লগআউট</button></div>
      </div>

      <div class="grid-4 mb-24">
        <div class="kpi-card"><div class="kpi-label">মোট অর্ডার</div><div class="kpi-value">${orders.length}</div></div>
        <div class="kpi-card"><div class="kpi-label">মোট বিল</div><div class="kpi-value">${formatMoney(totalBill)}</div></div>
        <div class="kpi-card"><div class="kpi-label">মোট জমা</div><div class="kpi-value text-success">${formatMoney(totalPaid)}</div></div>
        <div class="kpi-card"><div class="kpi-label">মোট বকেয়া</div><div class="kpi-value text-danger">${formatMoney(totalDue)}</div></div>
      </div>

      <div class="tabs">
        <button type="button" class="tab-btn active" data-tab="orders">অর্ডার</button>
        <button type="button" class="tab-btn" data-tab="new-order">নতুন অর্ডার</button>
        <button type="button" class="tab-btn" data-tab="customers">কাস্টমার</button>
        ${adminUser ? `<button type="button" class="tab-btn" data-tab="services">সার্ভিস ও গ্যালারি</button>` : ""}
        <button type="button" class="tab-btn" data-tab="accounts">অ্যাকাউন্ট</button>
        ${adminUser ? `<button type="button" class="tab-btn" data-tab="backup">ব্যাকআপ</button>` : ""}
      </div>

      <div id="tab-orders" class="tab-panel"><div id="orders-table-host"></div></div>
      <div id="tab-new-order" class="tab-panel hidden">
        <div class="card" style="max-width:740px;">
          <div id="prev-due-alert" class="alert alert-danger hidden"></div>
          <form id="new-order-form">
            <div class="grid-2">
              <div class="form-group"><label>ফোন *</label><input type="tel" id="ord-phone" class="input" required /></div>
              <div class="form-group"><label>নাম *</label><input type="text" id="ord-name" class="input" required /></div>
            </div>
            <div class="grid-2">
              <div class="form-group"><label>ইমেইল</label><input type="email" id="ord-email" class="input" /></div>
              <div class="form-group"><label>তারিখ</label><input type="date" id="ord-date" class="input" value="${todayISO()}" required /></div>
            </div>
            <div class="form-group"><label>ঠিকানা *</label><input type="text" id="ord-address" class="input" required /></div>
            <div class="grid-3">
              <div class="form-group"><label>সার্ভিস *</label><select id="ord-service" class="select">${getServices().map((s) => `<option value="${escapeHtml(s.name)}">${escapeHtml(s.name)}</option>`).join("")}</select></div>
              <div class="form-group"><label>কোয়ালিটি</label><input type="text" id="ord-variant" class="input" /></div>
              <div class="form-group"><label>পরিমাণ</label><input type="number" id="ord-qty" class="input" min="1" value="1" required /></div>
            </div>
            <div class="grid-3">
              <div class="form-group"><label>ইউনিট</label><input type="text" id="ord-unit" class="input" value="পিস" /></div>
              <div class="form-group"><label>মোট বিল (৳)</label><input type="number" id="ord-total" class="input" min="0" required /></div>
              <div class="form-group"><label>অগ্রিম (৳)</label><input type="number" id="ord-advance" class="input" min="0" value="0" /></div>
            </div>
            <button type="submit" class="btn btn-primary">সেভ করুন</button>
          </form>
        </div>
      </div>

      <div id="tab-customers" class="tab-panel hidden"><div id="customers-table-host"></div></div>

      ${adminUser ? `
        <div id="tab-services" class="tab-panel hidden">
          <div class="grid-2" style="align-items:start;">
            <div class="card">
              <h3>সার্ভিস যোগ / এডিট</h3>
              <form id="service-form">
                <input type="hidden" id="srv-id" />
                <div class="form-group"><label>নাম *</label><input type="text" id="srv-name" class="input" required /></div>
                <div class="form-group">
                  <label>সেকশন</label>
                  <select id="srv-section" class="select">
                    <option value="print">প্রিন্টিং সার্ভিস (হোম গ্রিড)</option>
                    <option value="social">সোশ্যাল মিডিয়া ডিজাইন (আলাদা সেকশন)</option>
                  </select>
                </div>
                <div class="form-group"><label>বিবরণ</label><textarea id="srv-desc" class="textarea"></textarea></div>
                <div class="form-group"><label>গ্যালারির ছবি (প্রতি লাইনে: url | caption, সর্বোচ্চ ২০)</label><textarea id="srv-gallery" class="textarea"></textarea></div>
                <div class="form-group"><label>ভ্যারিয়েন্ট (প্রতি লাইনে: কোয়ালিটি | পিস | ইউনিট | টাকা | নোট)</label><textarea id="srv-variants" class="textarea"></textarea></div>
                <div class="form-group"><label><input type="checkbox" id="srv-visible" checked /> কাস্টমার সাইটে দেখান</label></div>
                <div class="flex gap-8"><button type="submit" class="btn btn-primary">সেভ</button><button type="button" id="srv-clear-btn" class="btn btn-outline">নতুন</button></div>
              </form>
            </div>
            <div id="services-table-host"></div>
          </div>
        </div>
      ` : ""}

      <div id="tab-accounts" class="tab-panel hidden">
        <div class="grid-2">
          <div class="card">
            <h3>পিন পরিবর্তন</h3>
            <form id="change-pw-form">
              <div class="form-group"><label>বর্তমান পিন</label><input type="password" id="pw-current" class="input" required /></div>
              <div class="form-group"><label>নতুন পিন</label><input type="password" id="pw-new" class="input" minlength="4" required /></div>
              <button type="submit" class="btn btn-primary">আপডেট</button>
            </form>
          </div>
          ${adminUser ? `
            <div class="card">
              <h3>নতুন স্টাফ</h3>
              <form id="create-staff-form">
                <div class="form-group"><label>ইউজারনেম</label><input type="text" id="stf-username" class="input" required /></div>
                <div class="form-group"><label>রোল</label><select id="stf-role" class="select"><option value="staff">Staff</option><option value="admin">Admin</option></select></div>
                <div class="form-group"><label>পিন</label><input type="password" id="stf-pin" class="input" minlength="4" required /></div>
                <button type="submit" class="btn btn-success">তৈরি করুন</button>
              </form>
              <div id="staff-list-host" class="mt-16"></div>
            </div>
          ` : ""}
        </div>
      </div>

      ${adminUser ? `
        <div id="tab-backup" class="tab-panel hidden">
          <div class="card">
            <button type="button" id="export-json-btn" class="btn btn-primary">ব্যাকআপ ডাউনলোড (.json)</button>
            <label class="btn btn-outline" style="cursor:pointer; margin-left:8px;">রিস্টোর <input type="file" id="import-json-file" accept=".json" hidden /></label>
          </div>
        </div>
      ` : ""}
    </div>
  `;

  bindEvents(root);
  renderOrders();
  renderCustomers();
  if (adminUser) { renderServices(); renderStaff(); }
}

function renderOrders() {
  const host = document.getElementById("orders-table-host");
  if (!host) return;
  const adminUser = isAdmin();
  host.innerHTML = `<div class="table-wrap"><table><thead><tr><th>ইনভয়েস</th><th>কাস্টমার</th><th>আইটেম</th><th>বিল/জমা/বাকি</th><th>স্ট্যাটাস</th><th>অ্যাকশন</th></tr></thead><tbody>
    ${getOrders().map((o) => {
      const paid = calcPaidAmount(o), due = calcDueAmount(o);
      return `<tr>
        <td><strong>${escapeHtml(o.invoice)}</strong><br><span class="text-muted">${escapeHtml(o.date)}</span></td>
        <td>${escapeHtml(o.customerName)}<br><span class="text-muted">${escapeHtml(o.phone)}</span></td>
        <td>${escapeHtml(o.serviceName)} ${o.variantName ? `(${escapeHtml(o.variantName)})` : ""}</td>
        <td>মোট: ${formatMoney(o.totalAmount)}<br>জমা: ${formatMoney(paid)}<br><strong class="${due > 0 ? "text-danger" : "text-success"}">বাকি: ${formatMoney(due)}</strong></td>
        <td><select class="select st-sel" data-inv="${escapeHtml(o.invoice)}">${["Pending","Printing","Completed","Delivered"].map((st) => `<option value="${st}" ${o.status===st?"selected":""}>${st}</option>`).join("")}</select></td>
        <td class="flex gap-8 flex-wrap">
          <button type="button" class="btn btn-success btn-sm pay-btn" data-inv="${escapeHtml(o.invoice)}">+পেমেন্ট</button>
          <a href="invoice.html?inv=${encodeURIComponent(o.invoice)}" class="btn btn-outline btn-sm">ক্যাশ মেমো</a>
          ${adminUser ? `<button type="button" class="btn btn-danger btn-sm del-ord" data-inv="${escapeHtml(o.invoice)}">মুছুন</button>` : ""}
        </td>
      </tr>`;
    }).join("")}
  </tbody></table></div>`;

  host.querySelectorAll(".st-sel").forEach((s) => s.addEventListener("change", () => { updateOrderStatus(s.dataset.inv, s.value); renderOrders(); }));
  host.querySelectorAll(".pay-btn").forEach((b) => b.addEventListener("click", () => {
    const amt = Number(prompt("জমার পরিমাণ (৳):"));
    if (!amt || amt <= 0) return;
    addOrderPayment(b.dataset.inv, { date: todayISO(), amount: amt, note: "ড্যাশবোর্ড পেমেন্ট", by: getSession()?.username || "admin" });
    initAdminPage();
  }));
  host.querySelectorAll(".del-ord").forEach((b) => b.addEventListener("click", () => { if (confirm("মুছবেন?")) { deleteOrder(b.dataset.inv); initAdminPage(); } }));
}

function renderCustomers() {
  const host = document.getElementById("customers-table-host");
  if (!host) return;
  host.innerHTML = `<div class="table-wrap"><table><thead><tr><th>নাম</th><th>ফোন</th><th>অর্ডার</th><th>বকেয়া</th></tr></thead><tbody>
    ${getCustomersSummary().map((r) => `<tr><td>${escapeHtml(r.customerName)}</td><td>${escapeHtml(r.phone)}</td><td>${r.orderCount}</td><td class="text-danger fw-bold">${formatMoney(r.dueAmount)}</td></tr>`).join("")}
  </tbody></table></div>`;
}

function renderServices() {
  const host = document.getElementById("services-table-host");
  if (!host) return;
  host.innerHTML = `<div class="table-wrap"><table><thead><tr><th>নাম</th><th>সেকশন</th><th>অবস্থা</th><th>অ্যাকশন</th></tr></thead><tbody>
    ${getServices().map((s) => `<tr>
      <td><strong>${escapeHtml(s.name)}</strong></td>
      <td>${s.section === "social" ? "সোশ্যাল" : "প্রিন্ট"}</td>
      <td><button type="button" class="badge ${s.visible!==false?"badge-success":"badge-warning"} vis-btn" data-id="${escapeHtml(s.id)}" style="border:none;cursor:pointer;">${s.visible!==false?"Visible":"Hidden"}</button></td>
      <td class="flex gap-8"><button type="button" class="btn btn-outline btn-sm edit-srv" data-id="${escapeHtml(s.id)}">এডিট</button><button type="button" class="btn btn-danger btn-sm del-srv" data-id="${escapeHtml(s.id)}">মুছুন</button></td>
    </tr>`).join("")}
  </tbody></table></div>`;

  host.querySelectorAll(".vis-btn").forEach((b) => b.addEventListener("click", () => { toggleServiceVisibility(b.dataset.id); renderServices(); }));
  host.querySelectorAll(".edit-srv").forEach((b) => b.addEventListener("click", () => {
    const s = getServices().find((x) => x.id === b.dataset.id);
    if (!s) return;
    document.getElementById("srv-id").value = s.id;
    document.getElementById("srv-name").value = s.name;
    document.getElementById("srv-section").value = s.section || "print";
    document.getElementById("srv-desc").value = s.description || "";
    document.getElementById("srv-gallery").value = (s.gallery || []).map((g) => `${g.url} | ${g.caption || ""}`).join("\n");
    document.getElementById("srv-variants").value = (s.variants || []).map((v) => `${v.quality}|${v.qty}|${v.unit}|${v.price}|${v.note || ""}`).join("\n");
    document.getElementById("srv-visible").checked = s.visible !== false;
  }));
  host.querySelectorAll(".del-srv").forEach((b) => b.addEventListener("click", () => { if (confirm("মুছবেন?")) { deleteService(b.dataset.id); renderServices(); } }));
}

function renderStaff() {
  const host = document.getElementById("staff-list-host");
  if (!host) return;
  host.innerHTML = `<div class="table-wrap"><table><thead><tr><th>ইউজার</th><th>রোল</th><th>অ্যাকশন</th></tr></thead><tbody>
    ${listStaffAccounts().map((u) => `<tr><td>${escapeHtml(u.username)}</td><td>${escapeHtml(u.role)}</td><td class="flex gap-8"><button type="button" class="btn btn-outline btn-sm t-usr" data-id="${escapeHtml(u.id)}">টগল</button><button type="button" class="btn btn-danger btn-sm d-usr" data-id="${escapeHtml(u.id)}">মুছুন</button></td></tr>`).join("")}
  </tbody></table></div>`;
  host.querySelectorAll(".t-usr").forEach((b) => b.addEventListener("click", () => { toggleUserActive(b.dataset.id); renderStaff(); }));
  host.querySelectorAll(".d-usr").forEach((b) => b.addEventListener("click", () => { deleteUserAccount(b.dataset.id); renderStaff(); }));
}

function bindEvents(root) {
  document.getElementById("admin-logout-btn")?.addEventListener("click", () => { logout(); initAdminPage(); });
  root.querySelectorAll(".tab-btn").forEach((b) => b.addEventListener("click", () => {
    root.querySelectorAll(".tab-btn").forEach((x) => x.classList.remove("active"));
    root.querySelectorAll(".tab-panel").forEach((p) => p.classList.add("hidden"));
    b.classList.add("active");
    document.getElementById(`tab-${b.dataset.tab}`)?.classList.remove("hidden");
  }));

  document.getElementById("ord-phone")?.addEventListener("input", (e) => {
    const info = lookupCustomerByPhone(e.target.value);
    const alertBox = document.getElementById("prev-due-alert");
    if (info.found && info.profile) {
      const n = document.getElementById("ord-name"), em = document.getElementById("ord-email"), ad = document.getElementById("ord-address");
      if (n && !n.value) n.value = info.profile.customerName;
      if (em && !em.value) em.value = info.profile.email;
      if (ad && !ad.value) ad.value = info.profile.address;
    }
    if (alertBox) { alertBox.textContent = info.previousDue > 0 ? `পূর্বের বকেয়া: ${formatMoney(info.previousDue)}` : ""; alertBox.classList.toggle("hidden", !(info.previousDue > 0)); }
  });

  document.getElementById("new-order-form")?.addEventListener("submit", (e) => {
    e.preventDefault();
    createOrder({
      invoice: generateNextInvoiceNumber(),
      phone: document.getElementById("ord-phone").value,
      customerName: document.getElementById("ord-name").value,
      email: document.getElementById("ord-email").value,
      date: document.getElementById("ord-date").value,
      address: document.getElementById("ord-address").value,
      serviceName: document.getElementById("ord-service").value,
      variantName: document.getElementById("ord-variant").value,
      quantity: Number(document.getElementById("ord-qty").value) || 1,
      unitLabel: document.getElementById("ord-unit").value || "পিস",
      totalAmount: Number(document.getElementById("ord-total").value) || 0,
      advanceAmount: Number(document.getElementById("ord-advance").value) || 0,
      createdBy: getSession()?.username || "admin"
    });
    initAdminPage();
  });

  document.getElementById("service-form")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("srv-name").value.trim();
    upsertService({
      id: document.getElementById("srv-id").value || undefined,
      name,
      section: document.getElementById("srv-section").value,
      description: document.getElementById("srv-desc").value,
      gallery: parseGalleryLines(document.getElementById("srv-gallery").value, "custom"),
      variants: parseVariantLines(document.getElementById("srv-variants").value),
      visible: document.getElementById("srv-visible").checked
    });
    e.target.reset();
    document.getElementById("srv-id").value = "";
    renderServices();
  });

  document.getElementById("srv-clear-btn")?.addEventListener("click", () => { document.getElementById("service-form")?.reset(); document.getElementById("srv-id").value = ""; });
  document.getElementById("change-pw-form")?.addEventListener("submit", (e) => { e.preventDefault(); alert(changeOwnPassword(document.getElementById("pw-current").value, document.getElementById("pw-new").value).message); e.target.reset(); });
  document.getElementById("create-staff-form")?.addEventListener("submit", (e) => { e.preventDefault(); alert(createStaffAccount({ username: document.getElementById("stf-username").value, role: document.getElementById("stf-role").value, pin: document.getElementById("stf-pin").value }).message); e.target.reset(); renderStaff(); });

  document.getElementById("export-json-btn")?.addEventListener("click", () => {
    const blob = new Blob([exportAllData()], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = Object.assign(document.createElement("a"), { href: url, download: `bhuiyan-backup-${todayISO()}.json` });
    a.click(); URL.revokeObjectURL(url);
  });

  document.getElementById("import-json-file")?.addEventListener("change", async (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    importAllData(await f.text());
    initAdminPage();
  });
}

function initAdminPage() {
  renderLayout({ hideNavLinks: false });
  const root = document.getElementById("admin-root");
  if (!root) return;
  if (!isStaffOrAdmin()) renderLoginView(root);
  else renderDashboard(root);
}

document.addEventListener("DOMContentLoaded", initAdminPage);
