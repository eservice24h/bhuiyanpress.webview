/* ==========================================================================
   ভূইয়া অফসেট প্রিন্টিং প্রেস (Bhuiyan Offset Printing Press)
   অথেনটিকেশন, রোল গার্ড ও স্টাফ/পাসওয়ার্ড ম্যানেজমেন্ট
   File: assets/js/auth.js
   ========================================================================== */

import { STORAGE_KEYS } from "./storage.js";

const SESSION_KEY = "bhuiyan_press_session";

const DEFAULT_USERS = [
  { id: "u-admin", username: "admin", fullName: "সুপার অ্যাডমিন", role: "admin", pin: "1234", active: true },
  { id: "u-staff1", username: "staff1", fullName: "স্টাফ ১", role: "staff", pin: "2222", active: true }
];

function readUsers() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.USERS);
    if (!raw) {
      localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(DEFAULT_USERS));
      return DEFAULT_USERS;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length ? parsed : DEFAULT_USERS;
  } catch {
    return DEFAULT_USERS;
  }
}

function writeUsers(users) { localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users)); }

export function getSession() {
  try { return JSON.parse(sessionStorage.getItem(SESSION_KEY) || "null"); } catch { return null; }
}

export function login(username, pin) {
  const u = String(username || "").trim().toLowerCase();
  const p = String(pin || "").trim();
  const found = readUsers().find((x) => x.username.toLowerCase() === u && x.pin === p);
  if (!found) return { ok: false, message: "ভুল ইউজারনেম বা পিন।" };
  if (found.active === false) return { ok: false, message: "এই অ্যাকাউন্টটি নিষ্ক্রিয় করা হয়েছে।" };
  const session = { id: found.id, username: found.username, fullName: found.fullName || found.username, role: found.role };
  sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
  return { ok: true, session };
}

export function logout() { sessionStorage.removeItem(SESSION_KEY); }
export function isAdmin() { return getSession()?.role === "admin"; }
export function isStaffOrAdmin() { const r = getSession()?.role; return r === "admin" || r === "staff"; }
export function canPrintCashMemo() { return isStaffOrAdmin(); }

export function requireStaffOrAdminForInvoice() {
  if (!canPrintCashMemo()) window.location.replace("admin.html?next=" + encodeURIComponent(window.location.href));
}

export function listStaffAccounts() {
  return readUsers().map(({ pin, ...safe }) => safe);
}

export function createStaffAccount({ username, fullName, role, pin }) {
  if (!isAdmin()) return { ok: false, message: "শুধুমাত্র অ্যাডমিন নতুন অ্যাকাউন্ট তৈরি করতে পারেন।" };
  const cleanUser = String(username || "").trim();
  const cleanPin = String(pin || "").trim();
  if (!cleanUser || cleanPin.length < 4) return { ok: false, message: "ইউজারনেম এবং কমপক্ষে ৪ অক্ষরের পিন দিন।" };
  const users = readUsers();
  if (users.some((u) => u.username.toLowerCase() === cleanUser.toLowerCase())) return { ok: false, message: "এই ইউজারনেম আগে থেকেই আছে।" };
  users.push({ id: "u-" + Date.now(), username: cleanUser, fullName: String(fullName || cleanUser).trim(), role: role === "admin" ? "admin" : "staff", pin: cleanPin, active: true });
  writeUsers(users);
  return { ok: true, message: "অ্যাকাউন্ট তৈরি হয়েছে।" };
}

export function toggleUserActive(id) {
  if (!isAdmin()) return;
  const session = getSession();
  const users = readUsers().map((u) => (u.id === id && u.id !== session?.id ? { ...u, active: u.active === false } : u));
  writeUsers(users);
}

export function deleteUserAccount(id) {
  if (!isAdmin()) return;
  const session = getSession();
  if (id === session?.id) return;
  writeUsers(readUsers().filter((u) => u.id !== id));
}

export function changeOwnPassword(currentPin, newPin) {
  const session = getSession();
  if (!session) return { ok: false, message: "আগে লগইন করুন।" };
  const cleanNew = String(newPin || "").trim();
  if (cleanNew.length < 4) return { ok: false, message: "নতুন পিন কমপক্ষে ৪ অক্ষরের হতে হবে।" };
  const users = readUsers();
  const idx = users.findIndex((u) => u.id === session.id);
  if (idx === -1 || users[idx].pin !== String(currentPin || "").trim()) return { ok: false, message: "বর্তমান পিন সঠিক নয়।" };
  users[idx].pin = cleanNew;
  writeUsers(users);
  return { ok: true, message: "পিন সফলভাবে পরিবর্তন হয়েছে।" };
}
