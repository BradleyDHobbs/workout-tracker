import { USERS, PLANS } from "./plans";

// In production (deployed to CloudFront), the API is at /api/*
// In local dev, set VITE_API_URL to point to API Gateway directly, or omit for localStorage
const API_URL = import.meta.env.VITE_API_URL || (import.meta.env.PROD ? "/api" : "");

function useRemote() {
  return !!API_URL;
}

// ---------- Remote (API Gateway + Lambda) ----------

async function apiFetch(path, options = {}) {
  const res = await fetch(`${API_URL}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`API ${res.status}: ${text}`);
  }
  return res.json();
}

// ---------- Local (localStorage fallback) ----------

function localGet(key) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function localSet(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

// ---------- Public API ----------

export async function fetchUsers() {
  if (useRemote()) {
    return apiFetch("/users");
  }
  return USERS;
}

/**
 * Normalize a plan that may have old `days[]` format to new `workoutTypes[]` format.
 * The API may return plans from S3 seed data that still use `days[]`.
 */
function normalizePlan(plan) {
  if (plan.workoutTypes) return plan;
  if (!plan.days) return plan;

  return {
    ...plan,
    workoutTypes: plan.days.map((day) => {
      const slugId = day.name.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/(^_|_$)/g, "");
      const { number, schedule, ...rest } = day;
      return { ...rest, id: slugId, legacyId: day.id };
    }),
  };
}

export async function fetchPlan(userId) {
  if (useRemote()) {
    const plan = await apiFetch(`/users/${userId}/plan`);
    return normalizePlan(plan);
  }
  return PLANS[userId] || PLANS.brad;
}

export async function fetchMeta(userId) {
  if (useRemote()) {
    return apiFetch(`/users/${userId}/meta`);
  }
  return localGet(`${userId}_meta`) || { currentWeek: 1, version: 2 };
}

export async function saveMeta(userId, meta) {
  if (useRemote()) {
    return apiFetch(`/users/${userId}/meta`, {
      method: "PUT",
      body: JSON.stringify(meta),
    });
  }
  localSet(`${userId}_meta`, meta);
}

export async function fetchWeekData(userId, weekKey) {
  if (useRemote()) {
    return apiFetch(`/users/${userId}/weeks/${weekKey}`);
  }
  return localGet(`${userId}_${weekKey}`);
}

export async function saveWeekData(userId, weekKey, data) {
  if (useRemote()) {
    return apiFetch(`/users/${userId}/weeks/${weekKey}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  }
  localSet(`${userId}_${weekKey}`, data);
}

export async function fetchWeekRange(userId, weekKeys) {
  if (useRemote()) {
    return apiFetch(`/users/${userId}/weeks?keys=${weekKeys.join(",")}`);
  }
  return weekKeys.map((k) => localGet(`${userId}_${k}`));
}

// ---------- AI Chat ----------

function getChatToken() {
  return import.meta.env.VITE_CHAT_TOKEN || "";
}

export async function sendChatMessage(userId, message, context = {}) {
  if (useRemote()) {
    const res = await fetch(`${API_URL}/users/${userId}/chat`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Chat-Token": getChatToken(),
      },
      body: JSON.stringify({ message, context }),
    });
    if (!res.ok) {
      const text = await res.text();
      throw new Error(`Chat API ${res.status}: ${text}`);
    }
    return res.json();
  }
  return { type: "answer", message: "AI chat requires the deployed API. Run `npm run infra:deploy` with API keys to enable." };
}

export async function fetchCustomPlans(userId) {
  if (useRemote()) {
    return apiFetch(`/users/${userId}/custom-plans`);
  }
  return localGet(`${userId}_custom_plans`) || [];
}

// ---------- Migration helper ----------

export async function migrateLocalStorageToRemote(userId) {
  if (!useRemote()) throw new Error("No API URL configured");

  // Find all week keys in localStorage
  const keys = [];
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key.startsWith("week_")) {
      keys.push(key);
    }
  }

  // Upload meta
  const meta = localGet("tracker_meta") || { currentWeek: 1, version: 2 };
  await saveMeta(userId, meta);

  // Upload each week
  for (const key of keys) {
    const weekNum = parseInt(key.replace("week_", ""), 10);
    const data = localGet(key);
    if (data) {
      await saveWeekData(userId, weekNum, data);
    }
  }

  return { migratedWeeks: keys.length };
}
