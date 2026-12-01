import React, { useEffect, useMemo, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Box,
  Paper,
  Stack,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Button,
} from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import PaymentsIcon from "@mui/icons-material/Payments";
import ScienceIcon from "@mui/icons-material/Science";
import EventIcon from "@mui/icons-material/Event";

import ReportToolbar from "../components/reports/ReportToolbar";
import StatCard from "../components/reports/StatCard";
import { fetchReportDataset } from "../api/reportApi";
import {
  inr,
  inrInt,
  fmtDate,
  rowDayKey,
  createdBy,
  num,
  pick,
  filterRows,
  groupBy,
  groupList,
  monthLabel,
} from "../utils/reportUtils";
import { exportCsv, exportPdf } from "../utils/reportExport";

const KINDS = {
  revenue: {
    label: "Revenue Report",
    icon: PaymentsIcon,
    color: "#047857",
    accent: "#d1fae5",
    include: ["bills", "pharmacy"],
  },
  consultations: {
    label: "Consultation / OPD Report",
    icon: EventIcon,
    color: "#1d4ed8",
    accent: "#dbeafe",
    include: ["prescriptions", "patients"],
  },
  lab: {
    label: "Lab Test Report",
    icon: ScienceIcon,
    color: "#0891b2",
    accent: "#cffafe",
    include: ["lab"],
  },
};

const headSx = {
  background: "linear-gradient(90deg,#1E40AF,#3B82F6)",
  "& .MuiTableCell-root": { color: "#fff", fontWeight: 900, whiteSpace: "nowrap" },
};

export default function ReportsHome() {
  const { kind = "revenue" } = useParams();
  const navigate = useNavigate();
  const cfg = KINDS[kind] || KINDS.revenue;

  const [dataset, setDataset] = useState({});
  const [mode, setMode] = useState("month");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    fetchReportDataset(cfg.include).then((d) => {
      if (mounted) {
        setDataset(d);
        setLoading(false);
      }
    });
    return () => {
      mounted = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kind, cfg.include.join(",")]);

  const rows = useMemo(() => {
    const src =
      kind === "revenue"
        ? [...(dataset.bills || []), ...(dataset.pharmacy || [])]
        : kind === "consultations"
          ? [...(dataset.prescriptions || [])]
          : [...(dataset.lab || [])];
    return filterRows(src, mode, from, to);
  }, [dataset, kind, mode, from, to]);

  const handleCsv = () => {
    const cols = columnsFor(kind, rows);
    exportCsv(`${cfg.label}_${Date.now()}`, cols.headers, cols.body);
  };

  const handlePdf = () => {
    const cols = columnsFor(kind, rows);
    exportPdf(cfg.label, cfg.label, cols.headers, cols.body, `Generated ${new Date().toLocaleString()}`);
  };

  return (
    <Box sx={{ p: 2 }}>
      <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 1.5 }}>
        <Button size="small" startIcon={<ArrowBackIcon />} onClick={() => navigate("/reports")}>
          Reports
        </Button>
        <Typography variant="h6" sx={{ fontWeight: 950, color: "#0f172a" }}>
          {cfg.label}
        </Typography>
      </Stack>

      <ReportToolbar
        title={cfg.label}
        mode={mode}
        onModeChange={setMode}
        from={from}
        to={to}
        onFromChange={setFrom}
        onToChange={setTo}
        onExportCsv={handleCsv}
        onExportPdf={handlePdf}
      />

      {loading ? (
        <Paper elevation={0} sx={{ p: 3, textAlign: "center", color: "#64748b", border: "1px solid #dbe4ee", borderRadius: 2 }}>
          Loading…
        </Paper>
      ) : (
        <RenderKind kind={kind} rows={rows} />
      )}
    </Box>
  );
}

function RenderKind({ kind, rows }) {
  if (kind === "revenue") return <RevenueReport rows={rows} />;
  if (kind === "consultations") return <ConsultationReport rows={rows} />;
// ################################################################
// REVENUE REPORT (who took the amount / created by and on)
// ################################################################
function RevenueReport({ rows }) {
  const total = rows.reduce((s, r) => s + num(r, "totalAmount", "grandTotal", "netAmount", "amount", "total"), 0);
  const discount = rows.reduce((s, r) => s + num(r, "discount", "discountAmount", "disc"), 0);

  const byMonth = groupList(groupBy(rows, (r) => (rowDayKey(r) || "unknown").slice(0, 7)), monthLabel);
  const byDay = groupList(groupBy(rows, (r) => rowDayKey(r) || "unknown"));

  return (
    <Stack spacing={2}>
      <Stack direction="row" flexWrap="wrap" useFlexGap sx={{ gap: 1 }}>
        <StatCard label="Total Revenue" value={inrInt(total)} icon={PaymentsIcon} color="#047857" accent="#d1fae5" />
        <StatCard label="Transactions" value={rows.length} color="#1d4ed8" accent="#dbeafe" />
        <StatCard label="Discount Given" value={inrInt(discount)} color="#b45309" accent="#fef3c7" />
        <StatCard label="Avg / Bill" value={rows.length ? inr(total / rows.length) : "—"} color="#0891b2" accent="#cffafe" />
      </Stack>

      <MonthlyTable title="Month-wise Revenue" groups={byMonth} amount />
      <DailySummaryTable title="Day-wise / Date-wise Summary" groups={byDay} amount />
      <DetailTable
        title="Revenue Transactions — Collected By / On"
        headers={["Date", "Invoice / Bill", "Patient / Source", "Amount", "Discount", "Collected By (taken by)", "Collected On"]}
        rows={rows.map((r) => [
          rowDayKey(r) || "—",
          pick(r, "invoiceNumber", "billNumber", "invoiceNo", "visitNumber") || "—",
          pick(r, "patientName", "patient") || pick(r, "type", "source") || "—",
          inr(num(r, "totalAmount", "grandTotal", "netAmount", "amount", "total")),
          inr(num(r, "discount", "discountAmount", "disc")),
          createdBy(r),
          r?.createdOn || r?.createdAt || r?.invoiceDate || rowDayKey(r) || "—",
        ])}
      />
    </Stack>
  );
}
  if (kind === "lab") return <LabReport rows={rows} />;
  return null;
}
// ################################################################
// CONSULTATION / OPD REPORT
// ################################################################
function ConsultationReport({ rows }) {
  const medCount = rows.reduce((s, r) => s + (Array.isArray(r?.items) ? r.items.length : 0), 0);
  const byMonth = groupList(groupBy(rows, (r) => (rowDayKey(r) || "unknown").slice(0, 7)), monthLabel);
  const byDay = groupList(groupBy(rows, (r) => rowDayKey(r) || "unknown"));

  return (
    <Stack spacing={2}>
      <Stack direction="row" flexWrap="wrap" useFlexGap sx={{ gap: 1 }}>
        <StatCard label="Consultations" value={rows.length} icon={EventIcon} color="#1d4ed8" accent="#dbeafe" />
        <StatCard label="Total Medicines" value={medCount} color="#047857" accent="#d1fae5" />
        <StatCard label="With Notes" value={rows.filter((r) => String(r?.notes || "").trim()).length} />
      </Stack>

      <MonthlyTable title="Consultations by Month" groups={byMonth} count />
      <DailySummaryTable title="Consultations by Day" groups={byDay} count />
      <DetailTable
        title="Consultation / Prescription Details"
        headers={["Date", "Patient", "Visit", "Doctor", "Medicines", "Created By", "Created On"]}
        rows={rows.map((r) => [
          rowDayKey(r) || "—",
          pick(r, "patientName", "patient") || "—",
          pick(r, "visitNumber", "visit", "visitId") || "—",
          pick(r, "doctorName", "doctor") || "—",
          Array.isArray(r?.items) ? r.items.length : 0,
          createdBy(r),
          r?.createdOn || r?.createdAt || r?.prescriptionDate || rowDayKey(r) || "—",
        ])}
      />
    </Stack>
  );
}

// ################################################################
// LAB TEST REPORT
// ################################################################
function LabReport({ rows }) {
  const done = rows.filter(
    (r) => String(pick(r, "status", "testStatus", "resultStatus") || "").toUpperCase() === "COMPLETED",
  ).length;
  const abnormal = rows.filter((r) =>
    /abnormal|high|critical/i.test(String(pick(r, "status", "result", "remarks") || "")),
  ).length;
  const byMonth = groupList(groupBy(rows, (r) => (rowDayKey(r) || "unknown").slice(0, 7)), monthLabel);
  const byDay = groupList(groupBy(rows, (r) => rowDayKey(r) || "unknown"));

  return (
    <Stack spacing={2}>
      <Stack direction="row" flexWrap="wrap" useFlexGap sx={{ gap: 1 }}>
        <StatCard label="Tests" value={rows.length} icon={ScienceIcon} color="#0891b2" accent="#cffafe" />
        <StatCard label="Completed" value={done} color="#047857" accent="#d1fae5" />
        <StatCard label="Abnormal / Flag" value={abnormal} color="#b91c1c" accent="#fee2e2" />
      </Stack>

      <MonthlyTable title="Lab Tests by Month" groups={byMonth} count />
      <DailySummaryTable title="Lab Tests by Day" groups={byDay} count />
      <DetailTable
        title="Lab Test Details"
        headers={["Date", "Test", "Patient", "Status", "Created By", "Created On"]}
        rows={rows.map((r) => [
          rowDayKey(r) || "—",
          pick(r, "testName", "labTestName", "name") || "—",
          pick(r, "patientName", "patient") || "—",
          pick(r, "status", "testStatus", "resultStatus") || "—",
          createdBy(r),
          r?.createdOn || r?.createdAt || r?.testDate || r?.reportDate || rowDayKey(r) || "—",
        ])}
      />
    </Stack>
  );
}
// ################################################################
// SHARED TABLE COMPONENTS
// ################################################################
function GroupedTable({ title, groups, amount, count }) {
  const cellValue = (g) => {
    if (count) return g.rows.length;
    const v = g.rows.reduce(
      (s, r) => s + num(r, "totalAmount", "grandTotal", "netAmount", "amount", "total"),
      0,
    );
    return amount ? inrInt(v) : inr(v);
  };
  return (
    <Paper elevation={0} sx={{ border: "1px solid #dbe4ee", borderRadius: 2, overflow: "hidden" }}>
      <Box sx={{ px: 2, py: 1.25, borderBottom: "1px solid #eef2f7" }}>
        <Typography sx={{ fontWeight: 950, color: "#0f172a" }}>{title}</Typography>
      </Box>
      <TableContainer>
        <Table size="small">
          <TableHead sx={headSx}>
            <TableRow>
              <TableCell>Period</TableCell>
              <TableCell>{count ? "Records" : amount ? "Amount" : "Count"}</TableCell>
              <TableCell>Records</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {groups.map((g) => (
              <TableRow key={g.key} hover>
                <TableCell sx={{ fontWeight: 800 }}>{g.label || g.key}</TableCell>
                <TableCell>{cellValue(g)}</TableCell>
                <TableCell>{g.rows.length}</TableCell>
              </TableRow>
            ))}
            {groups.length === 0 && (
              <TableRow>
                <TableCell colSpan={3} sx={{ color: "#64748b", textAlign: "center", py: 3 }}>
                  No data in the selected period.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </Paper>
  );
}

const MonthlyTable = (p) => <GroupedTable {...p} />;
const DailySummaryTable = (p) => <GroupedTable {...p} />;

function DetailTable({ title, headers, rows }) {
  return (
    <Paper elevation={0} sx={{ border: "1px solid #dbe4ee", borderRadius: 2, overflow: "hidden" }}>
      <Box sx={{ px: 2, py: 1.25, borderBottom: "1px solid #eef2f7" }}>
        <Typography sx={{ fontWeight: 950, color: "#0f172a" }}>{title}</Typography>
      </Box>
      <TableContainer sx={{ maxHeight: 520 }}>
        <Table stickyHeader size="small">
          <TableHead sx={headSx}>
            <TableRow>
              {headers.map((h) => (
                <TableCell key={h}>{h}</TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {rows.map((r, i) => (
              <TableRow key={i} hover>
                {r.map((c, j) => (
                  <TableCell key={j}>{c}</TableCell>
                ))}
              </TableRow>
            ))}
            {rows.length === 0 && (
              <TableRow>
                <TableCell colSpan={headers.length} sx={{ textAlign: "center", py: 3, color: "#64748b" }}>
                  No records in the selected period.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </Paper>
  );
}
// -----------------------------------------------------------------
// Export column builder (shared by CSV + PDF) — includes Created By/On
// -----------------------------------------------------------------
function columnsFor(kind, rows) {
  if (kind === "revenue") {
    return {
      headers: ["Date", "Invoice/Bill", "Patient/Source", "Amount", "Discount", "Collected By", "Collected On"],
      body: rows.map((r) => [
        rowDayKey(r) || "-",
        pick(r, "invoiceNumber", "billNumber", "invoiceNo", "visitNumber") || "-",
        pick(r, "patientName", "patient") || pick(r, "type", "source") || "-",
        num(r, "totalAmount", "grandTotal", "netAmount", "amount", "total"),
        num(r, "discount", "discountAmount", "disc"),
        createdBy(r),
        r?.createdOn || r?.createdAt || r?.invoiceDate || rowDayKey(r) || "-",
      ]),
    };
  }
  if (kind === "consultations") {
    return {
      headers: ["Date", "Patient", "Visit", "Doctor", "Medicines", "Created By", "Created On"],
      body: rows.map((r) => [
        rowDayKey(r) || "-",
        pick(r, "patientName", "patient") || "-",
        pick(r, "visitNumber", "visit", "visitId") || "-",
        pick(r, "doctorName", "doctor") || "-",
        Array.isArray(r?.items) ? r.items.length : 0,
        createdBy(r),
        r?.createdOn || r?.createdAt || r?.prescriptionDate || rowDayKey(r) || "-",
      ]),
    };
  }
  return {
    headers: ["Date", "Test", "Patient", "Status", "Created By", "Created On"],
    body: rows.map((r) => [
      rowDayKey(r) || "-",
      pick(r, "testName", "labTestName", "name") || "-",
      pick(r, "patientName", "patient") || "-",
      pick(r, "status", "testStatus", "resultStatus") || "-",
      createdBy(r),
      r?.createdOn || r?.createdAt || r?.testDate || r?.reportDate || rowDayKey(r) || "-",
    ]),
  };
}