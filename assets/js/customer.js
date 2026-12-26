/* ==========================================================================
   ভূইয়া অফসেট প্রিন্টিং প্রেস (Bhuiyan Offset Printing Press)
   কাস্টমার পোর্টাল: সার্ভিস শোকেস ও ইনভয়েস স্ট্যাটাস/বকেয়া ট্র্যাকিং
   File: assets/js/customer.js
   ========================================================================== */

import { renderLayout } from "./layout.js";
import {
  getPressInfo,
  getServices,
  getOrderByInvoice,
  calcPaidAmount,
  calcDueAmount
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

function statusBadge(status) {
  const map = {
    Pending: { label: "পেন্ডিং", cls: "badge-warning" },
    Printing: { label: "প্রিন্টিং চলছে", cls: "badge-primary" },
    Completed: { label: "কমপ্লিট", cls: "badge-success" },
    Delivered: { label: "ডেলিভারড", cls: "badge-success" }
  };
  const item = map[status] || { label: status || "Pending", cls: "badge-primary" };
  return `<span class="badge ${item.cls}">${escapeHtml(item.label)}</span>`;
}

function renderHero() {
  const host = document.getElementById("customer-hero");
  if (!host) return;

  const info = getPressInfo();
  const telHref = "tel:" + String(info.phone).replace(/[^+\d]/g, "");

  host.innerHTML = `
    <div class="hero">
      <span class="badge" style="background:rgba(255,255,255,0.18); color:#fff; margin-bottom:10px;">
        অফসেট প্রিন্টিং ও ডিজাইন সলিউশন
      </span>
      <h1>${escapeHtml(info.name)}</h1>
      <p>
        ভিজিটিং কার্ড, ক্যাশ মেমো, লিফলেট, পোস্টার, বিয়ের কার্ড ও প্যাকেজিংয়ের নির্ভরযোগ্য ঠিকানা।
        ${escapeHtml(info.address)}
      </p>
      <div class="flex flex-wrap gap-12 mt-16">
        <a href="#services" class="btn btn-outline">সার্ভিসসমূহ দেখুন</a>
        <a href="#track" class="btn btn-outline">ইনভয়েস ট্র্যাক করুন</a>
        <a href="${escapeHtml(telHref)}" class="btn btn-outline">কল: ${escapeHtml(info.phone)}</a>
      </div>
    </div>
  `;
}

function renderVisibleServices() {
  const grid = document.getElementById("services-grid");
  if (!grid) return;

  const visibleServices = getServices().filter((s) => s.visible !== false);

  if (!visibleServices.length) {
    grid.innerHTML = `
      <div class="card" style="grid-column:1 / -1;">
        <p class="text-muted" style="margin:0;">বর্তমানে কোনো সার্ভিস প্রকাশ করা হয়নি।</p>
      </div>
    `;
    return;
  }

  grid.innerHTML = visibleServices
    .map(
      (srv) => `
      <div class="card">
        <div class="flex-between mb-12">
          <h3 style="margin:0;">${escapeHtml(srv.name)}</h3>
          <span class="badge badge-primary">${escapeHtml(srv.unit || "ইউনিট")}</span>
        </div>
        <p>${escapeHtml(srv.description || "মানসম্মত অফসেট প্রিন্টিং সেবা।")}</p>
        <div class="flex-between mt-16" style="padding-top:12px; border-top:1px solid var(--border);">
          <div>
            <div class="text-muted" style="font-size:0.8rem;">আনুমানিক দর</div>
            <div class="fw-bold text-success" style="font-size:1.1rem;">${formatMoney(srv.price)}</div>
          </div>
          <button type="button" class="btn btn-outline btn-sm" data-inquiry="${escapeHtml(srv.name)}">
            জিজ্ঞাসা করুন
          </button>
        </div>
      </div>
    `
    )
    .join("");

  grid.querySelectorAll("[data-inquiry]").forEach((btn) => {
    btn.addEventListener("click", () => {
      window.BhuiyanLayout?.openContactModal();
    });
  });
}

function renderTrackResult(order, query) {
  const resultHost = document.getElementById("track-result");
  if (!resultHost) return;

  if (!query) {
    resultHost.innerHTML = "";
    return;
  }

  if (!order) {
    resultHost.innerHTML = `
      <div class="alert alert-danger mt-16">
        <strong>"${escapeHtml(query)}"</strong> নম্বরের কোনো ইনভয়েস পাওয়া যায়নি। সঠিক ইনভয়েস নম্বর লিখে আবার চেষ্টা করুন।
      </div>
    `;
    return;
  }

  const paid = calcPaidAmount(order);
  const due = calcDueAmount(order);
  const isPaid = due <= 0 && (Number(order.totalAmount) || 0) > 0;
  const payments = Array.isArray(order.payments) ? order.payments : [];

  resultHost.innerHTML = `
    <div class="card mt-16">
      <div class="flex-between flex-wrap mb-16" style="padding-bottom:12px; border-bottom:1px solid var(--border);">
        <div>
          <h3 style="margin:0;">ইনভয়েস: ${escapeHtml(order.invoice)}</h3>
          <div class="text-muted" style="font-size:0.88rem;">অর্ডারের তারিখ: ${escapeHtml(order.date)}</div>
        </div>
        <div class="flex gap-8 flex-wrap">
          ${statusBadge(order.status)}
          ${
            isPaid
              ? `<span class="badge badge-success">পরিশোধিত / PAID</span>`
              : `<span class="badge badge-danger">বকেয়া: ${formatMoney(due)}</span>`
          }
        </div>
      </div>

      <div class="grid-2 mb-16">
        <div>
          <div class="text-muted" style="font-size:0.85rem;">কাস্টমার</div>
          <div class="fw-bold">${escapeHtml(order.customerName)}</div>
          <div class="text-muted" style="font-size:0.9rem;">${escapeHtml(order.phone)}</div>
        </div>
        <div>
          <div class="text-muted" style="font-size:0.85rem;">কাজের বিবরণ</div>
          <div class="fw-bold">${escapeHtml(order.serviceName)}</div>
          <div class="text-muted" style="font-size:0.9rem;">পরিমাণ: ${escapeHtml(order.quantity)} ${escapeHtml(order.unitLabel || "পিস")}</div>
        </div>
      </div>

      <div class="grid-3 mb-16">
        <div class="kpi-card">
          <div class="kpi-label">মোট বিল</div>
          <div class="kpi-value">${formatMoney(order.totalAmount)}</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">মোট জমা</div>
          <div class="kpi-value text-success">${formatMoney(paid)}</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">বাকি আছে</div>
          <div class="kpi-value ${due > 0 ? "text-danger" : "text-success"}">${formatMoney(due)}</div>
        </div>
      </div>

      ${
        payments.length
          ? `
        <div>
          <h4 style="margin-bottom:8px;">ধাপে ধাপে জমা হওয়া টাকার বিবরণ</h4>
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>তারিখ</th>
                  <th>পরিমাণ</th>
                  <th>নোট</th>
                </tr>
              </thead>
              <tbody>
                ${payments
                  .map(
                    (p) => `
                  <tr>
                    <td>${escapeHtml(p.date)}</td>
                    <td class="fw-bold text-success">${formatMoney(p.amount)}</td>
                    <td>${escapeHtml(p.note || "-")}</td>
                  </tr>
                `
                  )
                  .join("")}
              </tbody>
            </table>
          </div>
        </div>
      `
          : `<p class="text-muted" style="margin:0;">এখনও কোনো পেমেন্ট রেকর্ড যুক্ত হয়নি।</p>`
      }
    </div>
  `;
}

function bindInvoiceSearch() {
  const form = document.getElementById("track-form");
  const input = document.getElementById("track-input");
  if (!form || !input) return;

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const q = input.value.trim();
    const order = q ? getOrderByInvoice(q) : null;
    renderTrackResult(order, q);
  });
}

document.addEventListener("DOMContentLoaded", () => {
  renderLayout({ hideNavLinks: false });
  renderHero();
  renderVisibleServices();
  bindInvoiceSearch();
});
