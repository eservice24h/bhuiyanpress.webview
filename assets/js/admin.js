/* ==========================================================================
   ভূইয়া অফসেট প্রিন্টিং প্রেস (Bhuiyan Offset Printing Press)
   অ্যাডমিন ও স্টাফ ড্যাশবোর্ড: অর্ডার, অটো-ফিল, পেমেন্ট, সার্ভিস ও অ্যাকাউন্ট
   File: assets/js/admin.js
   ========================================================================== */

import { renderLayout } from "./layout.js";
import {
  getSession,
  login,
  logout,
  isAdmin,
  isStaffOrAdmin,
  listStaffAccounts,
  createStaffAccount,
  toggleUserActive,
  deleteUserAccount,
  changeOwnPassword
} from "./auth.js";
import {
  getServices,
  upsertService,
  toggleServiceVisibility,
  deleteService,
  getOrders,
  createOrder,
  addOrderPayment,
  updateOrderStatus,
  deleteOrder,
  calcPaidAmount,
  calcDueAmount,
  generateNextInvoiceNumber,
  lookupCustomerByPhone,
  getCustomersSummary,
  exportAllData,
  importAllData
} from "./storage.js";

function escapeHtml(value = "") {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function formatMoney(amount = 0) {
  return `৳ ${Number(amount || 0).toLocaleString("en-BD")}`;
}

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

let activePaymentInvoice = null;

function renderLoginView(root) {
  root.innerHTML = `
    <div class="section">
      <div class="card" style="max-width:440px; margin:24px auto;">
        <h2 style="margin-bottom:6px;">অ্যাডমিন / স্টাফ লগইন</h2>
        <p class="mb-16">অর্ডার, পেমেন্ট, সার্ভিস ও ক্যাশ মেমো প্রিন্ট অ্যাক্সেসের জন্য লগইন করুন।</p>

        <div id="login-error" class="alert alert-danger hidden"></div>

        <form id="admin-login-form">
          <div class="form-group">
            <label for="login-username">ইউজারনেম</label>
            <input type="text" id="login-username" class="input" placeholder="যেমন: admin বা staff1" required autocomplete="username" />
          </div>
          <div class="form-group">
            <label for="login-pin">পিন / পাসওয়ার্ড</label>
            <input type="password" id="login-pin" class="input" placeholder="••••" required autocomplete="current-password" />
          </div>
          <button type="submit" class="btn btn-primary" style="width:100%;">লগইন করুন</button>
        </form>

        <div class="alert alert-info mt-16" style="margin-bottom:0;">
          ডিফল্ট অ্যাডমিন: <strong>admin</strong> / পিন <strong>1234</strong><br />
          ডিফল্ট স্টাফ: <strong>staff1</strong> / পিন <strong>2222</strong>
        </div>
      </div>
    </div>
  `;

  const form = document.getElementById("admin-login-form");
  const errBox = document.getElementById("login-error");

  form?.addEventListener("submit", (e) => {
    e.preventDefault();
    const u = document.getElementById("login-username").value;
    const p = document.getElementById("login-pin").value;
    const res = login(u, p);
    if (!res.ok) {
      errBox.textContent = res.message;
      errBox.classList.remove("hidden");
      return;
    }

    const params = new URLSearchParams(window.location.search);
    const nextUrl = params.get("next");
    if (nextUrl) {
      try {
        const parsed = new URL(nextUrl, window.location.origin);
        if (parsed.origin === window.location.origin) {
          window.location.replace(parsed.href);
          return;
        }
      } catch {
        // fallback to dashboard
      }
    }
    initAdminPage();
  });
}

function computeKpis(orders) {
  let totalBill = 0;
  let totalPaid = 0;
  let totalDue = 0;

  for (const o of orders) {
    const bill = Number(o.totalAmount) || 0;
    const paid = calcPaidAmount(o);
    const due = calcDueAmount(o);
    totalBill += bill;
    totalPaid += paid;
    totalDue += due;
  }

  return { count: orders.length, totalBill, totalPaid, totalDue };
}

function renderDashboard(root) {
  const session = getSession();
  const adminUser = isAdmin();
  const orders = getOrders();
  const services = getServices();
  const kpi = computeKpis(orders);

  root.innerHTML = `
    <div class="section">
      <div class="flex-between flex-wrap mb-16">
        <div>
          <h2 style="margin:0;">অ্যাডমিন ও স্টাফ ড্যাশবোর্ড</h2>
          <div class="text-muted" style="font-size:0.9rem;">
            ব্যবহারকারী: <strong>${escapeHtml(session.fullName || session.username)}</strong>
            <span class="badge badge-primary" style="margin-left:6px;">${escapeHtml(session.role.toUpperCase())}</span>
          </div>
        </div>
        <div class="flex gap-8 flex-wrap">
          <a href="index.html" class="btn btn-outline btn-sm">কাস্টমার সাইট</a>
          <button type="button" id="admin-logout-btn" class="btn btn-danger btn-sm">লগআউট</button>
        </div>
      </div>

      <div class="grid-4 mb-24">
        <div class="kpi-card">
          <div class="kpi-label">মোট অর্ডার</div>
          <div class="kpi-value">${kpi.count}</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">মোট বিল</div>
          <div class="kpi-value">${formatMoney(kpi.totalBill)}</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">মোট জমা</div>
          <div class="kpi-value text-success">${formatMoney(kpi.totalPaid)}</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">মোট বকেয়া</div>
          <div class="kpi-value text-danger">${formatMoney(kpi.totalDue)}</div>
        </div>
      </div>

      <div class="tabs" role="tablist">
        <button type="button" class="tab-btn active" data-tab="orders">অর্ডার ও পেমেন্ট</button>
        <button type="button" class="tab-btn" data-tab="new-order">নতুন অর্ডার</button>
        <button type="button" class="tab-btn" data-tab="customers">কাস্টমার লিস্ট</button>
        ${adminUser ? `<button type="button" class="tab-btn" data-tab="services">সার্ভিস ম্যানেজমেন্ট</button>` : ""}
        <button type="button" class="tab-btn" data-tab="accounts">পাসওয়ার্ড ও স্টাফ</button>
        ${adminUser ? `<button type="button" class="tab-btn" data-tab="backup">ব্যাকআপ / রিস্টোর</button>` : ""}
      </div>

      <div id="tab-orders" class="tab-panel">
        <div class="card mb-16">
          <div class="flex-between flex-wrap gap-12">
            <input type="search" id="order-search" class="input" style="max-width:340px;" placeholder="ইনভয়েস, কাস্টমার বা ফোন দিয়ে খুঁজুন..." />
            <select id="order-status-filter" class="select" style="max-width:200px;">
              <option value="">সব স্ট্যাটাস</option>
              <option value="Pending">পেন্ডিং</option>
              <option value="Printing">প্রিন্টিং চলছে</option>
              <option value="Completed">কমপ্লিট</option>
              <option value="Delivered">ডেলিভারড</option>
            </select>
          </div>
        </div>
        <div id="orders-table-host"></div>
      </div>

      <div id="tab-new-order" class="tab-panel hidden">
        <div class="card" style="max-width:760px;">
          <h3 class="mb-16">নতুন অর্ডার এন্ট্রি</h3>
          <div id="prev-due-alert" class="alert alert-danger hidden"></div>
          <div id="order-feedback" class="alert alert-success hidden"></div>

          <form id="new-order-form">
            <div class="grid-2">
              <div class="form-group">
                <label for="ord-phone">কাস্টমারের মোবাইল নম্বর *</label>
                <input type="tel" id="ord-phone" class="input" placeholder="017XXXXXXXX" required />
              </div>
              <div class="form-group">
                <label for="ord-name">কাস্টমার / প্রতিষ্ঠানের নাম *</label>
                <input type="text" id="ord-name" class="input" required />
              </div>
            </div>

            <div class="grid-2">
              <div class="form-group">
                <label for="ord-email">ইমেইল</label>
                <input type="email" id="ord-email" class="input" placeholder="optional@example.com" />
              </div>
              <div class="form-group">
                <label for="ord-date">তারিখ</label>
                <input type="date" id="ord-date" class="input" value="${todayISO()}" required />
              </div>
            </div>

            <div class="form-group">
              <label for="ord-address">ঠিকানা *</label>
              <input type="text" id="ord-address" class="input" required />
            </div>

            <div class="grid-3">
              <div class="form-group">
                <label for="ord-service">সার্ভিস / প্রোডাক্ট *</label>
                <select id="ord-service" class="select" required>
                  ${services.map((s) => `<option value="${escapeHtml(s.name)}" data-price="${Number(s.price) || 0}">${escapeHtml(s.name)}</option>`).join("")}
                </select>
              </div>
              <div class="form-group">
                <label for="ord-qty">পরিমাণ *</label>
                <input type="number" id="ord-qty" class="input" min="1" value="1" required />
              </div>
              <div class="form-group">
                <label for="ord-unit">ইউনিট</label>
                <input type="text" id="ord-unit" class="input" value="পিস" />
              </div>
            </div>

            <div class="grid-3">
              <div class="form-group">
                <label for="ord-total">মোট বিল (৳) *</label>
                <input type="number" id="ord-total" class="input" min="0" step="1" required />
              </div>
              <div class="form-group">
                <label for="ord-advance">অগ্রিম জমা (৳)</label>
                <input type="number" id="ord-advance" class="input" min="0" step="1" value="0" />
              </div>
              <div class="form-group">
                <label for="ord-invoice">ইনভয়েস নম্বর</label>
                <input type="text" id="ord-invoice" class="input" value="${escapeHtml(generateNextInvoiceNumber())}" />
              </div>
            </div>

            <div class="flex gap-12 flex-wrap">
              <button type="submit" class="btn btn-primary">অর্ডার সেভ করুন</button>
              <button type="reset" class="btn btn-outline" id="reset-order-form">রিসেট</button>
            </div>
          </form>
        </div>
      </div>

      <div id="tab-customers" class="tab-panel hidden">
        <div id="customers-table-host"></div>
      </div>

      ${
        adminUser
          ? `
        <div id="tab-services" class="tab-panel hidden">
          <div class="grid-2" style="align-items:start;">
            <div class="card">
              <h3 class="mb-16">সার্ভিস যোগ / আপডেট</h3>
              <form id="service-form">
                <input type="hidden" id="srv-id" />
                <div class="form-group">
                  <label for="srv-name">সার্ভিসের নাম *</label>
                  <input type="text" id="srv-name" class="input" required />
                </div>
                <div class="grid-2">
                  <div class="form-group">
                    <label for="srv-unit">ইউনিট</label>
                    <input type="text" id="srv-unit" class="input" placeholder="১০০০ পিস" />
                  </div>
                  <div class="form-group">
                    <label for="srv-price">আনুমানিক দর (৳)</label>
                    <input type="number" id="srv-price" class="input" min="0" value="0" />
                  </div>
                </div>
                <div class="form-group">
                  <label for="srv-desc">বিবরণ</label>
                  <textarea id="srv-desc" class="textarea"></textarea>
                </div>
                <div class="form-group">
                  <label class="flex gap-8" style="align-items:center; font-weight:500;">
                    <input type="checkbox" id="srv-visible" checked />
                    কাস্টমার সাইটে দেখান (Visible)
                  </label>
                </div>
                <div class="flex gap-8">
                  <button type="submit" class="btn btn-primary">সেভ করুন</button>
                  <button type="button" id="srv-clear-btn" class="btn btn-outline">নতুন ফর্ম</button>
                </div>
              </form>
            </div>
            <div id="services-table-host"></div>
          </div>
        </div>
      `
          : ""
      }

      <div id="tab-accounts" class="tab-panel hidden">
        <div class="grid-2" style="align-items:start;">
          <div class="card">
            <h3 class="mb-16">নিজের পিন / পাসওয়ার্ড পরিবর্তন</h3>
            <div id="pw-feedback" class="alert hidden"></div>
            <form id="change-pw-form">
              <div class="form-group">
                <label for="pw-current">বর্তমান পিন</label>
                <input type="password" id="pw-current" class="input" required />
              </div>
              <div class="form-group">
                <label for="pw-new">নতুন পিন (কমপক্ষে ৪ অক্ষর)</label>
                <input type="password" id="pw-new" class="input" minlength="4" required />
              </div>
              <button type="submit" class="btn btn-primary">পিন আপডেট করুন</button>
            </form>
          </div>

          ${
            adminUser
              ? `
            <div class="card">
              <h3 class="mb-16">নতুন স্টাফ / অ্যাডমিন অ্যাকাউন্ট</h3>
              <div id="staff-feedback" class="alert hidden"></div>
              <form id="create-staff-form">
                <div class="form-group">
                  <label for="stf-username">ইউজারনেম</label>
                  <input type="text" id="stf-username" class="input" required />
                </div>
                <div class="form-group">
                  <label for="stf-fullname">পূর্ণ নাম</label>
                  <input type="text" id="stf-fullname" class="input" />
                </div>
                <div class="grid-2">
                  <div class="form-group">
                    <label for="stf-role">রোল</label>
                    <select id="stf-role" class="select">
                      <option value="staff">Staff</option>
                      <option value="admin">Admin</option>
                    </select>
                  </div>
                  <div class="form-group">
                    <label for="stf-pin">পিন (৪+ অক্ষর)</label>
                    <input type="password" id="stf-pin" class="input" minlength="4" required />
                  </div>
                </div>
                <button type="submit" class="btn btn-success">অ্যাকাউন্ট তৈরি করুন</button>
              </form>
              <div id="staff-list-host" class="mt-16"></div>
            </div>
          `
              : `<div class="card"><p class="text-muted" style="margin:0;">নতুন স্টাফ অ্যাকাউন্ট তৈরি বা পরিচালনা শুধুমাত্র অ্যাডমিনের জন্য সংরক্ষিত।</p></div>`
          }
        </div>
      </div>

      ${
        adminUser
          ? `
        <div id="tab-backup" class="tab-panel hidden">
          <div class="card" style="max-width:720px;">
            <h3 class="mb-12">JSON ব্যাকআপ ও রিস্টোর</h3>
            <p>সব সার্ভিস, অর্ডার, পেমেন্ট হিস্ট্রি ও প্রিন্ট লগ JSON আকারে ডাউনলোড বা রিস্টোর করুন।</p>
            <div class="flex gap-12 flex-wrap mb-16">
              <button type="button" id="export-json-btn" class="btn btn-primary">ব্যাকআপ ডাউনলোড (.json)</button>
              <label class="btn btn-outline" style="cursor:pointer;">
                রিস্টোর ফাইল নির্বাচন
                <input type="file" id="import-json-file" accept=".json,application/json" hidden />
              </label>
            </div>
            <div id="backup-feedback" class="alert hidden"></div>
          </div>
        </div>
      `
          : ""
      }
    </div>

    <div class="modal-backdrop" id="payment-modal-backdrop" role="dialog" aria-modal="true">
      <div class="modal">
        <div class="modal-header">
          <h3 id="payment-modal-title" style="margin:0;">ধাপে ধাপে পেমেন্ট</h3>
          <button type="button" class="btn btn-outline btn-sm" id="payment-modal-close">✕</button>
        </div>
        <div id="payment-modal-body"></div>
      </div>
    </div>
  `;

  bindDashboardEvents(root);
  renderOrdersTable();
  renderCustomersTable();
  if (adminUser) {
    renderServicesTable();
    renderStaffList();
  }
}

function renderOrdersTable() {
  const host = document.getElementById("orders-table-host");
  if (!host) return;

  const q = (document.getElementById("order-search")?.value || "").trim().toLowerCase();
  const statusFilter = document.getElementById("order-status-filter")?.value || "";
  const adminUser = isAdmin();

  const filtered = getOrders().filter((o) => {
    if (statusFilter && o.status !== statusFilter) return false;
    if (!q) return true;
    return (
      String(o.invoice).toLowerCase().includes(q) ||
      String(o.customerName).toLowerCase().includes(q) ||
      String(o.phone).toLowerCase().includes(q)
    );
  });

  if (!filtered.length) {
    host.innerHTML = `<div class="card"><p class="text-muted" style="margin:0;">কোনো অর্ডার পাওয়া যায়নি।</p></div>`;
    return;
  }

  host.innerHTML = `
    <div class="table-wrap">
      <table>
        <thead>
          <tr>
            <th>ইনভয়েস</th>
            <th>কাস্টমার</th>
            <th>সার্ভিস</th>
            <th>বিল / জমা / বকেয়া</th>
            <th>স্ট্যাটাস</th>
            <th>অ্যাকশন</th>
          </tr>
        </thead>
        <tbody>
          ${filtered
            .map((o) => {
              const paid = calcPaidAmount(o);
              const due = calcDueAmount(o);
              const isPaid = due <= 0 && (Number(o.totalAmount) || 0) > 0;
              return `
                <tr>
                  <td>
                    <div class="fw-bold">${escapeHtml(o.invoice)}</div>
                    <div class="text-muted" style="font-size:0.8rem;">${escapeHtml(o.date)}</div>
                  </td>
                  <td>
                    <div class="fw-bold">${escapeHtml(o.customerName)}</div>
                    <div class="text-muted" style="font-size:0.82rem;">${escapeHtml(o.phone)}</div>
                  </td>
                  <td>
                    <div>${escapeHtml(o.serviceName)}</div>
                    <div class="text-muted" style="font-size:0.82rem;">${escapeHtml(o.quantity)} ${escapeHtml(o.unitLabel || "পিস")}</div>
                  </td>
                  <td>
                    <div>মোট: <strong>${formatMoney(o.totalAmount)}</strong></div>
                    <div class="text-success" style="font-size:0.84rem;">জমা: ${formatMoney(paid)}</div>
                    <div class="${isPaid ? "text-success" : "text-danger"}" style="font-size:0.84rem; font-weight:600;">
                      ${isPaid ? "পরিশোধিত / PAID" : `বাকি: ${formatMoney(due)}`}
                    </div>
                  </td>
                  <td>
                    <select class="select order-status-select" data-invoice="${escapeHtml(o.invoice)}" style="min-width:130px;">
                      ${["Pending", "Printing", "Completed", "Delivered"]
                        .map((st) => `<option value="${st}" ${o.status === st ? "selected" : ""}>${st}</option>`)
                        .join("")}
                    </select>
                  </td>
                  <td>
                    <div class="flex gap-8 flex-wrap">
                      <button type="button" class="btn btn-success btn-sm pay-btn" data-invoice="${escapeHtml(o.invoice)}">পেমেন্ট</button>
                      <a href="invoice.html?inv=${encodeURIComponent(o.invoice)}" class="btn btn-outline btn-sm">ক্যাশ মেমো</a>
                      ${
                        adminUser
                          ? `<button type="button" class="btn btn-danger btn-sm del-order-btn" data-invoice="${escapeHtml(o.invoice)}">মুছুন</button>`
                          : ""
                      }
                    </div>
                  </td>
                </tr>
              `;
            })
            .join("")}
        </tbody>
      </table>
    </div>
  `;

  host.querySelectorAll(".order-status-select").forEach((sel) => {
    sel.addEventListener("change", () => {
      updateOrderStatus(sel.dataset.invoice, sel.value);
      renderOrdersTable();
    });
  });

  host.querySelectorAll(".pay-btn").forEach((btn) => {
    btn.addEventListener("click", () => openPaymentModal(btn.dataset.invoice));
  });

  host.querySelectorAll(".del-order-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (!confirm(`${btn.dataset.invoice} অর্ডারটি মুছে ফেলবেন?`)) return;
      deleteOrder(btn.dataset.invoice);
      renderOrdersTable();
      renderCustomersTable();
    });
  });
}

function openPaymentModal(invoiceNo) {
  const order = getOrders().find((o) => o.invoice === invoiceNo);
  if (!order) return;

  activePaymentInvoice = invoiceNo;
  const paid = calcPaidAmount(order);
  const due = calcDueAmount(order);
  const payments = Array.isArray(order.payments) ? order.payments : [];

  const backdrop = document.getElementById("payment-modal-backdrop");
  const title = document.getElementById("payment-modal-title");
  const body = document.getElementById("payment-modal-body");

  title.textContent = `পেমেন্ট হিস্ট্রি — ${order.invoice}`;
  body.innerHTML = `
    <div class="mb-12">
      <div><strong>কাস্টমার:</strong> ${escapeHtml(order.customerName)} (${escapeHtml(order.phone)})</div>
      <div>
        মোট: <strong>${formatMoney(order.totalAmount)}</strong> |
        জমা: <strong class="text-success">${formatMoney(paid)}</strong> |
        বাকি: <strong class="${due > 0 ? "text-danger" : "text-success"}">${formatMoney(due)}</strong>
      </div>
    </div>

    ${
      due > 0
        ? `
      <form id="add-payment-form" class="mb-16">
        <div class="grid-2">
          <div class="form-group">
            <label for="pay-date">তারিখ</label>
            <input type="date" id="pay-date" class="input" value="${todayISO()}" required />
          </div>
          <div class="form-group">
            <label for="pay-amount">জমার পরিমাণ (৳)</label>
            <input type="number" id="pay-amount" class="input" min="1" max="${due}" value="${due}" required />
          </div>
        </div>
        <div class="form-group">
          <label for="pay-note">নোট</label>
          <input type="text" id="pay-note" class="input" placeholder="যেমন: কিস্তি / ডেলিভারি পেমেন্ট" />
        </div>
        <button type="submit" class="btn btn-success" style="width:100%;">পেমেন্ট যুক্ত করুন</button>
      </form>
    `
        : `<div class="alert alert-success">এই ইনভয়েসের সম্পূর্ণ টাকা পরিশোধিত (PAID)।</div>`
    }

    <h4 style="margin-bottom:8px;">পূর্বের জমার তালিকা</h4>
    ${
      payments.length
        ? `
      <div class="table-wrap">
        <table>
          <thead><tr><th>তারিখ</th><th>পরিমাণ</th><th>নোট</th></tr></thead>
          <tbody>
            ${payments
              .map(
                (p) => `
              <tr>
                <td>${escapeHtml(p.date)}</td>
                <td class="text-success fw-bold">${formatMoney(p.amount)}</td>
                <td>${escapeHtml(p.note || "-")}</td>
              </tr>
            `
              )
              .join("")}
          </tbody>
        </table>
      </div>
    `
        : `<p class="text-muted">কোনো পেমেন্ট রেকর্ড নেই।</p>`
    }
  `;

  backdrop.classList.add("open");

  document.getElementById("add-payment-form")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const session = getSession();
    addOrderPayment(activePaymentInvoice, {
      date: document.getElementById("pay-date").value,
      amount: Number(document.getElementById("pay-amount").value),
      note: document.getElementById("pay-note").value,
      by: session?.username || "admin"
    });
    openPaymentModal(activePaymentInvoice);
    renderOrdersTable();
    renderCustomersTable();
  });
}

function renderCustomersTable() {
  const host = document.getElementById("customers-table-host");
  if (!host) return;

  const rows = getCustomersSummary();
  if (!rows.length) {
    host.innerHTML = `<div class="card"><p class="text-muted" style="margin:0;">কোনো কাস্টমার ডেটা নেই।</p></div>`;
    return;
  }

  host.innerHTML = `
    <div class="table-wrap">
      <table>
        <thead>
          <tr>
            <th>কাস্টমার</th>
            <th>ফোন / ইমেইল</th>
            <th>অর্ডার</th>
            <th>মোট বিল</th>
            <th>জমা</th>
            <th>বকেয়া</th>
          </tr>
        </thead>
        <tbody>
          ${rows
            .map(
              (r) => `
            <tr>
              <td class="fw-bold">${escapeHtml(r.customerName)}</td>
              <td>
                <div>${escapeHtml(r.phone)}</div>
                <div class="text-muted" style="font-size:0.82rem;">${escapeHtml(r.email || "-")}</div>
              </td>
              <td>${r.orderCount}</td>
              <td>${formatMoney(r.totalAmount)}</td>
              <td class="text-success">${formatMoney(r.paidAmount)}</td>
              <td class="${r.dueAmount > 0 ? "text-danger fw-bold" : "text-success"}">${formatMoney(r.dueAmount)}</td>
            </tr>
          `
            )
            .join("")}
        </tbody>
      </table>
    </div>
  `;
}

function renderServicesTable() {
  const host = document.getElementById("services-table-host");
  if (!host) return;

  const services = getServices();
  host.innerHTML = `
    <div class="table-wrap">
      <table>
        <thead>
          <tr>
            <th>সার্ভিস</th>
            <th>দর</th>
            <th>ভিজিবিলিটি</th>
            <th>অ্যাকশন</th>
          </tr>
        </thead>
        <tbody>
          ${services
            .map(
              (s) => `
            <tr>
              <td>
                <div class="fw-bold">${escapeHtml(s.name)}</div>
                <div class="text-muted" style="font-size:0.82rem;">${escapeHtml(s.unit || "")}</div>
              </td>
              <td>${formatMoney(s.price)}</td>
              <td>
                <button type="button" class="badge ${s.visible !== false ? "badge-success" : "badge-warning"} toggle-srv-btn" data-id="${escapeHtml(s.id)}" style="border:none; cursor:pointer;">
                  ${s.visible !== false ? "Visible" : "Hidden"}
                </button>
              </td>
              <td>
                <div class="flex gap-8">
                  <button type="button" class="btn btn-outline btn-sm edit-srv-btn" data-id="${escapeHtml(s.id)}">এডিট</button>
                  <button type="button" class="btn btn-danger btn-sm del-srv-btn" data-id="${escapeHtml(s.id)}">মুছুন</button>
                </div>
              </td>
            </tr>
          `
            )
            .join("")}
        </tbody>
      </table>
    </div>
  `;

  host.querySelectorAll(".toggle-srv-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      toggleServiceVisibility(btn.dataset.id);
      renderServicesTable();
    });
  });

  host.querySelectorAll(".edit-srv-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const srv = getServices().find((x) => x.id === btn.dataset.id);
      if (!srv) return;
      document.getElementById("srv-id").value = srv.id;
      document.getElementById("srv-name").value = srv.name;
      document.getElementById("srv-unit").value = srv.unit || "";
      document.getElementById("srv-price").value = srv.price || 0;
      document.getElementById("srv-desc").value = srv.description || "";
      document.getElementById("srv-visible").checked = srv.visible !== false;
    });
  });

  host.querySelectorAll(".del-srv-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (!confirm("সার্ভিসটি মুছে ফেলবেন?")) return;
      deleteService(btn.dataset.id);
      renderServicesTable();
    });
  });
}

function renderStaffList() {
  const host = document.getElementById("staff-list-host");
  if (!host) return;

  const users = listStaffAccounts();
  host.innerHTML = `
    <div class="table-wrap">
      <table>
        <thead><tr><th>ইউজার</th><th>রোল</th><th>অবস্থা</th><th>অ্যাকশন</th></tr></thead>
        <tbody>
          ${users
            .map(
              (u) => `
            <tr>
              <td>
                <div class="fw-bold">${escapeHtml(u.username)}</div>
                <div class="text-muted" style="font-size:0.8rem;">${escapeHtml(u.fullName || "")}</div>
              </td>
              <td>${escapeHtml(u.role)}</td>
              <td><span class="badge ${u.active !== false ? "badge-success" : "badge-danger"}">${u.active !== false ? "Active" : "Disabled"}</span></td>
              <td>
                <div class="flex gap-8">
                  <button type="button" class="btn btn-outline btn-sm toggle-usr-btn" data-id="${escapeHtml(u.id)}">স্ট্যাটাস</button>
                  <button type="button" class="btn btn-danger btn-sm del-usr-btn" data-id="${escapeHtml(u.id)}">মুছুন</button>
                </div>
              </td>
            </tr>
          `
            )
            .join("")}
        </tbody>
      </table>
    </div>
  `;

  host.querySelectorAll(".toggle-usr-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      toggleUserActive(btn.dataset.id);
      renderStaffList();
    });
  });

  host.querySelectorAll(".del-usr-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (!confirm("এই অ্যাকাউন্টটি মুছে ফেলবেন?")) return;
      deleteUserAccount(btn.dataset.id);
      renderStaffList();
    });
  });
}

function bindDashboardEvents(root) {
  document.getElementById("admin-logout-btn")?.addEventListener("click", () => {
    logout();
    initAdminPage();
  });

  // Tabs
  root.querySelectorAll(".tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      root.querySelectorAll(".tab-btn").forEach((b) => b.classList.remove("active"));
      root.querySelectorAll(".tab-panel").forEach((p) => p.classList.add("hidden"));
      btn.classList.add("active");
      document.getElementById(`tab-${btn.dataset.tab}`)?.classList.remove("hidden");
    });
  });

  // Payment modal close
  const payBackdrop = document.getElementById("payment-modal-backdrop");
  document.getElementById("payment-modal-close")?.addEventListener("click", () => payBackdrop.classList.remove("open"));
  payBackdrop?.addEventListener("click", (e) => {
    if (e.target === payBackdrop) payBackdrop.classList.remove("open");
  });

  // Order filters
  document.getElementById("order-search")?.addEventListener("input", renderOrdersTable);
  document.getElementById("order-status-filter")?.addEventListener("change", renderOrdersTable);

  // Auto-fill & previous due check on phone input
  const phoneInput = document.getElementById("ord-phone");
  const dueAlert = document.getElementById("prev-due-alert");
  phoneInput?.addEventListener("input", () => {
    const info = lookupCustomerByPhone(phoneInput.value);
    if (info.found && info.profile) {
      const nameEl = document.getElementById("ord-name");
      const emailEl = document.getElementById("ord-email");
      const addrEl = document.getElementById("ord-address");
      if (nameEl && !nameEl.value) nameEl.value = info.profile.customerName;
      if (emailEl && !emailEl.value) emailEl.value = info.profile.email;
      if (addrEl && !addrEl.value) addrEl.value = info.profile.address;
    }

    if (info.previousDue > 0) {
      const refs = info.unpaidOrders.map((u) => `${u.invoice} (${formatMoney(u.due)})`).join(", ");
      dueAlert.innerHTML = `<strong>সতর্কতা:</strong> এই কাস্টমারের আগের বকেয়া আছে <strong>${formatMoney(info.previousDue)}</strong> — ${escapeHtml(refs)}`;
      dueAlert.classList.remove("hidden");
    } else {
      dueAlert.classList.add("hidden");
    }
  });

  // New order submit
  document.getElementById("new-order-form")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const session = getSession();
    const created = createOrder({
      phone: document.getElementById("ord-phone").value,
      customerName: document.getElementById("ord-name").value,
      email: document.getElementById("ord-email").value,
      date: document.getElementById("ord-date").value,
      address: document.getElementById("ord-address").value,
      serviceName: document.getElementById("ord-service").value,
      quantity: Number(document.getElementById("ord-qty").value),
      unitLabel: document.getElementById("ord-unit").value,
      totalAmount: Number(document.getElementById("ord-total").value),
      advanceAmount: Number(document.getElementById("ord-advance").value),
      invoice: document.getElementById("ord-invoice").value,
      createdBy: session?.username || "admin"
    });

    const fb = document.getElementById("order-feedback");
    fb.innerHTML = `অর্ডার <strong>${escapeHtml(created.invoice)}</strong> সেভ হয়েছে। <a href="invoice.html?inv=${encodeURIComponent(created.invoice)}">ক্যাশ মেমো দেখুন</a>`;
    fb.classList.remove("hidden");
    dueAlert.classList.add("hidden");

    e.target.reset();
    document.getElementById("ord-date").value = todayISO();
    document.getElementById("ord-invoice").value = generateNextInvoiceNumber();

    renderOrdersTable();
    renderCustomersTable();
    initAdminPage(); // KPI আপডেটের জন্য
  });

  // Service form
  document.getElementById("service-form")?.addEventListener("submit", (e) => {
    e.preventDefault();
    upsertService({
      id: document.getElementById("srv-id").value || undefined,
      name: document.getElementById("srv-name").value,
      unit: document.getElementById("srv-unit").value,
      price: Number(document.getElementById("srv-price").value) || 0,
      description: document.getElementById("srv-desc").value,
      visible: document.getElementById("srv-visible").checked
    });
    e.target.reset();
    document.getElementById("srv-id").value = "";
    document.getElementById("srv-visible").checked = true;
    renderServicesTable();
  });

  document.getElementById("srv-clear-btn")?.addEventListener("click", () => {
    document.getElementById("service-form")?.reset();
    document.getElementById("srv-id").value = "";
    document.getElementById("srv-visible").checked = true;
  });

  // Change password
  document.getElementById("change-pw-form")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const res = changeOwnPassword(
      document.getElementById("pw-current").value,
      document.getElementById("pw-new").value
    );
    const fb = document.getElementById("pw-feedback");
    fb.textContent = res.message;
    fb.className = `alert ${res.ok ? "alert-success" : "alert-danger"}`;
    if (res.ok) e.target.reset();
  });

  // Create staff
  document.getElementById("create-staff-form")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const res = createStaffAccount({
      username: document.getElementById("stf-username").value,
      fullName: document.getElementById("stf-fullname").value,
      role: document.getElementById("stf-role").value,
      pin: document.getElementById("stf-pin").value
    });
    const fb = document.getElementById("staff-feedback");
    fb.textContent = res.message || (res.ok ? "অ্যাকাউন্ট তৈরি হয়েছে।" : "ব্যর্থ হয়েছে।");
    fb.className = `alert ${res.ok ? "alert-success" : "alert-danger"}`;
    if (res.ok) {
      e.target.reset();
      renderStaffList();
    }
  });

  // Backup / Restore
  document.getElementById("export-json-btn")?.addEventListener("click", () => {
    const blob = new Blob([exportAllData()], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `bhuiyan-press-backup-${todayISO()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  });

  document.getElementById("import-json-file")?.addEventListener("change", async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fb = document.getElementById("backup-feedback");
    try {
      const text = await file.text();
      importAllData(text);
      fb.textContent = "ব্যাকআপ সফলভাবে রিস্টোর হয়েছে।";
      fb.className = "alert alert-success";
      initAdminPage();
    } catch {
      fb.textContent = "সঠিক JSON ব্যাকআপ ফাইল নির্বাচন করুন।";
      fb.className = "alert alert-danger";
    }
  });
}

function initAdminPage() {
  renderLayout({ hideNavLinks: false });
  const root = document.getElementById("admin-root");
  if (!root) return;

  if (!isStaffOrAdmin()) {
    renderLoginView(root);
  } else {
    renderDashboard(root);
  }
}

document.addEventListener("DOMContentLoaded", initAdminPage);
