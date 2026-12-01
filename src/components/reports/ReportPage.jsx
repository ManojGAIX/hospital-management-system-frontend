import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Box,
  Paper,
  Stack,
  Typography,
  Button,
  Tab,
  Tabs,
  TextField,
  MenuItem,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  Chip,
  CircularProgress,
} from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import RefreshIcon from "@mui/icons-material/Refresh";
import FileDownloadIcon from "@mui/icons-material/FileDownload";
import PictureAsPdfIcon from "@mui/icons-material/PictureAsPdf";
import PrintIcon from "@mui/icons-material/Print";

import { fetchReport } from "../../api/reportApi";
import { MODES, inr, money } from "../../utils/reportUtils";
import { modeRangeIST, rangeLabelIST } from "../../utils/istDateTime";
import { exportCsv, exportReportPdf } from "../../utils/reportExport";

// ------------------------------------------------------------------
// ReportPage — config-driven professional report screen
// ------------------------------------------------------------------

export default function ReportPage({
  title,
  subtitle = "",
  color = "#1d4ed8",
  endpoint,
  columns = [],
  summary = [], // [{ key, label, format: "money"|"count"|"text"|"chips" }]
  filters = [], // [{ key, label }]
  landscape = false,
  dateFilter = true,
  onRowClick,
  defaultPageSize = 20,
}) {
  const navigate = useNavigate();
  const [mode, setMode] = useState("month");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [extra, setExtra] = useState({});
  const [data, setData] = useState(null);
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(defaultPageSize);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const changeMode = (m) => {
    setMode(m);
    setPage(0);
  };

  const setFilter = (key, value) => {
    setExtra((prev) => ({ ...prev, [key]: value || undefined }));
    setPage(0);
  };

  const load = useCallback(() => {
    // Defer to a microtask so no setState runs synchronously inside the effect.
    return Promise.resolve().then(async () => {
      setLoading(true);
      setError("");
      const params = { page, size, sortBy: "date", sortDir: "desc" };
      if (dateFilter) {
        const range = modeRangeIST(mode, from, to);
        params.from = range.from;
        params.to = range.to;
      }
      Object.entries(extra).forEach(([k, v]) => {
        if (v) params[k] = v;
      });
      try {
        const res = await fetchReport(endpoint, params);
        setData(res);
      } catch (err) {
        setData(null);
        setError(err?.response?.data?.message || "Failed to load report data.");
      } finally {
        setLoading(false);
      }
    });
  }, [endpoint, mode, from, to, extra, page, size, dateFilter]);

  useEffect(() => {
    load();
  }, [load]);

  const rows = data?.rows || [];
  const generatedBy = data?.generatedBy || localStorage.getItem("username") || "";
  const generatedAt = data?.generatedAt || "";

  const computedRange = dateFilter ? modeRangeIST(mode, from, to) : null;
  const rangeLabel = dateFilter
    ? `${MODES.find((m) => m.value === mode)?.label || ""} • ${rangeLabelIST(computedRange.from, computedRange.to)}`
    : "Current snapshot";

  const summaryCards = summary
    .map((s) => {
      const value = data?.summary?.[s.key];
      if (value === undefined || value === null) return null;
      if (s.format === "chips") {
        const map = value;
        const chips = Object.entries(map || {}).map(([k, v]) => `${k}: ${v}`);
        return { ...s, chips, value: "" };
      }
      return {
        ...s,
        value:
          s.format === "money"
            ? inr(value)
            : s.format === "count"
              ? Number(value).toLocaleString("en-IN")
              : String(value),
      };
    })
    .filter(Boolean);

  const cellOf = (col, row, out) => {
    if (out === "table") {
      if (col.money) return inr(row[col.key]);
      if (col.render) return col.render(row);
      const v = row[col.key];
      return v == null || v === "" ? "—" : String(v);
    }
    // "csv" (plain values) or "pdf" (formatted currency)
    if (col.csv) return col.csv(row);
    if (col.money) return out === "pdf" ? inr(row[col.key]) : money(row[col.key]);
    if (col.render) {
      const v = col.render(row);
      return typeof v === "string" || typeof v === "number" ? String(v) : row[col.key] ?? "";
    }
    return row[col.key] ?? "";
  };

  const csvHeaders = columns.map((c) => c.label);
  const csvBody = rows.map((r) => columns.map((c) => cellOf(c, r, "csv")));
  const pdfBody = rows.map((r) => columns.map((c) => cellOf(c, r, "pdf")));
  const totalsRow = columns.map((c) =>
    c.totalKey && data?.summary ? inr(data.summary[c.totalKey]) : "",
  );

  const fileBase = title.replace(/[^A-Za-z0-9]+/g, "_");

  const handleCsv = () => {
    exportCsv(`${fileBase}_${rangeLabel.replace(/[^A-Za-z0-9]+/g, "_")}`, csvHeaders, csvBody);
  };

  const handlePdf = () => {
    exportReportPdf(
      {
        title,
        subtitle,
        rangeLabel,
        summary: summaryCards.map((c) => ({ label: c.label, value: c.value || c.chips?.join(", ") || "" })),
        headers: csvHeaders,
        body: pdfBody,
        totals: totalsRow.some((v) => v !== "") ? totalsRow : undefined,
        generatedBy,
        generatedAt,
        landscape,
      },
      fileBase,
    );
  };

  const displayGeneratedBy =
    generatedBy && generatedBy !== "anonymousUser"
      ? generatedBy
      : localStorage.getItem("username") || "Staff";
  const hasExtraFilters = Object.values(extra).some((v) => Boolean(v));

  return (
    <Box sx={{ p: { xs: 1.5, sm: 2 } }} className="report-page">
      {/* Breadcrumb */}
      <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 1.5, flexWrap: "wrap", useFlexGap: true }}>
        <Button
          size="small"
          variant="outlined"
          startIcon={<ArrowBackIcon fontSize="small" />}
          onClick={() => navigate("/reports")}
          sx={{
            borderRadius: "10px",
            textTransform: "none",
            fontWeight: 600,
            borderColor: "#cbd5e1",
            color: "#334155",
          }}
        >
          Back to Reports
        </Button>
      </Stack>

      {/* Toolbar */}
      <Paper
        elevation={0}
        className="report-toolbar no-print"
        sx={{ borderRadius: "16px", border: "1px solid #dbe4ee", mb: 2.5, overflow: "hidden" }}
      >
        <Box
          sx={{
            background: `linear-gradient(90deg, ${color}, ${color}cc)`,
            px: { xs: 2, sm: 2.5 },
            py: 2,
          }}
        >
          <Stack
            direction={{ xs: "column", lg: "row" }}
            justifyContent="space-between"
            alignItems={{ xs: "stretch", lg: "center" }}
            spacing={1.75}
          >
            <Box sx={{ minWidth: 0 }}>
              <Typography variant="h6" sx={{ fontWeight: 700, color: "#fff", lineHeight: 1.25 }}>
                {title}
              </Typography>
              <Typography variant="body2" sx={{ fontWeight: 500, color: "rgba(255,255,255,0.88)", mt: 0.25 }}>
                {subtitle}
              </Typography>
              <Typography variant="caption" sx={{ fontWeight: 500, color: "rgba(255,255,255,0.78)", display: "block", mt: 0.5 }}>
                Generated By: {displayGeneratedBy} &nbsp;•&nbsp; Generated At: {generatedAt || "—"}
              </Typography>
            </Box>
            <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap alignItems="center" sx={{ flexShrink: 0 }}>
              <Button
                size="small"
                variant="contained"
                startIcon={<RefreshIcon fontSize="small" />}
                sx={{
                  bgcolor: "#fff",
                  color,
                  fontWeight: 700,
                  borderRadius: "10px",
                  textTransform: "none",
                  whiteSpace: "nowrap",
                  height: 36,
                  px: 1.75,
                  "&:hover": { bgcolor: "rgba(255,255,255,0.92)" },
                }}
                onClick={load}
                disabled={loading}
              >
                {loading ? "Loading…" : "Refresh"}
              </Button>
              <Button
                size="small"
                variant="outlined"
                startIcon={<FileDownloadIcon fontSize="small" />}
                sx={{
                  borderColor: "rgba(255,255,255,0.75)",
                  color: "#fff",
                  fontWeight: 600,
                  borderRadius: "10px",
                  textTransform: "none",
                  whiteSpace: "nowrap",
                  height: 36,
                  px: 1.75,
                  "&:hover": { borderColor: "#fff", bgcolor: "rgba(255,255,255,0.12)" },
                }}
                onClick={handleCsv}
              >
                Export CSV
              </Button>
              <Button
                size="small"
                variant="outlined"
                startIcon={<PictureAsPdfIcon fontSize="small" />}
                sx={{
                  borderColor: "rgba(255,255,255,0.75)",
                  color: "#fff",
                  fontWeight: 600,
                  borderRadius: "10px",
                  textTransform: "none",
                  whiteSpace: "nowrap",
                  height: 36,
                  px: 1.75,
                  "&:hover": { borderColor: "#fff", bgcolor: "rgba(255,255,255,0.12)" },
                }}
                onClick={handlePdf}
              >
                Export PDF
              </Button>
              <Button
                size="small"
                variant="outlined"
                startIcon={<PrintIcon fontSize="small" />}
                sx={{
                  borderColor: "rgba(255,255,255,0.75)",
                  color: "#fff",
                  fontWeight: 600,
                  borderRadius: "10px",
                  textTransform: "none",
                  whiteSpace: "nowrap",
                  height: 36,
                  px: 1.75,
                  "&:hover": { borderColor: "#fff", bgcolor: "rgba(255,255,255,0.12)" },
                }}
                onClick={() => window.print()}
              >
                Print
              </Button>
            </Stack>
          </Stack>
        </Box>

        {/* Date filters */}
        {dateFilter && (
          <Box sx={{ px: 2.5, pt: 1.25, pb: 1, display: "flex", alignItems: "center", flexWrap: "wrap", gap: 1.5 }}>
            <Tabs
              value={MODES.findIndex((m) => m.value === mode)}
              onChange={(e, v) => changeMode(MODES[v].value)}
              variant="scrollable"
              scrollButtons="auto"
              sx={{ minHeight: 40, "& .MuiTab-root": { textTransform: "none", fontWeight: 700, minHeight: 40 } }}
            >
              {MODES.map((m) => (
                <Tab key={m.value} label={m.label} />
              ))}
            </Tabs>
            {mode === "range" && (
              <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 1,
                    px: 1.25,
                    height: 38,
                    borderRadius: "10px",
                    border: "1px solid #cbd5e1",
                  }}
                >
                  <Typography variant="caption" sx={{ fontWeight: 700, color: "#64748b" }}>
                    FROM
                  </Typography>
                  <input
                    type="date"
                    value={from || ""}
                    onChange={(e) => { setFrom(e.target.value); setPage(0); }}
                    style={{
                      border: "none",
                      outline: "none",
                      background: "transparent",
                      color: "inherit",
                      fontFamily: "inherit",
                      fontSize: "13px",
                      fontWeight: 600,
                    }}
                  />
                </Box>
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 1,
                    px: 1.25,
                    height: 38,
                    borderRadius: "10px",
                    border: "1px solid #cbd5e1",
                  }}
                >
                  <Typography variant="caption" sx={{ fontWeight: 700, color: "#64748b" }}>
                    TO
                  </Typography>
                  <input
                    type="date"
                    value={to || ""}
                    onChange={(e) => { setTo(e.target.value); setPage(0); }}
                    style={{
                      border: "none",
                      outline: "none",
                      background: "transparent",
                      color: "inherit",
                      fontFamily: "inherit",
                      fontSize: "13px",
                      fontWeight: 600,
                    }}
                  />
                </Box>
              </Stack>
            )}
          </Box>
        )}

        {/* Additional filters */}
        {filters.length > 0 && (
          <Box sx={{ px: 2.5, pb: 2, pt: 0.5, display: "flex", flexWrap: "wrap", gap: 1.25, alignItems: "center" }}>
            {filters.map((f) => (
              <TextField
                key={f.key}
                select
                size="small"
                label={f.label}
                value={extra[f.key] || ""}
                onChange={(e) => setFilter(f.key, e.target.value)}
                sx={{
                  minWidth: 175,
                  "& .MuiOutlinedInput-root": { borderRadius: "10px" },
                }}
              >
                <MenuItem value="">All {f.label}</MenuItem>
                {(data?.filters?.[f.optionsKey || f.key] || []).map((opt) => (
                  <MenuItem key={opt} value={opt}>
                    {opt}
                  </MenuItem>
                ))}
              </TextField>
            ))}
            {hasExtraFilters && (
              <Button
                size="small"
                variant="outlined"
                onClick={() => {
                  setExtra({});
                  setPage(0);
                }}
                sx={{ borderRadius: "10px", textTransform: "none", fontWeight: 600, height: 40 }}
              >
                Clear
              </Button>
            )}
          </Box>
        )}
      </Paper>

      {/* Summary cards */}
      {!loading && !error && summaryCards.length > 0 && (
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "repeat(2, minmax(0, 1fr))",
              sm: "repeat(3, minmax(0, 1fr))",
              md: "repeat(4, minmax(0, 1fr))",
              xl: "repeat(6, minmax(0, 1fr))",
            },
            gap: 1.5,
            mb: 2.5,
          }}
        >
          {summaryCards.map((card) =>
            card.chips ? (
              <Paper
                key={card.key}
                elevation={0}
                sx={{
                  borderRadius: "14px",
                  border: "1px solid #dbe4ee",
                  p: 1.75,
                  gridColumn: { xs: "span 2", sm: "span 2" },
                }}
              >
                <Typography variant="caption" sx={{ fontWeight: 700, color: "#64748b", display: "block" }}>
                  {card.label}
                </Typography>
                <Stack direction="row" flexWrap="wrap" useFlexGap spacing={0.5} sx={{ mt: 0.75 }}>
                  {card.chips.map((c) => (
                    <Chip key={c} label={c} size="small" sx={{ fontWeight: 600, bgcolor: "#eef2ff", color: "#1e3a8a", borderRadius: "8px" }} />
                  ))}
                </Stack>
              </Paper>
            ) : (
              <Paper
                key={card.key}
                elevation={0}
                sx={{
                  borderRadius: "14px",
                  border: "1px solid #dbe4ee",
                  px: 2,
                  py: 1.5,
                  borderTop: `3px solid ${color}`,
                }}
              >
                <Typography variant="caption" sx={{ fontWeight: 600, color: "#64748b", display: "block" }}>
                  {card.label}
                </Typography>
                <Typography
                  variant="h6"
                  sx={{
                    fontWeight: 700,
                    color: "#0f172a",
                    lineHeight: 1.25,
                    mt: 0.35,
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  {card.value}
                </Typography>
              </Paper>
            ),
          )}
        </Box>
      )}

      {/* Error */}
      {error && (
        <Paper elevation={0} sx={{ p: 3, mb: 2, borderRadius: "14px", border: "1px solid #fecaca", bgcolor: "#fef2f2", textAlign: "center" }}>
          <Typography sx={{ fontWeight: 700, color: "#b91c1c" }}>{error}</Typography>
        </Paper>
      )}

      {/* Table */}
      <Paper elevation={0} sx={{ borderRadius: "16px", border: "1px solid #dbe4ee", overflow: "hidden" }}>
        <Box sx={{ px: 2.5, py: 1.5, borderBottom: "1px solid #eef2f7", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 1, flexWrap: "wrap" }}>
          <Typography sx={{ fontSize: 15.5, fontWeight: 700, color: "#0f172a" }}>Details</Typography>
          <Chip
            label={rangeLabel}
            size="small"
            sx={{ fontWeight: 600, bgcolor: "#f1f5f9", color: "#475569", borderRadius: "8px" }}
          />
        </Box>
        <TableContainer sx={{ maxHeight: 560 }}>
          {loading ? (
            <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: 260 }}>
              <CircularProgress />
            </Box>
          ) : rows.length === 0 ? (
            <Box sx={{ textAlign: "center", py: 6 }}>
              <Typography sx={{ fontWeight: 700, color: "#64748b" }}>
                No data found for the selected period.
              </Typography>
              <Typography variant="body2" sx={{ color: "#94a3b8", fontWeight: 500, mt: 0.5 }}>
                Try a different date range or clear the filters.
              </Typography>
            </Box>
          ) : (
            <Table stickyHeader size="small">
              <TableHead>
                <TableRow>
                  {columns.map((c) => (
                    <TableCell
                      key={c.key}
                      align={c.align || "left"}
                      width={c.width}
                      sx={{
                        bgcolor: "#1e3a8a",
                        color: "#fff",
                        fontWeight: 700,
                        fontSize: 12.5,
                        py: 1.25,
                        whiteSpace: "nowrap",
                      }}
                    >
                      {c.label}
                    </TableCell>
                  ))}
                </TableRow>
              </TableHead>
              <TableBody>
                {rows.map((r, i) => (
                  <TableRow
                    key={r.id || i}
                    hover
                    onClick={onRowClick ? () => onRowClick(r) : undefined}
                    sx={onRowClick ? { cursor: "pointer" } : undefined}
                  >
                    {columns.map((c) => (
                      <TableCell
                        key={c.key}
                        align={c.align || "left"}
                        sx={{
                          fontSize: 13,
                          fontVariantNumeric: "tabular-nums",
                          whiteSpace:
                            c.money ||
                            c.align === "right" ||
                            c.key.toLowerCase().includes("date")
                              ? "nowrap"
                              : "normal",
                        }}
                      >
                        {cellOf(c, r, "table")}
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
                {totalsRow.some((v) => v !== "") && (
                  <TableRow>
                    {totalsRow.map((v, j) => (
                      <TableCell
                        key={j}
                        sx={{
                          fontWeight: 700,
                          fontSize: 13,
                          bgcolor: "#eff6ff",
                          color: "#1e3a8a",
                          whiteSpace: "nowrap",
                          fontVariantNumeric: "tabular-nums",
                        }}
                      >
                        {v}
                      </TableCell>
                    ))}
                  </TableRow>
                )}
              </TableBody>
            </Table>
          )}
        </TableContainer>
        {!loading && data && (
          <TablePagination
            rowsPerPageOptions={[10, 20, 50, 100]}
            component="div"
            count={data.totalElements || rows.length}
            rowsPerPage={size}
            page={page}
            onPageChange={(e, p) => setPage(p)}
            onRowsPerPageChange={(e) => {
              setSize(parseInt(e.target.value, 10));
              setPage(0);
            }}
            sx={{ borderTop: "1px solid #eef2f7" }}
          />
        )}
      </Paper>
    </Box>
  );
}