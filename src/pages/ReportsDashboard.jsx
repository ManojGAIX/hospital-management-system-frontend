import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Box,
  Paper,
  Stack,
  Typography,
  Grid,
  Avatar,
  TextField,
  InputAdornment,
  Chip,
} from "@mui/material";
import PaymentsIcon from "@mui/icons-material/Payments";
import EventIcon from "@mui/icons-material/Event";
import ScienceIcon from "@mui/icons-material/Science";
import BiotechIcon from "@mui/icons-material/Biotech";
import ReceiptIcon from "@mui/icons-material/Receipt";
import LocalPharmacyIcon from "@mui/icons-material/LocalPharmacy";
import BedIcon from "@mui/icons-material/Bed";
import Inventory2Icon from "@mui/icons-material/Inventory2";
import BadgeIcon from "@mui/icons-material/Badge";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import SearchIcon from "@mui/icons-material/Search";
import AssessmentIcon from "@mui/icons-material/Assessment";

const REPORTS = [
  { label: "Revenue", desc: "OPD, Billing, Pharmacy & Procedure", path: "/reports/revenue", icon: PaymentsIcon, color: "#047857", bg: "#d1fae5" },
  { label: "Consultation / OPD", desc: "Appointments, doctors & collections", path: "/reports/consultations", icon: EventIcon, color: "#1d4ed8", bg: "#dbeafe" },
  { label: "Lab Tests", desc: "Orders, results, status & revenue", path: "/reports/lab-tests", icon: ScienceIcon, color: "#0891b2", bg: "#cffafe" },
  { label: "Lab Scan Reports", desc: "Radiology & scan uploads", path: "/reports/lab-scans", icon: BiotechIcon, color: "#7c3aed", bg: "#ede9fe" },
  { label: "Billing / Payments", desc: "Invoice & payment transactions", path: "/reports/billing", icon: ReceiptIcon, color: "#b45309", bg: "#fef3c7" },
  { label: "Pharmacy Sales", desc: "Medicine sales, batches & tax", path: "/reports/pharmacy-sales", icon: LocalPharmacyIcon, color: "#0e7490", bg: "#cffafe" },
  { label: "Discharge Summary", desc: "Admissions, stays & billing", path: "/reports/discharges", icon: BedIcon, color: "#be185d", bg: "#fce7f3" },
  { label: "Inventory / Stock", desc: "Stock levels, expiry & value", path: "/reports/inventory", icon: Inventory2Icon, color: "#65a30d", bg: "#ecfccb" },
  { label: "HR", desc: "Attendance, leave & payroll", path: "/reports/hr", icon: BadgeIcon, color: "#475569", bg: "#f1f5f9" },
];

export default function ReportsDashboard() {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");

  const query = search.trim().toLowerCase();
  const filteredReports = REPORTS.filter(
    (r) =>
      !query ||
      r.label.toLowerCase().includes(query) ||
      r.desc.toLowerCase().includes(query),
  );

  return (
    <Box sx={{ p: { xs: 1.5, sm: 2 } }}>
      {/* Header + Search */}
      <Paper
        elevation={0}
        sx={{
          p: { xs: 2, sm: 2.5 },
          mb: 2.5,
          borderRadius: "16px",
          border: "1px solid #dbe4ee",
          display: "flex",
          flexDirection: { xs: "column", md: "row" },
          justifyContent: "space-between",
          alignItems: { xs: "stretch", md: "center" },
          gap: 2,
        }}
      >
        <Stack direction="row" spacing={1.5} alignItems="center">
          <Avatar
            sx={{
              width: 44,
              height: 44,
              borderRadius: "12px",
              bgcolor: "#dbeafe",
              color: "#1d4ed8",
            }}
          >
            <AssessmentIcon />
          </Avatar>
          <Box>
            <Stack direction="row" spacing={1} alignItems="center">
              <Typography variant="h6" sx={{ fontWeight: 700, color: "#0f172a", lineHeight: 1.2 }}>
                Reports
              </Typography>
              <Chip
                label={`${filteredReports.length} Modules`}
                size="small"
                sx={{ fontWeight: 700, bgcolor: "#eff6ff", color: "#1d4ed8", borderRadius: "8px" }}
              />
            </Stack>
            <Typography variant="body2" sx={{ fontWeight: 500, color: "#64748b", mt: 0.25 }}>
              Consultation, Lab, Revenue &amp; more — current, date-wise, month-wise &amp; day-wise
            </Typography>
          </Box>
        </Stack>

        <TextField
          size="small"
          placeholder="Search reports..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon fontSize="small" sx={{ color: "#64748b" }} />
              </InputAdornment>
            ),
          }}
          sx={{
            minWidth: { xs: "100%", md: 280 },
            "& .MuiOutlinedInput-root": {
              height: 42,
              borderRadius: "10px",
            },
          }}
        />
      </Paper>

      {/* Balanced 3-Column Report Cards Grid */}
      <Grid container spacing={2}>
        {filteredReports.map((r) => {
          const Icon = r.icon;
          return (
            <Grid key={r.path} size={{ xs: 12, sm: 6, lg: 4 }}>
              <Paper
                elevation={0}
                onClick={() => navigate(r.path)}
                sx={{
                  p: 2.25,
                  borderRadius: "16px",
                  border: "1px solid #dbe4ee",
                  cursor: "pointer",
                  height: "100%",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  gap: 2,
                  transition: "all 0.18s ease",
                  "&:hover": {
                    borderColor: r.color,
                    transform: "translateY(-2px)",
                    boxShadow: "0 10px 24px rgba(15,23,42,0.08)",
                  },
                }}
              >
                <Stack direction="row" spacing={1.75} alignItems="flex-start">
                  <Avatar
                    variant="rounded"
                    sx={{
                      bgcolor: r.bg,
                      color: r.color,
                      width: 46,
                      height: 46,
                      borderRadius: "12px",
                      flexShrink: 0,
                    }}
                  >
                    <Icon />
                  </Avatar>
                  <Box sx={{ minWidth: 0 }}>
                    <Typography
                      sx={{
                        fontSize: 15.5,
                        fontWeight: 700,
                        color: "#0f172a",
                        lineHeight: 1.25,
                      }}
                    >
                      {r.label}
                    </Typography>
                    <Typography
                      variant="body2"
                      sx={{
                        fontSize: 13,
                        color: "#64748b",
                        fontWeight: 500,
                        mt: 0.4,
                        lineHeight: 1.4,
                      }}
                    >
                      {r.desc}
                    </Typography>
                  </Box>
                </Stack>

                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    pt: 1.25,
                    borderTop: "1px solid #f1f5f9",
                  }}
                >
                  <Typography
                    variant="caption"
                    sx={{ fontWeight: 700, color: r.color, fontSize: 12 }}
                  >
                    View Report
                  </Typography>
                  <Box
                    sx={{
                      width: 28,
                      height: 28,
                      borderRadius: "8px",
                      display: "grid",
                      placeItems: "center",
                      bgcolor: r.bg,
                      color: r.color,
                    }}
                  >
                    <ChevronRightIcon fontSize="small" />
                  </Box>
                </Box>
              </Paper>
            </Grid>
          );
        })}
      </Grid>

      <Paper
        elevation={0}
        sx={{
          mt: 2.5,
          p: 2,
          borderRadius: "16px",
          border: "1px solid #dbe4ee",
        }}
      >
        <Typography variant="body2" sx={{ color: "#64748b", fontWeight: 500, lineHeight: 1.55 }}>
          Every report is generated from the live hospital data (backend report APIs) with
          Today / Week / Month / Year / Date-range views, business-filtered tables, CSV / PDF
          export and print. Each transaction shows who performed it (Created / Collected By)
          and when — for full accountability.
        </Typography>
      </Paper>
    </Box>
  );
}
