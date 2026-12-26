/* ==========================================================================
   ভূইয়া অফসেট প্রিন্টিং প্রেস (Bhuiyan Offset Printing Press)
   কাস্টমার পোর্টাল: দাম ছাড়া ১৪ কার্ড, আলাদা সোশ্যাল ডিজাইন, গ্যালারি ও অর্ডার
   File: assets/js/customer.js
   ========================================================================== */

import { renderLayout } from "./layout.js";
import { getPressInfo, getServices, getOrderByInvoice, calcPaidAmount, calcDueAmount, lookupCustomerByPhone, createOrder, generateNextInvoiceNumber } from "./storage.js";

function escapeHtml(v = "") { return String(v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;"); }
function formatMoney(n = 0) { return `৳ ${Number(n || 0).toLocaleString("en-BD")}`; }

function renderHero() {
  const host = document.getElementById("customer-hero");
  if (!host) return;
  const info = getPressInfo();
  const telHref = "tel:" + String(info.phone).replace(/[^+\d]/g, "");
  host.innerHTML = `
    <div class="hero">
      <h1>${escapeHtml(info.name)}</h1>
      <p>${escapeHtml(info.address)}</p>
      <div class="flex flex-wrap gap-12 mt-16">
        <a href="#services" class="btn btn-outline">প্রিন্টিং সার্ভিস</a>
        <a href="#social-design" class="btn btn-outline">সোশ্যাল মিডিয়া ডিজাইন</a>
        <a href="${escapeHtml(telHref)}" class="btn btn-outline">কল: ${escapeHtml(info.phone)}</a>
      </div>
    </div>
  `;
}

function renderCardGrid(hostId, items) {
  const grid = document.getElementById(hostId);
  if (!grid) return;
  if (!items.length) {
    grid.innerHTML = `<div class="card" style="grid-column:1 / -1;"><p class="text-muted" style="margin:0;">বর্তমানে কোনো আইটেম নেই।</p></div>`;
    return;
  }
  grid.innerHTML = items.map((s) => `
    <button type="button" class="card service-card" data-id="${escapeHtml(s.id)}" style="text-align:left; cursor:pointer; width:100%;">
      <h3 style="margin:0 0 6px 0;">${escapeHtml(s.name)}</h3>
      <p style="margin:0;">${escapeHtml(s.description || "")}</p>
    </button>
  `).join("");
  grid.querySelectorAll(".service-card").forEach((el) => el.addEventListener("click", () => openCatalogModal(el.dataset.id)));
}

function renderCatalogSections() {
  const visible = getServices().filter((s) => s.visible !== false);
  renderCardGrid("services-grid", visible.filter((s) => s.section !== "social"));
  renderCardGrid("social-design-grid", visible.filter((s) => s.section === "social"));
}

function ensureCatalogModal() {
  if (document.getElementById("catalog-modal-backdrop")) return;
  const el = document.createElement("div");
  el.id = "catalog-modal-backdrop";
  el.className = "modal-backdrop";
  el.innerHTML = `
    <div class="modal" style="max-width:860px;">
      <div class="modal-header">
        <h3 id="catalog-modal-title" style="margin:0;"></h3>
        <button type="button" class="btn btn-outline btn-sm" id="catalog-modal-close">✕</button>
      </div>
      <div id="catalog-modal-body"></div>
    </div>
  `;
  document.body.appendChild(el);
  const close = () => el.classList.remove("open");
  el.addEventListener("click", (e) => { if (e.target === el) close(); });
  el.querySelector("#catalog-modal-close")?.addEventListener("click", close);
}

function openCatalogModal(serviceId) {
  ensureCatalogModal();
  const srv = getServices().find((s) => s.id === serviceId);
  if (!srv) return;
  const gallery = (Array.isArray(srv.gallery) ? srv.gallery : []).slice(0, 20);
  const variants = Array.isArray(srv.variants) ? srv.variants : [];
  const backdrop = document.getElementById("catalog-modal-backdrop");
  document.getElementById("catalog-modal-title").textContent = srv.name;
  document.getElementById("catalog-modal-body").innerHTML = `
    <p class="mb-16">${escapeHtml(srv.description || "")}</p>
    <div class="mb-16">
      <div class="flex-between mb-12">
        <h4 style="margin:0;">গ্যালারি (${gallery.length}টি ছবি)</h4>
        <span id="lightbox-caption" class="text-muted" style="font-size:0.85rem;">ছবিতে ক্লিক করে বড় করে দেখুন</span>
      </div>
      <div id="lightbox-preview" class="card mb-12 hidden" style="padding:12px; text-align:center;">
        <img id="lightbox-img" src="" alt="" style="max-height:320px; margin:0 auto; border-radius:8px;" />
      </div>
      <div class="gallery-grid">
        ${gallery.map((g, i) => `
          <button type="button" class="gallery-thumb" data-url="${escapeHtml(g.url)}" data-caption="${escapeHtml(g.caption || `#${i + 1}`)}">
            <img src="${escapeHtml(g.url)}" alt="${escapeHtml(g.caption || `ছবি ${i + 1}`)}" onerror="this.style.opacity='0.35'" />
            <div style="font-size:0.72rem; margin-top:4px; color:var(--muted);">#${i + 1}</div>
          </button>
        `).join("")}
      </div>
    </div>
    <h4 style="margin-bottom:8px;">কোয়ালিটি, পিস ও মূল্য</h4>
    <div class="table-wrap">
      <table>
        <thead><tr><th>কোয়ালিটি</th><th>পিস / পরিমাণ</th><th>মূল্য</th><th>অর্ডার</th></tr></thead>
        <tbody>
          ${variants.length ? variants.map((v) => `
            <tr>
              <td><div class="fw-bold">${escapeHtml(v.quality)}</div><div class="text-muted" style="font-size:0.8rem;">${escapeHtml(v.note || "")}</div></td>
              <td>${escapeHtml(v.qty)} ${escapeHtml(v.unit || "পিস")}</td>
              <td class="fw-bold text-success">${formatMoney(v.price)}</td>
              <td><button type="button" class="btn btn-primary btn-sm order-now-btn" data-service="${escapeHtml(srv.name)}" data-variant="${escapeHtml(v.quality)}" data-qty="${escapeHtml(v.qty)}" data-unit="${escapeHtml(v.unit || "পিস)}" data-price="${escapeHtml(v.price)}">অর্ডার নাও</button></td>
            </tr>
          `).join("") : `<tr><td colspan="4" class="text-muted">ভ্যারিয়েন্ট সেট করা হয়নি।</td></tr>`}
        </tbody>
      </table>
    </div>
  `;
  backdrop.classList.add("open");

  backdrop.querySelectorAll(".gallery-thumb").forEach((t) => t.addEventListener("click", () => {
    document.getElementById("lightbox-img").src = t.dataset.url;
    document.getElementById("lightbox-caption").textContent = t.dataset.caption;
    document.getElementById("lightbox-preview").classList.remove("hidden");
  }));

  backdrop.querySelectorAll(".order-now-btn").forEach((btn) => btn.addEventListener("click", () => {
    backdrop.classList.remove("open");
    const srvSel = document.getElementById("cust-ord-service");
    if (srvSel) srvSel.value = btn.dataset.service;
    document.getElementById("cust-ord-variant").value = btn.dataset.variant || "";
    document.getElementById("cust-ord-qty").value = btn.dataset.qty || 1;
    document.getElementById("cust-ord-unit").value = btn.dataset.unit || "পিস";
    document.getElementById("cust-ord-total").value = btn.dataset.price || 0;
    document.getElementById("order-section")?.scrollIntoView({ behavior: "smooth" });
  }));
}

function bindOrderForm() {
  const form = document.getElementById("customer-order-form");
  const srvSel = document.getElementById("cust-ord-service");
  if (!form || !srvSel) return;
  const visible = getServices().filter((s) => s.visible !== false);
  srvSel.innerHTML = visible.map((s) => `<option value="${escapeHtml(s.name)}">${escapeHtml(s.name)}</option>`).join("");

  document.getElementById("cust-ord-phone")?.addEventListener("input", (e) => {
    const info = lookupCustomerByPhone(e.target.value);
    const dueAlert = document.getElementById("cust-prev-due-alert");
    if (info.found && info.profile) {
      const n = document.getElementById("cust-ord-name");
      const em = document.getElementById("cust-ord-email");
      const ad = document.getElementById("cust-ord-address");
      if (n && !n.value) n.value = info.profile.customerName;
      if (em && !em.value) em.value = info.profile.email;
      if (ad && !ad.value) ad.value = info.profile.address;
    }
    if (dueAlert) {
      dueAlert.textContent = info.previousDue > 0 ? `পূর্বের বকেয়া সতর্কতা: ${formatMoney(info.previousDue)}` : "";
      dueAlert.classList.toggle("hidden", !(info.previousDue > 0));
    }
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const created = createOrder({
      invoice: generateNextInvoiceNumber(),
      phone: document.getElementById("cust-ord-phone").value,
      customerName: document.getElementById("cust-ord-name").value,
      email: document.getElementById("cust-ord-email").value,
      address: document.getElementById("cust-ord-address").value,
      serviceName: srvSel.value,
      variantName: document.getElementById("cust-ord-variant").value,
      quantity: Number(document.getElementById("cust-ord-qty").value) || 1,
      unitLabel: document.getElementById("cust-ord-unit").value || "পিস",
      totalAmount: Number(document.getElementById("cust-ord-total").value) || 0,
      advanceAmount: 0,
      status: "Pending",
      createdBy: "customer"
    });
    const fb = document.getElementById("cust-order-feedback");
    if (fb) { fb.innerHTML = `অর্ডার রিকোয়েস্ট গৃহীত হয়েছে। ইনভয়েস: <strong>${escapeHtml(created.invoice)}</strong>`; fb.classList.remove("hidden"); }
    form.reset();
  });
}

function bindInvoiceSearch() {
  const form = document.getElementById("track-form");
  const host = document.getElementById("track-result");
  if (!form || !host) return;
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const q = document.getElementById("track-input").value.trim();
    const order = q ? getOrderByInvoice(q) : null;
    if (!order) { host.innerHTML = `<div class="alert alert-danger mt-16">"${escapeHtml(q)}" পাওয়া যায়নি।</div>`; return; }
    const paid = calcPaidAmount(order);
    const due = calcDueAmount(order);
    host.innerHTML = `<div class="card mt-16"><strong>${escapeHtml(order.invoice)}</strong> — ${escapeHtml(order.customerName)} | মোট: ${formatMoney(order.totalAmount)} | জমা: ${formatMoney(paid)} | বাকি: ${formatMoney(due)} | স্ট্যাটাস: ${escapeHtml(order.status)}</div>`;
  });
}

document.addEventListener("DOMContentLoaded", () => {
  renderLayout({ hideNavLinks: false });
  renderHero();
  renderCatalogSections();
  bindOrderForm();
  bindInvoiceSearch();
});
