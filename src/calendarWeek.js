// ISO 8601 calendar week utilities
// Week 1 is the week containing the first Thursday of the year

/**
 * Get ISO week number for a date
 */
function getISOWeekNumber(date) {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  d.setUTCDate(d.getUTCDate() + 4 - (d.getUTCDay() || 7));
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  return Math.ceil(((d - yearStart) / 86400000 + 1) / 7);
}

/**
 * Get ISO year for a date (may differ from calendar year at year boundaries)
 */
function getISOWeekYear(date) {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  d.setUTCDate(d.getUTCDate() + 4 - (d.getUTCDay() || 7));
  return d.getUTCFullYear();
}

/**
 * Get the calendar week key for a date: "2026-W15"
 */
export function getWeekKey(date = new Date()) {
  const year = getISOWeekYear(date);
  const week = getISOWeekNumber(date);
  return `${year}-W${String(week).padStart(2, "0")}`;
}

/**
 * Get the Monday of a given ISO week
 */
export function getWeekStart(weekKey) {
  const [yearStr, weekStr] = weekKey.split("-W");
  const year = parseInt(yearStr, 10);
  const week = parseInt(weekStr, 10);

  // Jan 4 is always in week 1
  const jan4 = new Date(year, 0, 4);
  const dayOfWeek = jan4.getDay() || 7; // Mon=1 .. Sun=7
  const monday = new Date(jan4);
  monday.setDate(jan4.getDate() - dayOfWeek + 1 + (week - 1) * 7);
  return monday;
}

/**
 * Get the Sunday of a given ISO week
 */
export function getWeekEnd(weekKey) {
  const mon = getWeekStart(weekKey);
  const sun = new Date(mon);
  sun.setDate(mon.getDate() + 6);
  return sun;
}

/**
 * Format a date range for display: "Apr 7–13" or "Dec 29 – Jan 4"
 */
export function formatWeekRange(weekKey) {
  const start = getWeekStart(weekKey);
  const end = getWeekEnd(weekKey);

  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const startMonth = months[start.getMonth()];
  const endMonth = months[end.getMonth()];

  if (startMonth === endMonth) {
    return `${startMonth} ${start.getDate()}–${end.getDate()}`;
  }
  return `${startMonth} ${start.getDate()} – ${endMonth} ${end.getDate()}`;
}

/**
 * Get just the week number from a key: "2026-W15" → 15
 */
export function getWeekNumber(weekKey) {
  return parseInt(weekKey.split("-W")[1], 10);
}

/**
 * Navigate to next/prev week: shift by ±1 week
 */
export function shiftWeek(weekKey, dir) {
  const start = getWeekStart(weekKey);
  start.setDate(start.getDate() + dir * 7);
  return getWeekKey(start);
}

/**
 * Enumerate all week keys between start and end (inclusive)
 */
export function enumerateWeeks(startKey, endKey) {
  const weeks = [];
  let current = startKey;
  // Safety limit of 53 weeks
  for (let i = 0; i < 53 && current <= endKey; i++) {
    weeks.push(current);
    current = shiftWeek(current, 1);
  }
  return weeks;
}

/**
 * Get the week key N weeks ago from a given week
 */
export function weeksAgo(weekKey, n) {
  const start = getWeekStart(weekKey);
  start.setDate(start.getDate() - n * 7);
  return getWeekKey(start);
}

const DOW_KEYS = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];
const DOW_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

/**
 * Get all 7 days of the week with their dow key, date, and label
 * @returns {Array<{ dow: string, date: Date, label: string, isToday: boolean }>}
 */
export function getDaysOfWeek(weekKey) {
  const monday = getWeekStart(weekKey);
  const today = new Date();
  const todayStr = `${today.getFullYear()}-${today.getMonth()}-${today.getDate()}`;
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

  return DOW_KEYS.map((dow, i) => {
    const date = new Date(monday);
    date.setDate(monday.getDate() + i);
    const dateStr = `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
    return {
      dow,
      date,
      dayOfMonth: date.getDate(),
      label: `${months[date.getMonth()]} ${date.getDate()}`,
      dowLabel: DOW_LABELS[i],
      isToday: dateStr === todayStr,
    };
  });
}

/**
 * Get the dow key for a Date object: "mon" through "sun"
 */
export function getDowFromDate(date) {
  const jsDay = date.getDay(); // 0=Sun, 1=Mon, ...
  return DOW_KEYS[jsDay === 0 ? 6 : jsDay - 1];
}
