// ============================================================
// tests/istDateTime.test.mjs
//
// Lightweight assertions for the centralized IST date/time
// utilities. Run with:  node tests/istDateTime.test.mjs
//
// The application is used in India: DB timestamps are naive
// Asia/Kolkata wall-clock times and must render in IST without
// any manual +5:30 arithmetic.
// ============================================================

import { strict as assert } from "node:assert";
import {
  toIST,
  formatIST,
  toDateKey,
  modeRangeIST,
  rangeLabelIST,
} from "../src/utils/istDateTime.js";

let passed = 0;
const check = (name, fn) => {
  fn();
  passed += 1;
  console.log(`ok - ${name}`);
};

// ------------------------------------------------------------
// Basic interpretation of naive DB timestamps as IST
// ------------------------------------------------------------
check("2026-08-10T22:23:34 renders as 10-Aug-2026, 10:23 pm (IST)", () => {
  assert.equal(formatIST("2026-08-10T22:23:34"), "10-Aug-2026, 10:23 pm");
});

check("space format 2026-08-10 22:23:34 is parsed the same", () => {
  assert.equal(formatIST("2026-08-10 22:23:34"), "10-Aug-2026, 10:23 pm");
});

check("date-only values render at 12:00 am", () => {
  assert.equal(formatIST("2026-08-10"), "10-Aug-2026, 12:00 am");
});

check("date-only render omit the time", () => {
  assert.equal(formatIST("2026-08-10T22:23:34", false), "10-Aug-2026");
});

check("toDateKey returns IST calendar date for space format", () => {
  assert.equal(toDateKey("2026-08-10 22:23:34"), "2026-08-10");
});

check("invalid values return fallback", () => {
  assert.equal(formatIST(null), "—");
  assert.equal(formatIST(""), "—");
  assert.equal(formatIST("not-a-date"), "—");
});

check("toIST returns a real Date and preserves the instant", () => {
  const d = toIST("2026-08-10T22:23:34");
  assert.ok(d instanceof Date);
  // 22:23:34 IST  == 16:53:34 UTC
  assert.equal(d.toISOString(), "2026-08-10T16:53:34.000Z");
});

check("boundary: 23:59:59 stays on the same IST day", () => {
  assert.equal(toDateKey("2026-08-10T23:59:59"), "2026-08-10");
});

// ------------------------------------------------------------
// Mode range helpers (relative to the current IST calendar date)
// ------------------------------------------------------------
const istToday = (() => {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());
  const get = (t) => parts.find((p) => p.type === t)?.value ?? "";
  return `${get("year")}-${get("month")}-${get("day")}`;
})();

check("day mode covers today only", () => {
  const r = modeRangeIST("day");
  assert.equal(r.from, istToday);
  assert.equal(r.to, istToday);
});

check("month mode starts on the 1st", () => {
  const r = modeRangeIST("month");
  assert.equal(r.from, `${istToday.slice(0, 7)}-01`);
  assert.equal(r.to, istToday);
});

check("year mode starts on 01-Jan", () => {
  const r = modeRangeIST("year");
  assert.equal(r.from, `${istToday.slice(0, 4)}-01-01`);
  assert.equal(r.to, istToday);
});

check("week mode starts on Monday (IST) and ends today", () => {
  const r = modeRangeIST("week");
  const fmt = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Kolkata",
    weekday: "short",
  });
  const start = toIST(`${r.from}T00:00:00`);
  assert.equal(fmt.format(start), "Mon");
  assert.equal(r.to, istToday);
});

check("range mode returns the custom range", () => {
  const r = modeRangeIST("range", "2026-08-01", "2026-08-15");
  assert.equal(r.from, "2026-08-01");
  assert.equal(r.to, "2026-08-15");
});

// ------------------------------------------------------------
// Labels
// ------------------------------------------------------------
check("rangeLabelIST formats a human-readable period", () => {
  assert.equal(
    rangeLabelIST("2026-08-01", "2026-08-31"),
    "01-Aug-2026 to 31-Aug-2026",
  );
});

console.log(`\nAll ${passed} IST date/time assertions passed.`);