// ============================================================
// reportUtils.js — shared helpers for the Reports module
// (currency, date modes, range filtering, safe field reading)
// ============================================================

// Format a number as INR currency (₹) with 2 decimals.
export const inr = (n) => {
  const num = Number(n);
  if (!Number.isFinite(num)) return "₹0.00";
  return `₹${num.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
};

// Short currency (no decimals) for big totals.
export const inrInt = (n) => {
  const num = Number(n);
  if (!Number.isFinite(num)) return "₹0";
  return `₹${Math.round(num).toLocaleString("en-IN")}`;
};

// Plain numeric string (2 decimals) used for CSV export values.
export const money = (n) => {
  const v = Number(n);
  return Number.isFinite(v) ? v.toFixed(2) : "";
};

// Format an ISO/date string to YYYY-MM-DD (safe).
export const fmtDate = (iso) => {
  if (!iso) return "—";
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? "—" : d.toISOString().slice(0, 10);
};

// Pick a date out of a row, checking the many possible backend field names.
export const rowDate = (row) => {
  if (!row) return null;
  const keys = [
    "createdOn",
    "createdAt",
    "createdDate",
    "date",
    "invoiceDate",
    "billDate",
    "prescriptionDate",
    "testDate",
    "reportDate",
    "visitDate",
    "recordDate",
    "timestamp",
    "updatedAt",
  ];
  for (const k of keys) {
    const v = row[k];
    if (v != null && v !== "") {
      const d = new Date(v);
      if (!Number.isNaN(d.getTime())) return d;
    }
  }
  return null;
};

// Return a comparable date-only string (YYYY-MM-DD) or null.
export const rowDayKey = (row) => {
  const d = rowDate(row);
  return d ? d.toISOString().slice(0, 10) : null;
};

// First present value among candidate keys (number|string|any).
export const pick = (row, ...keys) => {
  for (const k of keys) {
    const v = row?.[k];
    if (v != null && v !== "" && !(typeof v === "number" && Number.isNaN(v))) {
      return v;
    }
  }
  return undefined;
};

// Read a numeric amount from candidate keys (safely).
export const num = (row, ...keys) => {
  const v = pick(row, ...keys);
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
};

// "Created by" — prefer record's own field else the logged in operator.
export const createdBy = (row) => {
  const fromRow = pick(
    row,
    "createdBy",
    "createdByName",
    "cashier",
    "userName",
    "operator",
    "recordedBy",
    "createdByUser",
  );
  if (fromRow != null && String(fromRow).trim() !== "") return String(fromRow);

  // Fallback to the currently signed-in user (set at login).
  const user = localStorage.getItem("username");
  return user || "Unknown";
};

// "Created on" — prefer the row date, else a passed default (usually today).
export const createdOn = (row, fallback = new Date()) => {
  const d = rowDate(row);
  return d ? d.toISOString() : fallback.toISOString();
};

// Mode definitions shared by all report pages.
export const MODES = [
  { value: "day", label: "Today" },
  { value: "week", label: "This Week" },
  { value: "month", label: "This Month" },
  { value: "year", label: "This Year" },
  { value: "range", label: "Date Range" },
];

// Return [start, end] Dates for a given mode + optional custom range.
export function dateRange(mode, from, to) {
  const now = new Date();
  let start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  let end = new Date(now);

  switch (mode) {
    case "week": {
      const dow = (start.getDay() + 6) % 7; // Monday start
      start.setDate(start.getDate() - dow);
      break;
    }
    case "month":
      start.setDate(1);
      break;
    case "year":
      start.setMonth(0, 1);
      break;
    case "range": {
      if (from) start = new Date(`${from}T00:00:00`);
      if (to) end = new Date(`${to}T23:59:59`);
      break;
    }
    case "day":
    default:
      break;
  }

  return { start, end };
}

// Inclusive check: is `d` between start (00:00) and end (23:59)?
export const inRange = (d, start, end) => {
  if (!d || Number.isNaN(d.getTime())) return false;
  const t = d.getTime();
  const s = new Date(start).setHours(0, 0, 0, 0);
  const e = new Date(end).setHours(23, 59, 59, 999);
  return t >= s && t <= e;
};

// Filter a list of rows by the date range.
export const filterRows = (rows, mode, from, to) => {
  const { start, end } = dateRange(mode, from, to);
  return (rows || []).filter((r) => {
    const d = rowDate(r);
    return inRange(d, start, end);
  });
};

// Group filtered rows by a key getter into a map { key -> rows }.
export const groupBy = (rows, keyFn) => {
  const map = {};
  (rows || []).forEach((r) => {
    const k = keyFn(r);
    map[k] = map[k] || [];
    map[k].push(r);
  });
  return map;
};

// Group into an array of { key, label, rows } sorted by key.
export function groupList(map, labelFn) {
  return Object.keys(map)
    .sort()
    .map((k) => ({ key: k, label: labelFn ? labelFn(k) : k, rows: map[k] }));
}

// Month label from YYYY-MM key.
export const monthLabel = (key) => {
  if (!key) return key;
  const [y, m] = key.split("-").map(Number);
  if (!y || !m) return key;
  const names = [
    "Jan", "Feb", "Mar", "Apr", "May", "Jun",
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
  ];
  return `${names[m - 1]} ${y}`;
};

export const orderKeys = [
  "totalAmount",
  "grandTotal",
  "netAmount",
  "amount",
  "netPayable",
  "total",
];
export const subtotalKeys = ["subtotal", "grossAmount", "gross"];
export const discountKeys = ["discount", "discountAmount", "disc"];