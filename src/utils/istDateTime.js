// ============================================================
// istDateTime.js — centralized date/time handling for the HMS.
//
// The application is used in India and the database stores local
// (Asia/Kolkata) timestamps such as "2026-08-10 22:23:34".
//
// We interpret naive DB timestamps as India (IST) wall-clock time and
// format everything in the Asia/Kolkata time zone. No manual
// +5:30 arithmetic is performed anywhere in the app.
// ============================================================

export const IST_TIME_ZONE = "Asia/Kolkata";

/**
 * Interpret a naive database timestamp (LocalDateTime / date string) as IST
 * and return a real JS Date representing that instant.
 *
 * Supported inputs:
 *   2026-08-10T22:23:34
 *   2026-08-10 22:23:34
 *   2026-08-10T22:23
 *   2026-08-10
 */
export function toIST(value) {
  if (value == null || value === "") return null;
  if (value instanceof Date) return value;
  let s = String(value).trim();
  if (!s) return null;
  s = s.replace(" ", "T");
  // Add seconds / time where missing.
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) s += "T00:00:00";
  else if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(s)) s += ":00";
  // Tag as India Standard Time (UTC+05:30). This is a zone tagging, not
  // a manual time shift.
  if (!/Z|[+-]\d{2}:\d{2}$/.test(s)) s += "+05:30";
  const d = new Date(s);
  return Number.isNaN(d.getTime()) ? null : d;
}

/** Date-only check used by date-range building. */
const isISTDateOnly = (s) => /^\d{4}-\d{2}-\d{2}$/.test(s);

/** intl formatter factory pinned to IST. */
function fmtIST(options) {
  return new Intl.DateTimeFormat("en-IN", { ...options, timeZone: IST_TIME_ZONE });
}

/**
 * Format a DB timestamp in a user-friendly Indian format.
 *   formatIST("2026-08-10T22:23:34")      -> "10-Aug-2026, 10:23 pm"
 *   formatIST("2026-08-10T22:23:34", false) -> "10-Aug-2026"
 */
export function formatIST(value, withTime = true) {
  const d = toIST(value);
  if (!d) return "—";
  const parts = fmtIST({
    day: "2-digit",
    month: "short",
    year: "numeric",
    ...(withTime ? { hour: "2-digit", minute: "2-digit", hour12: true } : {}),
  }).formatToParts(d);
  const get = (t) => parts.find((p) => p.type === t)?.value ?? "";
  const time = withTime
    ? `, ${get("hour")}:${get("minute")} ${get("dayPeriod").toLowerCase()}`
    : "";
  const month = get("month").replace(".", "");
  return `${get("day")}-${month}-${get("year")}${time}`;
}

/** YYYY-MM-DD for a DB timestamp (IST calendar date). */
export function toDateKey(value) {
  const d = toIST(value);
  if (!d) return null;
  const parts = fmtIST({
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(d);
  const get = (t) => parts.find((p) => p.type === t)?.value ?? "";
  return `${get("year")}-${get("month")}-${get("day")}`;
}

/** Current calendar date in IST: { y, m, d }. */
function istCalendarNow() {
  const parts = fmtIST({
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());
  const get = (t) => parts.find((p) => p.type === t)?.value ?? "";
  return { y: Number(get("year")), m: Number(get("month")), d: Number(get("day")) };
}

/** Add offset days to an IST calendar date, returning a new {y,m,d}. */
function addDays({ y, m, d }, offset) {
  const dt = new Date(Date.UTC(y, m - 1, d + offset));
  return {
    y: dt.getUTCFullYear(),
    m: dt.getUTCMonth() + 1,
    d: dt.getUTCDate(),
  };
}

const pad = (n) => String(n).padStart(2, "0");

/** Build a YYYY-MM-DD key in IST. */
function keyOf({ y, m, d }) {
  return `${y}-${pad(m)}-${pad(d)}`;
}

/**
 * Compute the inclusive [from, to] IST date range for a report mode.
 *
 * modes: "day" | "week" | "month" | "year" | "range"
 */
export function modeRangeIST(mode, from, to) {
  const today = istCalendarNow();

  switch (mode) {
    case "day": {
      return { from: keyOf(today), to: keyOf(today) };
    }
    case "week": {
      const dow = new Date(Date.UTC(today.y, today.m - 1, today.d)).getUTCDay();
      const daysSinceMonday = (dow + 6) % 7;
      const start = addDays(today, -daysSinceMonday);
      return { from: keyOf(start), to: keyOf(today) };
    }
    case "month": {
      return {
        from: `${today.y}-${pad(today.m)}-01`,
        to: keyOf(today),
      };
    }
    case "year": {
      return {
        from: `${today.y}-01-01`,
        to: keyOf(today),
      };
    }
    case "range":
    default: {
      // If no custom range is provided, default to the current month.
      const f = isISTDateOnly(from || "")
        ? from
        : `${today.y}-${pad(today.m)}-01`;
      const t = isISTDateOnly(to || "") ? to : keyOf(today);
      return { from: f, to: t };
    }
  }
}

/** Human label for a mode pair, e.g. "01-Aug-2026 to 31-Aug-2026". */
export function rangeLabelIST(from, to) {
  if (!from && !to) return "All time";
  return `${formatIST(from, false)} to ${formatIST(to, false)}`;
}