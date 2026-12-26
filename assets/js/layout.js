/* ==========================================================================
   ভূইয়া অফসেট প্রিন্টিং প্রেস (Bhuiyan Offset Printing Press)
   কমন হেডার, ৩-লাইন SVG মেনু, সাইড ড্রয়ার, মোডাল ও ফুটার
   File: assets/js/layout.js
   ========================================================================== */

import { getPressInfo } from "./storage.js";
import { getSession, logout } from "./auth.js";

function escapeHtml(value = "") {
  return String(value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

function getCurrentPageName() {
  const file = (window.location.pathname || "").split("/").pop();
  return file || "index.html";
}

function ensureModalsExist() {
  if (document.getElementById("layout-modal-backdrop")) return;
  const info = getPressInfo();
  const backdrop = document.createElement("div");
  backdrop.id = "layout-modal-backdrop";
  backdrop.className = "modal-backdrop";
  backdrop.innerHTML = `
    <div class="modal">
      <div class="modal-header">
        <h3 id="layout-modal-title" style="margin:0;">তথ্য</h3>
        <button type="button" class="btn btn-outline btn-sm" id="layout-modal-close">✕</button>
      </div>
      <div id="layout-modal-body"></div>
    </div>
  `;
  document.body.appendChild(backdrop);

  const closeModal = () => backdrop.classList.remove("open");
  backdrop.addEventListener("click", (e) => { if (e.target === backdrop) closeModal(); });
  backdrop.querySelector("#layout-modal-close")?.addEventListener("click", closeModal);

  window.BhuiyanLayout = {
    openAboutModal() {
      document.getElementById("layout-modal-title").textContent = "আমাদের সম্পর্কে";
      document.getElementById("layout-modal-body").innerHTML = `
        <p style="color:var(--text);"><strong>${escapeHtml(info.name)}</strong> অফসেট প্রিন্টিং, ডিজাইন, কার্ড, সিল ও প্রকাশনা সেবা প্রদান করে।</p>
        <div class="alert alert-info"><strong>ঠিকানা:</strong> ${escapeHtml(info.address)}</div>
      `;
      backdrop.classList.add("open");
    },
    openContactModal() {
      const telHref = "tel:" + String(info.phone).replace(/[^+\d]/g, "");
      document.getElementById("layout-modal-title").textContent = "যোগাযোগ করুন";
      document.getElementById("layout-modal-body").innerHTML = `
        <p style="color:var(--text);"><strong>মোবাইল:</strong> <a href="${escapeHtml(telHref)}">${escapeHtml(info.phone)}</a></p>
        <p style="color:var(--text);"><strong>ইমেইল:</strong> <a href="mailto:${escapeHtml(info.email)}">${escapeHtml(info.email)}</a></p>
        <p style="color:var(--text);"><strong>ঠিকানা:</strong> ${escapeHtml(info.address)}</p>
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
        <a href="index.html" class="brand"><span class="brand-badge">ভ</span><span>${escapeHtml(info.name)}</span></a>
        ${hideNavLinks ? "" : `
          <nav class="header-nav">
            <a href="index.html" class="${page === "index.html" ? "active" : ""}">হোম</a>
            <a href="index.html#services">সার্ভিস</a>
            <a href="index.html#social-design">সোশ্যাল ডিজাইন</a>
            <a href="index.html#track">ট্র্যাক</a>
            <a href="admin.html" class="${page === "admin.html" ? "active" : ""}">অ্যাডমিন</a>
          </nav>
        `}
        <button type="button" class="menu-btn no-print" id="open-drawer-btn" aria-label="মেনু খুলুন">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round">
            <line x1="3" y1="6" x2="21" y2="6"></line><line x1="3" y1="12" x2="21" y2="12"></line><line x1="3" y1="18" x2="21" y2="18"></line>
          </svg>
        </button>
      </div>
    `;
  }

  let overlay = document.getElementById("drawer-overlay") || Object.assign(document.createElement("div"), { id: "drawer-overlay", className: "drawer-overlay no-print" });
  let drawer = document.getElementById("side-drawer") || Object.assign(document.createElement("aside"), { id: "side-drawer", className: "side-drawer no-print" });
  if (!overlay.parentElement) document.body.appendChild(overlay);
  if (!drawer.parentElement) document.body.appendChild(drawer);

  drawer.innerHTML = `
    <div class="drawer-header">
      <div class="fw-bold">${escapeHtml(info.name)}</div>
      <button type="button" class="btn btn-outline btn-sm" id="close-drawer-btn">✕</button>
    </div>
    <div class="drawer-links">
      <a href="index.html">হোম</a>
      <a href="index.html#services">প্রিন্টিং সার্ভিসসমূহ</a>
      <a href="index.html#social-design">সোশ্যাল মিডিয়া ডিজাইন সার্ভিস</a>
      <a href="index.html#track">ইনভয়েস ট্র্যাক</a>
      <button type="button" id="drawer-about-btn">আমাদের সম্পর্কে</button>
      <button type="button" id="drawer-contact-btn">যোগাযোগ</button>
      <a href="admin.html">অ্যাডমিন / স্টাফ প্যানেল</a>
      ${session ? `<button type="button" id="drawer-logout-btn" class="text-danger">লগআউট</button>` : ""}
    </div>
    <div class="drawer-footer">
      <div>${escapeHtml(info.phone)}</div>
      <div>${escapeHtml(info.email)}</div>
    </div>
  `;

  const closeDrawer = () => { overlay.classList.remove("open"); drawer.classList.remove("open"); };
  document.getElementById("open-drawer-btn")?.addEventListener("click", () => { overlay.classList.add("open"); drawer.classList.add("open"); });
  document.getElementById("close-drawer-btn")?.addEventListener("click", closeDrawer);
  overlay.addEventListener("click", closeDrawer);
  drawer.querySelectorAll("a").forEach((a) => a.addEventListener("click", closeDrawer));
  document.getElementById("drawer-about-btn")?.addEventListener("click", () => { closeDrawer(); window.BhuiyanLayout?.openAboutModal(); });
  document.getElementById("drawer-contact-btn")?.addEventListener("click", () => { closeDrawer(); window.BhuiyanLayout?.openContactModal(); });
  document.getElementById("drawer-logout-btn")?.addEventListener("click", () => { logout(); closeDrawer(); window.location.href = "admin.html"; });

  const footerHost = document.getElementById("site-footer");
  if (footerHost) {
    const telHref = "tel:" + String(info.phone).replace(/[^+\d]/g, "");
    footerHost.innerHTML = `
      <div class="container">
        <div class="footer-grid">
          <div><h3>${escapeHtml(info.name)}</h3><p>${escapeHtml(info.address)}</p></div>
          <div><h4>যোগাযোগ</h4><p><a href="${escapeHtml(telHref)}">${escapeHtml(info.phone)}</a></p><p><a href="mailto:${escapeHtml(info.email)}">${escapeHtml(info.email)}</a></p></div>
          <div><h4>লিংক</h4><p><a href="index.html">হোম</a></p><p><a href="admin.html">অ্যাডমিন প্যানেল</a></p></div>
        </div>
        <div class="footer-bottom">© ${new Date().getFullYear()} ${escapeHtml(info.name)}।</div>
      </div>
    `;
  }
}
