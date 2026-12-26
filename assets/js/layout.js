/* ==========================================================================
   ভূইয়া অফসেট প্রিন্টিং প্রেস (Bhuiyan Offset Printing Press)
   কমন হেডার, ৩-লাইন SVG মেনু, সাইড ড্রয়ার, মোডাল ও ফুটার রেন্ডারার
   File: assets/js/layout.js
   ========================================================================== */

import { getPressInfo } from "./storage.js";
import { getSession, logout } from "./auth.js";

function escapeHtml(value = "") {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function getCurrentPageName() {
  const path = window.location.pathname || "";
  const file = path.split("/").pop();
  return file || "index.html";
}

function ensureModalsExist() {
  if (document.getElementById("layout-modal-backdrop")) return;

  const info = getPressInfo();
  const backdrop = document.createElement("div");
  backdrop.id = "layout-modal-backdrop";
  backdrop.className = "modal-backdrop";
  backdrop.setAttribute("role", "dialog");
  backdrop.setAttribute("aria-modal", "true");

  backdrop.innerHTML = `
    <div class="modal" id="layout-modal-box">
      <div class="modal-header">
        <h3 id="layout-modal-title" style="margin:0;">তথ্য</h3>
        <button type="button" class="btn btn-outline btn-sm" id="layout-modal-close" aria-label="বন্ধ করুন">✕</button>
      </div>
      <div id="layout-modal-body"></div>
    </div>
  `;

  document.body.appendChild(backdrop);

  const closeModal = () => backdrop.classList.remove("open");
  backdrop.addEventListener("click", (e) => {
    if (e.target === backdrop) closeModal();
  });
  backdrop.querySelector("#layout-modal-close")?.addEventListener("click", closeModal);

  window.BhuiyanLayout = {
    openAboutModal() {
      document.getElementById("layout-modal-title").textContent = "আমাদের সম্পর্কে";
      document.getElementById("layout-modal-body").innerHTML = `
        <p style="color:var(--text);">
          <strong>${escapeHtml(info.name)}</strong> আধুনিক অফসেট প্রিন্টিং, ডিজাইন, ক্যাশ মেমো, ভিজিটিং কার্ড, লিফলেট, পোস্টার, বিয়ের কার্ড ও প্যাকেজিং সেবা প্রদান করে।
        </p>
        <p>নির্ভুল কালার, সময়মতো ডেলিভারি এবং স্বচ্ছ হিসাব-নিকাশই আমাদের প্রধান অঙ্গীকার।</p>
        <div class="alert alert-info" style="margin-top:12px;">
          <strong>ঠিকানা:</strong> ${escapeHtml(info.address)}
        </div>
      `;
      backdrop.classList.add("open");
    },
    openContactModal() {
      const telHref = "tel:" + String(info.phone).replace(/[^+\d]/g, "");
      document.getElementById("layout-modal-title").textContent = "যোগাযোগ করুন";
      document.getElementById("layout-modal-body").innerHTML = `
        <div class="card" style="box-shadow:none; margin-bottom:12px;">
          <p style="color:var(--text); margin-bottom:8px;"><strong>মোবাইল:</strong> <a href="${escapeHtml(telHref)}">${escapeHtml(info.phone)}</a></p>
          <p style="color:var(--text); margin-bottom:8px;"><strong>ইমেইল:</strong> <a href="mailto:${escapeHtml(info.email)}">${escapeHtml(info.email)}</a></p>
          <p style="color:var(--text); margin-bottom:0;"><strong>ঠিকানা:</strong> ${escapeHtml(info.address)}</p>
        </div>
        <div class="flex gap-8 flex-wrap">
          <a class="btn btn-primary" href="${escapeHtml(telHref)}">কল করুন</a>
          <a class="btn btn-outline" href="mailto:${escapeHtml(info.email)}">ইমেইল পাঠান</a>
        </div>
      `;
      backdrop.classList.add("open");
    },
    closeModal
  };
}

export function renderLayout(options = {}) {
  const { hideNavLinks = false } = options;
  const info = getPressInfo();
  const session = getSession();
  const page = getCurrentPageName();

  ensureModalsExist();

  const headerHost = document.getElementById("site-header");
  if (headerHost) {
    headerHost.innerHTML = `
      <div class="container header-inner">
        <a href="index.html" class="brand">
          <span class="brand-badge">ভ</span>
          <span>${escapeHtml(info.name)}</span>
        </a>

        ${
          hideNavLinks
            ? ""
            : `
          <nav class="header-nav" aria-label="প্রধান মেনু">
            <a href="index.html" class="${page === "index.html" ? "active" : ""}">হোম</a>
            <a href="index.html#services" class="">সার্ভিসসমূহ</a>
            <a href="index.html#track" class="">ইনভয়েস ট্র্যাক</a>
            <a href="admin.html" class="${page === "admin.html" ? "active" : ""}">অ্যাডমিন / স্টাফ</a>
          </nav>
        `
        }

        <button type="button" class="menu-btn no-print" id="open-drawer-btn" aria-label="মেনু খুলুন" aria-expanded="false">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round">
            <line x1="3" y1="6" x2="21" y2="6"></line>
            <line x1="3" y1="12" x2="21" y2="12"></line>
            <line x1="3" y1="18" x2="21" y2="18"></line>
          </svg>
        </button>
      </div>
    `;
  }

  // ড্রয়ার ও ওভারলে তৈরি (একবারই)
  let overlay = document.getElementById("drawer-overlay");
  let drawer = document.getElementById("side-drawer");

  if (!overlay) {
    overlay = document.createElement("div");
    overlay.id = "drawer-overlay";
    overlay.className = "drawer-overlay no-print";
    document.body.appendChild(overlay);
  }

  if (!drawer) {
    drawer = document.createElement("aside");
    drawer.id = "side-drawer";
    drawer.className = "side-drawer no-print";
    drawer.setAttribute("aria-label", "সাইড মেনু");
    document.body.appendChild(drawer);
  }

  drawer.innerHTML = `
    <div class="drawer-header">
      <div>
        <div class="fw-bold">${escapeHtml(info.name)}</div>
        <div class="text-muted" style="font-size:0.82rem;">
          ${session ? `লগইন: ${escapeHtml(session.username)} (${escapeHtml(session.role)})` : "কাস্টমার পোর্টাল"}
        </div>
      </div>
      <button type="button" class="btn btn-outline btn-sm" id="close-drawer-btn" aria-label="মেনু বন্ধ করুন">✕</button>
    </div>

    <div class="drawer-links">
      <a href="index.html">হোম</a>
      <a href="index.html#services">আমাদের সার্ভিসসমূহ</a>
      <a href="index.html#track">ইনভয়েস ট্র্যাক করুন</a>
      <button type="button" id="drawer-about-btn">আমাদের সম্পর্কে</button>
      <button type="button" id="drawer-contact-btn">যোগাযোগ</button>
      <a href="admin.html">অ্যাডমিন / স্টাফ প্যানেল</a>
      ${
        session
          ? `<button type="button" id="drawer-logout-btn" class="text-danger">লগআউট</button>`
          : ""
      }
    </div>

    <div class="drawer-footer">
      <div><strong>ফোন:</strong> ${escapeHtml(info.phone)}</div>
      <div><strong>ইমেইল:</strong> ${escapeHtml(info.email)}</div>
      <div style="margin-top:4px;">${escapeHtml(info.address)}</div>
    </div>
  `;

  const openDrawer = () => {
    overlay.classList.add("open");
    drawer.classList.add("open");
    document.getElementById("open-drawer-btn")?.setAttribute("aria-expanded", "true");
  };

  const closeDrawer = () => {
    overlay.classList.remove("open");
    drawer.classList.remove("open");
    document.getElementById("open-drawer-btn")?.setAttribute("aria-expanded", "false");
  };

  document.getElementById("open-drawer-btn")?.addEventListener("click", openDrawer);
  document.getElementById("close-drawer-btn")?.addEventListener("click", closeDrawer);
  overlay.addEventListener("click", closeDrawer);

  drawer.querySelectorAll("a").forEach((a) => a.addEventListener("click", closeDrawer));
  document.getElementById("drawer-about-btn")?.addEventListener("click", () => {
    closeDrawer();
    window.BhuiyanLayout?.openAboutModal();
  });
  document.getElementById("drawer-contact-btn")?.addEventListener("click", () => {
    closeDrawer();
    window.BhuiyanLayout?.openContactModal();
  });
  document.getElementById("drawer-logout-btn")?.addEventListener("click", () => {
    logout();
    closeDrawer();
    window.location.href = "admin.html";
  });

  const footerHost = document.getElementById("site-footer");
  if (footerHost) {
    const telHref = "tel:" + String(info.phone).replace(/[^+\d]/g, "");
    footerHost.innerHTML = `
      <div class="container">
        <div class="footer-grid">
          <div>
            <h3>${escapeHtml(info.name)}</h3>
            <p>${escapeHtml(info.address)}</p>
          </div>
          <div>
            <h4>যোগাযোগ</h4>
            <p style="margin-bottom:4px;"><a href="${escapeHtml(telHref)}">${escapeHtml(info.phone)}</a></p>
            <p style="margin-bottom:0;"><a href="mailto:${escapeHtml(info.email)}">${escapeHtml(info.email)}</a></p>
          </div>
          <div>
            <h4>দ্রুত লিংক</h4>
            <p style="margin-bottom:4px;"><a href="index.html">কাস্টমার হোম</a></p>
            <p style="margin-bottom:4px;"><a href="index.html#track">ইনভয়েস সার্চ</a></p>
            <p style="margin-bottom:0;"><a href="admin.html">অ্যাডমিন / স্টাফ লগইন</a></p>
          </div>
        </div>
        <div class="footer-bottom">
          © ${new Date().getFullYear()} ${escapeHtml(info.name)}। সর্বস্বত্ব সংরক্ষিত।
        </div>
      </div>
    `;
  }
}
