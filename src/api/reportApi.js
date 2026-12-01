// ============================================================
// reportApi.js — client for the dedicated Reports REST API
// (backend: /api/reports/...).
//
// Each endpoint returns a ReportPage: { rows, summary, filters,
// totalElements, totalPages, page, size, generatedBy, generatedAt }.
//
// Report rows are business DTOs produced server-side; the frontend
// never loads full database tables to compute reports.
// ============================================================

import api from "../services/api";

// ------------------------------------------------------------------
// Dedicated report endpoints (backend ReportController)
// ------------------------------------------------------------------

export const REPORT_ENDPOINTS = {
  consultations: "/api/reports/consultations",
  revenue: "/api/reports/revenue",
  billing: "/api/reports/billing",
  pharmacySales: "/api/reports/pharmacy-sales",
  labTests: "/api/reports/lab-tests",
  scans: "/api/reports/scans",
  discharges: "/api/reports/discharges",
  inventory: "/api/reports/inventory",
  hrAttendance: "/api/reports/hr/attendance",
  hrLeave: "/api/reports/hr/leave",
  hrPayroll: "/api/reports/hr/payroll",
};

/**
 * Fetch a report page from the backend.
 * @param {string} endpoint one of REPORT_ENDPOINTS
 * @param {object} params from/to/page/size/sortBy/sortDir + report filters
 */
export async function fetchReport(endpoint, params) {
  const res = await api.get(endpoint, { params });
  const body = res?.data || {};
  return {
    rows: Array.isArray(body.rows) ? body.rows : [],
    summary: body.summary || {},
    filters: body.filters || {},
    totalElements: body.totalElements ?? 0,
    totalPages: body.totalPages ?? 0,
    page: body.page ?? 0,
    size: body.size ?? 0,
    generatedBy: body.generatedBy || "",
    generatedAt: body.generatedAt || "",
  };
}

/** Consultation detail (patient + appointment + payments + audit). */
export async function fetchConsultationDetail(appointmentId) {
  const res = await api.get(`/api/reports/consultations/${appointmentId}`);
  return res?.data || null;
}

// ------------------------------------------------------------------
// Legacy in-app aggregation helpers (kept for backward compatibility —
// the new report pages use fetchReport above).
// ------------------------------------------------------------------

import { getBills } from "./billingApi";
import { getLabTests } from "./labTestApi";
import { getPrescriptions } from "./prescriptionApi";
import { getReports as getScanReports } from "./scanReportApi";
import { getPatients } from "./patientApi";

// Unwrap an axios response into a flat array of rows.
const toArray = (res) => {
  if (res == null) return [];
  const raw = res.data ?? res;
  if (Array.isArray(raw)) return raw;
  for (const key of ["data", "list", "items", "records", "results", "bills", "rows"]) {
    if (Array.isArray(raw?.[key])) {
      const inside = raw[key];
      if (inside.length === 1 && !Array.isArray(inside[0]) && Array.isArray(inside[0]?.data)) {
        return inside[0].data;
      }
      return inside;
    }
  }
  if (raw?.data && typeof raw.data === "object" && !Array.isArray(raw.data)) {
    return toArray({ data: raw.data });
  }
  return [];
};

export async function fetchBills() {
  return toArray(await getBills());
}

export async function fetchPharmacySales() {
  try {
    const res = await api.get("/api/pharmacy/bills");
    return toArray(res);
  } catch {
    try {
      const res = await api.get("/api/pharmacy-sales");
      return toArray(res);
    } catch {
      return [];
    }
  }
}

export async function fetchLabTests() {
  return toArray(await getLabTests());
}

export async function fetchPrescriptions() {
  return toArray(await getPrescriptions());
}

export async function fetchScanReports() {
  return toArray(await getScanReports());
}

export async function fetchPatients() {
  return toArray(await getPatients());
}

export async function fetchReportDataset(include) {
  const jobs = {
    bills: fetchBills(),
    pharmacy: fetchPharmacySales(),
    lab: fetchLabTests(),
    prescriptions: fetchPrescriptions(),
    scans: fetchScanReports(),
    patients: fetchPatients(),
  };
  const out = {};
  const keys = include?.length ? include : Object.keys(jobs);
  await Promise.all(
    keys.map(async (k) => {
      try {
        out[k] = await jobs[k];
      } catch (err) {
        console.error(`reportApi: failed to load "${k}"`, err);
        out[k] = [];
      }
    }),
  );
  return out;
}