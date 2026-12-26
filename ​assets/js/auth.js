/* ==========================================================================
   ভূইয়া অফসেট প্রিন্টিং প্রেস (Bhuiyan Offset Printing Press)
   অ্যাডমিন ও স্টাফ অথেনটিকেশন, পাসওয়ার্ড ম্যানেজমেন্ট ও রোল গার্ড
   File: assets/js/auth.js
   ========================================================================== */

const USERS_KEY = "bhuiyan_press_users_v1";
const SESSION_KEY = "bhuiyan_press_session_v1";

const DEFAULT_USERS = [
  {
    id: "usr-admin",
    username: "admin",
    fullName: "সুপার অ্যাডমিন",
    role: "admin",
    pin: "1234",
    active: true
  },
  {
    id: "usr-staff-1",
    username: "staff1",
    fullName: "স্টাফ অ্যাকাউন্ট ১",
    role: "staff",
    pin: "2222",
    active: true
  }
];

function readUsers() {
  try {
    const raw = localStorage.getItem(USERS_KEY);
    if (!raw) {
      localStorage.setItem(USERS_KEY, JSON.stringify(DEFAULT_USERS));
      return [...DEFAULT_USERS];
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length ? parsed : [...DEFAULT_USERS];
  } catch {
    return [...DEFAULT_USERS];
  }
}

function writeUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

export function ensureDefaultUsers() {
  readUsers();
}

export function getSession() {
  try {
    return JSON.parse(sessionStorage.getItem(SESSION_KEY) || "null");
  } catch {
    return null;
  }
}

export function login(username, pin) {
  const cleanUser = String(username || "").trim().toLowerCase();
  const cleanPin = String(pin || "").trim();
  const users = readUsers();

  const matched = users.find(
    (u) =>
      u.active !== false &&
      String(u.username).toLowerCase() === cleanUser &&
      String(u.pin) === cleanPin
  );

  if (!matched) {
    return { ok: false, message: "ভুল ইউজারনেম বা পাসওয়ার্ড/পিন।" };
  }

  const session = {
    id: matched.id,
    username: matched.username,
    fullName: matched.fullName || matched.username,
    role: matched.role,
    loggedInAt: new Date().toISOString()
  };

  sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
  return { ok: true, session };
}

export function logout() {
  sessionStorage.removeItem(SESSION_KEY);
}

export function isAdmin() {
  const s = getSession();
  return Boolean(s && s.role === "admin");
}

export function isStaffOrAdmin() {
  const s = getSession();
  return Boolean(s && (s.role === "admin" || s.role === "staff"));
}

export function canPrintCashMemo() {
  return isStaffOrAdmin();
}

export function requireStaffOrAdminForInvoice() {
  if (!canPrintCashMemo()) {
    const next = encodeURIComponent(window.location.href);
    window.location.replace(`admin.html?next=${next}`);
    return false;
  }
  return true;
}

export function listStaffAccounts() {
  return readUsers().map(({ pin, ...safe }) => safe);
}

export function createStaffAccount({ username, fullName, pin, role = "staff" }) {
  const session = getSession();
  if (!session || session.role !== "admin") {
    return { ok: false, message: "শুধুমাত্র অ্যাডমিন নতুন অ্যাকাউন্ট তৈরি করতে পারেন।" };
  }

  const cleanUser = String(username || "").trim().toLowerCase();
  const cleanPin = String(pin || "").trim();
  const cleanRole = role === "admin" ? "admin" : "staff";

  if (!cleanUser || cleanPin.length < 4) {
    return { ok: false, message: "ইউজারনেম এবং অন্তত ৪ ডিজিটের পিন/পাসওয়ার্ড দিন।" };
  }

  const users = readUsers();
  if (users.some((u) => String(u.username).toLowerCase() === cleanUser)) {
    return { ok: false, message: "এই ইউজারনেমটি আগে থেকেই আছে।" };
  }

  const newUser = {
    id: "usr-" + Date.now(),
    username: cleanUser,
    fullName: String(fullName || cleanUser).trim(),
    role: cleanRole,
    pin: cleanPin,
    active: true
  };

  users.push(newUser);
  writeUsers(users);
  return { ok: true, user: { id: newUser.id, username: newUser.username, role: newUser.role } };
}

export function toggleUserActive(userId) {
  const session = getSession();
  if (!session || session.role !== "admin") {
    return { ok: false, message: "শুধুমাত্র অ্যাডমিন স্ট্যাটাস বদলাতে পারেন।" };
  }

  const users = readUsers();
  const target = users.find((u) => u.id === userId);
  if (!target) return { ok: false, message: "অ্যাকাউন্ট পাওয়া যায়নি।" };
  if (target.username === session.username) {
    return { ok: false, message: "নিজের সক্রিয় অ্যাকাউন্ট বন্ধ করা যাবে না।" };
  }

  target.active = target.active === false ? true : false;
  writeUsers(users);
  return { ok: true };
}

export function deleteUserAccount(userId) {
  const session = getSession();
  if (!session || session.role !== "admin") {
    return { ok: false, message: "শুধুমাত্র অ্যাডমিন অ্যাকাউন্ট মুছতে পারেন।" };
  }

  const users = readUsers();
  const target = users.find((u) => u.id === userId);
  if (!target) return { ok: false, message: "অ্যাকাউন্ট পাওয়া যায়নি।" };
  if (target.username === session.username) {
    return { ok: false, message: "নিজের অ্যাকাউন্ট মুছা যাবে না।" };
  }

  writeUsers(users.filter((u) => u.id !== userId));
  return { ok: true };
}

export function changeOwnPassword(currentPin, newPin) {
  const session = getSession();
  if (!session) return { ok: false, message: "আগে লগইন করুন।" };

  const cleanNew = String(newPin || "").trim();
  if (cleanNew.length < 4) {
    return { ok: false, message: "নতুন পাসওয়ার্ড/পিন অন্তত ৪ অক্ষরের হতে হবে।" };
  }

  const users = readUsers();
  const idx = users.findIndex((u) => u.id === session.id);
  if (idx === -1) return { ok: false, message: "ইউজার পাওয়া যায়নি।" };

  if (String(users[idx].pin) !== String(currentPin || "").trim()) {
    return { ok: false, message: "বর্তমান পাসওয়ার্ড/পিন সঠিক নয়।" };
  }

  users[idx].pin = cleanNew;
  writeUsers(users);
  return { ok: true, message: "পাসওয়ার্ড/পিন সফলভাবে পরিবর্তন হয়েছে।" };
}
