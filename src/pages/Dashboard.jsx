import { useEffect, useMemo, useState } from "react";
import {
  Avatar,
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  FormControl,
  InputLabel,
  LinearProgress,
  MenuItem,
  Paper,
  Select,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
  InputAdornment,
} from "@mui/material";
import Grid from "@mui/material/Grid";

import AddCircleIcon from "@mui/icons-material/AddCircle";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import ArrowForwardIosIcon from "@mui/icons-material/ArrowForwardIos";
import BedIcon from "@mui/icons-material/Bed";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import SearchIcon from "@mui/icons-material/Search";
import EventAvailableIcon from "@mui/icons-material/EventAvailable";
import EventIcon from "@mui/icons-material/Event";
import GroupsIcon from "@mui/icons-material/Groups";
import LocalHospitalIcon from "@mui/icons-material/LocalHospital";
import LoginIcon from "@mui/icons-material/Login";
import LogoutIcon from "@mui/icons-material/Logout";
import PeopleIcon from "@mui/icons-material/People";
import TodayIcon from "@mui/icons-material/Today";

import { Link } from "react-router-dom";
import { getAppointments } from "../api/appointmentApi";
import {
  getHrAttendance,
  getHrDashboard,
  getHrLeaves,
  getHrEmployees,
  createHrAttendance,
} from "../api/hrApi";
import { getPatients } from "../api/patientApi";
import api from "../services/api";
import { getMedicineLabel } from "../utils/medicineFormatter";

const palette = {
  ink: "#0f172a",
  muted: "#64748b",
  line: "rgba(148, 163, 184, 0.35)",
  page: "linear-gradient(145deg, #e8eef6 0%, #f5f8fc 40%, #eef2f8 100%)",
  blue: "#2563eb",
  green: "#059669",
  amber: "#d97706",
  red: "#dc2626",
  violet: "#7c3aed",
  teal: "#0d9488",
};

const gradients = {
  blue: "linear-gradient(135deg, #1e3a8a 0%, #3b82f6 100%)",
  green: "linear-gradient(135deg, #047857 0%, #10b981 100%)",
  teal: "linear-gradient(135deg, #0f766e 0%, #14b8a6 100%)",
  violet: "linear-gradient(135deg, #5b21b6 0%, #8b5cf6 100%)",
  amber: "linear-gradient(135deg, #b45309 0%, #f59e0b 100%)",
  red: "linear-gradient(135deg, #991b1b 0%, #ef4444 100%)",
  indigo: "linear-gradient(135deg, #3730a3 0%, #6366f1 100%)",
  cyan: "linear-gradient(135deg, #0e7490 0%, #06b6d4 100%)",
};

const glassSx = {
  borderRadius: 3,
  border: "1px solid rgba(255,255,255,0.72)",
  background: "rgba(255,255,255,0.58)",
  backdropFilter: "blur(18px)",
  WebkitBackdropFilter: "blur(18px)",
  boxShadow:
    "0 8px 32px rgba(15, 23, 42, 0.07), inset 0 1px 0 rgba(255,255,255,0.85)",
};

function tableHeadSx(gradient) {
  return {
    background: gradient || gradients.blue,
    "& .MuiTableCell-root": {
      color: "#fff",
      fontWeight: 800,
      whiteSpace: "nowrap",
      borderBottom: "none",
    },
  };
}

function todayKey() {
  // Use the user's local calendar date. `toISOString()` uses UTC and can
  // otherwise select the previous/next day's attendance around midnight.
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function datePart(value) {
  if (!value) return "";
  return String(value).split("T")[0];
}

function isToday(value) {
  return datePart(value) === todayKey();
}

function formatTime(value) {
  if (!value) return "-";
  const time = String(value).trim();
  if (time === "-" || time.toUpperCase() === "NULL") return "-";

  const matchedTime = time.match(/^(\d{1,2}):(\d{2})(?::\d{2}(?:\.\d+)?)?$/);
  if (matchedTime) {
    const hours = Number(matchedTime[1]);
    const minutes = Number(matchedTime[2]);
    if (hours <= 23 && minutes <= 59) {
      const period = hours >= 12 ? "PM" : "AM";
      const displayHour = hours % 12 || 12;
      return `${String(displayHour).padStart(2, "0")}:${String(minutes).padStart(2, "0")} ${period}`;
    }
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return time;
  return date.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

function currentTimeKey() {
  return new Date().toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
}

function normalizeEmployee(employee) {
  return {
    ...employee,
    id: employee.employeeId || employee.employee_id || employee.id || "",
    name: employee.employeeName || employee.employee_name || employee.name || "",
    department: employee.department || "General",
  };
}

function formatTodayLabel() {
  return new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function statusChipColor(status) {
  const value = String(status || "").toLowerCase();
  if (["completed", "active", "present", "approved"].includes(value))
    return "success";
  if (["pending", "booked", "late entry", "half day"].includes(value))
    return "warning";
  if (["cancelled", "absent", "rejected", "critical"].includes(value))
    return "error";
  return "default";
}

const defaultEmployeesList = [
  { id: "MH-EMP-2026-001", name: "Dr. Arjun Mehta", department: "Doctors" },
  { id: "MH-EMP-2026-002", name: "Mary Thomas", department: "Nursing" },
  { id: "MH-EMP-2026-003", name: "Rakesh Kumar", department: "Laboratory" },
  { id: "MH-EMP-2026-004", name: "Sanjay Das", department: "Reception" },
  { id: "MH-EMP-2026-005", name: "Neha Gupta", department: "Accounts" },
];

function formatDisplayDate(val) {
  if (!val || val === "-") return "-";
  const d = new Date(val);
  if (isNaN(d.getTime())) return String(val);
  return d.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function getAttendanceDetails(row) {
  if (Array.isArray(row)) {
    return {
      id: row[0] || "-",
      name: row[1] || "-",
      department: row[2] || "-",
      in: row[3] || "-",
      out: row[4] || "-",
      hours: row[5] || "-",
      overtime: row[6] || "-",
      status: row[7] || "-",
      date: row[8] || "",
    };
  }
  return {
    id: row.employeeId || row.employee_id || "-",
    name: row.employeeName || row.employee_name || row.name || "-",
    department: row.department || "-",
    in: row.inTime || row.in_time || row.in || "-",
    out: row.outTime || row.out_time || row.out || "-",
    hours: row.totalHours || row.total_hours || row.hours || "-",
    overtime: row.overtime || "-",
    status: row.status || "-",
    date: row.attendanceDate || row.attendance_date || row.date || "",
  };
}

function calculateAttendanceHours(inTimeStr, outTimeStr) {
  const parseTimeToMinutes = (tStr) => {
    if (!tStr || tStr === "-" || tStr === "NULL") return null;
    const cleanStr = String(tStr).trim();
    const parts = cleanStr.split(" ");
    const timePart = parts[0];
    const modifier = parts[1] ? parts[1].toUpperCase() : null;

    let [h, m] = timePart.split(":").map(Number);
    if (isNaN(h)) return null;
    if (isNaN(m)) m = 0;

    if (modifier === "PM" && h < 12) h += 12;
    if (modifier === "AM" && h === 12) h = 0;

    return h * 60 + m;
  };

  const startMins = parseTimeToMinutes(inTimeStr);
  const endMins = parseTimeToMinutes(outTimeStr);

  if (startMins === null || endMins === null || endMins < startMins) {
    return { totalHours: "8h", overtime: "0h" };
  }

  const diffMins = endMins - startMins;
  const h = Math.floor(diffMins / 60);
  const m = diffMins % 60;
  const totalHoursStr = m > 0 ? `${h}h ${m}m` : `${h}h`;

  const standardMins = 8 * 60;
  let overtimeStr = "0h";
  if (diffMins > standardMins) {
    const otMins = diffMins - standardMins;
    const otH = Math.floor(otMins / 60);
    const otM = otMins % 60;
    if (otH > 0 && otM > 0) overtimeStr = `${otH}h ${otM}m`;
    else if (otH > 0) overtimeStr = `${otH}h`;
    else overtimeStr = `${otM}m`;
  }

  return { totalHours: totalHoursStr, overtime: overtimeStr };
}

function getEmployeeTodayAttendance(empId, empName, attendanceRows) {
  if (!empId && !empName) return null;
  const found = attendanceRows.find((row) => {
    const details = getAttendanceDetails(row);
    if (!isToday(details.date)) return false;
    if (Array.isArray(row)) {
      return (
        (empId && String(row[0]) === String(empId)) ||
        (empName && String(row[1]).toLowerCase() === String(empName).toLowerCase())
      );
    } else {
      return (
        (empId && String(details.id) === String(empId)) ||
        (empName &&
          String(details.name).toLowerCase() ===
            String(empName).toLowerCase())
      );
    }
  });
  if (!found) return null;
  return getAttendanceDetails(found);
}

function StaffCheckInCard({
  employees,
  attendanceRows,
  onCheckIn,
  onCheckOut,
  selectedEmpId,
  setSelectedEmpId,
}) {
  const selectedEmp = useMemo(() => {
    return employees.find((e) => String(e.id) === String(selectedEmpId));
  }, [employees, selectedEmpId]);

  const currentRecord = useMemo(() => {
    if (!selectedEmp) return null;
    return getEmployeeTodayAttendance(
      selectedEmp.id,
      selectedEmp.name,
      attendanceRows,
    );
  }, [selectedEmp, attendanceRows]);

  const inTime =
    currentRecord && currentRecord.in !== "-" ? currentRecord.in : null;
  const outTime =
    currentRecord && currentRecord.out !== "-" ? currentRecord.out : null;

  const isNotCheckedIn = !inTime;
  const isCheckedInOnly = Boolean(inTime && !outTime);
  const isCompleted = Boolean(inTime && outTime);

  const statusLabel = isCompleted
    ? "Completed"
    : isCheckedInOnly
      ? currentRecord?.status || "Present"
      : "Not Checked In";

  const statusChipColor = isCompleted
    ? "success"
    : isCheckedInOnly
      ? "success"
      : "default";

  return (
    <SectionCard
      title="Staff Check-In / Check-Out"
      subtitle="Staff Attendance Portal"
      gradient={gradients.violet}
    >
      <Box sx={{ p: 1 }}>
        <FormControl fullWidth size="small" sx={{ mb: 2 }}>
          <InputLabel id="staff-select-label" sx={{ fontWeight: 700 }}>
            Employee
          </InputLabel>
          <Select
            labelId="staff-select-label"
            value={selectedEmpId}
            label="Employee"
            onChange={(e) => setSelectedEmpId(e.target.value)}
            sx={{ borderRadius: 2.5, fontWeight: 850 }}
          >
            <MenuItem value="">
              <em>Select Employee ▼</em>
            </MenuItem>
            {employees.map((emp) => (
              <MenuItem key={emp.id} value={emp.id} sx={{ fontWeight: 700 }}>
                {emp.name} ({emp.department})
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        {!selectedEmp ? (
          <Paper
            elevation={0}
            sx={{
              p: 2.5,
              textAlign: "center",
              borderRadius: 3,
              bgcolor: "rgba(124,58,237,0.05)",
              border: "1px dashed rgba(124,58,237,0.3)",
            }}
          >
            <Typography
              variant="body2"
              sx={{ color: palette.muted, fontWeight: 700 }}
            >
              Select an employee above to check in or check out.
            </Typography>
          </Paper>
        ) : (
          <Paper
            elevation={0}
            sx={{
              p: 2,
              borderRadius: 3,
              bgcolor: "rgba(255,255,255,0.7)",
              border: "1px solid rgba(148, 163, 184, 0.3)",
            }}
          >
            <Stack spacing={1.5}>
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                <Typography
                  variant="body2"
                  sx={{ color: palette.muted, fontWeight: 800 }}
                >
                  Current Status
                </Typography>
                <Chip
                  size="small"
                  label={statusLabel}
                  color={statusChipColor}
                  sx={{ fontWeight: 900, px: 1 }}
                />
              </Box>

              <Divider sx={{ borderStyle: "dashed" }} />

              <Grid container spacing={1.5}>
                <Grid size={{ xs: 6 }}>
                  <Box
                    sx={{
                      p: 1.2,
                      borderRadius: 2,
                      bgcolor: "rgba(37,99,235,0.06)",
                      border: "1px solid rgba(37,99,235,0.15)",
                    }}
                  >
                    <Typography
                      variant="caption"
                      sx={{ color: palette.muted, fontWeight: 800 }}
                    >
                      Check In
                    </Typography>
                    <Typography
                      variant="h6"
                      sx={{
                        fontWeight: 900,
                        color: inTime ? palette.blue : palette.muted,
                      }}
                    >
                      {inTime ? formatTime(inTime) : "--"}
                    </Typography>
                  </Box>
                </Grid>

                <Grid size={{ xs: 6 }}>
                  <Box
                    sx={{
                      p: 1.2,
                      borderRadius: 2,
                      bgcolor: "rgba(217,119,6,0.06)",
                      border: "1px solid rgba(217,119,6,0.15)",
                    }}
                  >
                    <Typography
                      variant="caption"
                      sx={{ color: palette.muted, fontWeight: 800 }}
                    >
                      Check Out
                    </Typography>
                    <Typography
                      variant="h6"
                      sx={{
                        fontWeight: 900,
                        color: outTime ? palette.amber : palette.muted,
                      }}
                    >
                      {outTime ? formatTime(outTime) : "--"}
                    </Typography>
                  </Box>
                </Grid>
              </Grid>

              {isCompleted && (
                <Stack spacing={1} sx={{ mt: 1 }}>
                  <Grid container spacing={1}>
                    <Grid size={{ xs: 6 }}>
                      <Box
                        sx={{
                          p: 1,
                          borderRadius: 2,
                          bgcolor: "rgba(5,150,105,0.06)",
                          textAlign: "center",
                        }}
                      >
                        <Typography
                          variant="caption"
                          sx={{ color: palette.muted, fontWeight: 700 }}
                        >
                          Worked Hours
                        </Typography>
                        <Typography
                          variant="subtitle2"
                          sx={{ fontWeight: 900, color: palette.green }}
                        >
                          {currentRecord?.hours || "--"}
                        </Typography>
                      </Box>
                    </Grid>
                    <Grid size={{ xs: 6 }}>
                      <Box
                        sx={{
                          p: 1,
                          borderRadius: 2,
                          bgcolor: "rgba(124,58,237,0.06)",
                          textAlign: "center",
                        }}
                      >
                        <Typography
                          variant="caption"
                          sx={{ color: palette.muted, fontWeight: 700 }}
                        >
                          Overtime
                        </Typography>
                        <Typography
                          variant="subtitle2"
                          sx={{ fontWeight: 900, color: palette.violet }}
                        >
                          {currentRecord?.overtime || "0h"}
                        </Typography>
                      </Box>
                    </Grid>
                  </Grid>

                  <Box
                    sx={{
                      p: 1.2,
                      borderRadius: 2,
                      bgcolor: "rgba(5,150,105,0.12)",
                      border: "1px solid rgba(5,150,105,0.3)",
                      display: "flex",
                      alignItems: "center",
                      gap: 1,
                    }}
                  >
                    <CheckCircleIcon color="success" fontSize="small" />
                    <Typography
                      variant="body2"
                      sx={{ fontWeight: 900, color: palette.green }}
                    >
                      ✓ Attendance Completed
                    </Typography>
                  </Box>
                </Stack>
              )}

              <Stack direction="row" spacing={1.5} sx={{ mt: 1.5 }}>
                <Button
                  fullWidth
                  variant="contained"
                  color="success"
                  startIcon={<CheckCircleIcon />}
                  disabled={!isNotCheckedIn}
                  onClick={() => onCheckIn(selectedEmp)}
                  sx={{
                    fontWeight: 900,
                    textTransform: "none",
                    borderRadius: 2.5,
                    py: 1,
                    boxShadow: !isNotCheckedIn
                      ? "none"
                      : "0 6px 16px rgba(5,150,105,0.3)",
                  }}
                >
                  Check In
                </Button>

                <Button
                  fullWidth
                  variant="contained"
                  color="warning"
                  startIcon={<LogoutIcon />}
                  disabled={!isCheckedInOnly}
                  onClick={() => onCheckOut(selectedEmp)}
                  sx={{
                    fontWeight: 900,
                    textTransform: "none",
                    borderRadius: 2.5,
                    py: 1,
                    boxShadow: !isCheckedInOnly
                      ? "none"
                      : "0 6px 16px rgba(217,119,6,0.3)",
                  }}
                >
                  Check Out
                </Button>
              </Stack>
            </Stack>
          </Paper>
        )}
      </Box>
    </SectionCard>
  );
}

function normalizeRoomType(value) {
  return String(value || "GENERAL")
    .trim()
    .toUpperCase();
}

function StatCard({ title, value, detail, icon: Icon, accent, gradient }) {
  return (
    <Paper
      elevation={0}
      sx={{
        position: "relative",
        overflow: "hidden",
        borderRadius: 4,
        background: gradient,
        minHeight: 130,
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        p: 1,
        transition: "transform 0.25s ease, box-shadow 0.25s ease",
        cursor: "default",
        "&:hover": {
          transform: "translateY(-4px)",
          boxShadow: `0 18px 42px ${accent}33, 0 6px 16px rgba(0,0,0,0.08)`,
        },
        "&::before": {
          content: '""',
          position: "absolute",
          top: -16,
          right: -16,
          width: 80,
          height: 80,
          borderRadius: "50%",
          background: "rgba(255,255,255,0.12)",
          pointerEvents: "none",
        },
      }}
    >
      <Box sx={{ position: "relative", zIndex: 1 }}>
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            mb: 1.25,
          }}
        >
          <Typography
            variant="caption"
            sx={{
              color: "rgba(255,255,255,0.9)",
              fontWeight: 900,
              textTransform: "uppercase",
              letterSpacing: 0.7,
              fontSize: "0.72rem",
            }}
          >
            {title}
          </Typography>
          <Box
            sx={{
              width: 34,
              height: 34,
              borderRadius: 2,
              display: "grid",
              placeItems: "center",
              bgcolor: "rgba(255,255,255,0.18)",
            }}
          >
            <Icon sx={{ fontSize: 18, color: "#fff" }} />
          </Box>
        </Box>

        <Typography
          variant="h3"
          sx={{
            fontWeight: 900,
            color: "#fff",
            lineHeight: 1,
            fontSize: { xs: "1.4rem", sm: "1.65rem", md: "1.85rem" },
          }}
        >
          {value}
        </Typography>
      </Box>

      <Typography
        sx={{
          mt: 1,
          color: "rgba(255,255,255,0.85)",
          fontWeight: 700,
          fontSize: "0.82rem",
          lineHeight: 1.35,
        }}
      >
        {detail}
      </Typography>
    </Paper>
  );
}

function MiniStat({ label, value, color, bg }) {
  return (
    <Box
      sx={{
        flex: 1,
        minWidth: 90,
        textAlign: "center",
        px: 1,
        py: 1.25,
        borderRadius: 2,
        bgcolor: bg || `${color}14`,
        border: `1px solid ${color}28`,
      }}
    >
      <Typography
        variant="h5"
        sx={{ fontWeight: 950, color: color || "text.primary", lineHeight: 1 }}
      >
        {value}
      </Typography>
      <Typography
        variant="caption"
        sx={{ color: palette.muted, fontWeight: 800 }}
      >
        {label}
      </Typography>
    </Box>
  );
}

function SectionCard({ title, subtitle, gradient, action, children }) {
  return (
    <Paper
      elevation={0}
      sx={{ ...glassSx, p: 0, height: "100%", overflow: "hidden" }}
    >
      <Box
        sx={{
          background: gradient,
          px: 1,
          py: 0.85,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 1,
          flexWrap: "wrap",
        }}
      >
        <Box>
          <Typography
            variant="subtitle2"
            sx={{ color: "#fff", fontWeight: 900 }}
          >
            {title}
          </Typography>
          {subtitle && (
            <Typography
              variant="caption"
              sx={{ color: "rgba(255,255,255,0.82)", fontWeight: 700 }}
            >
              {subtitle}
            </Typography>
          )}
        </Box>
        {action && (
          <Box
            sx={{
              "& .MuiButton-root": {
                color: "#fff",
                fontWeight: 800,
                bgcolor: "rgba(255,255,255,0.18)",
                "&:hover": { bgcolor: "rgba(255,255,255,0.28)" },
              },
            }}
          >
            {action}
          </Box>
        )}
      </Box>
      <Box sx={{ p: 0.9, bgcolor: "rgba(255,255,255,0.45)" }}>{children}</Box>
    </Paper>
  );
}

function BedOccupancyCard({
  label,
  occupied,
  total,
  patients,
  accent,
  gradient,
  onViewDetails,
}) {
  const percent = total ? Math.round((occupied / total) * 100) : 0;
  const available = total - occupied;
  const status =
    percent >= 90
      ? { label: "Full", color: "error" }
      : percent >= 70
        ? { label: "Busy", color: "warning" }
        : { label: "Available", color: "success" };

  return (
    <Paper
      elevation={0}
      sx={{
        ...glassSx,
        overflow: "hidden",
        borderRadius: 4,
        transition: "0.3s",
        cursor: "pointer",
        "&:hover": {
          transform: "translateY(-4px)",
          boxShadow: "0 12px 30px rgba(0,0,0,.12)",
        },
      }}
    >
      <Box
        sx={{
          background: gradient,
          px: 1,
          py: 0.85,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <Stack direction="row" spacing={1.2} alignItems="center">
          <Avatar
            sx={{
              bgcolor: "rgba(255,255,255,.22)",
              width: 42,
              height: 42,
            }}
          >
            <BedIcon />
          </Avatar>

          <Box>
            <Typography sx={{ color: "#fff", fontWeight: 800 }}>
              {label}
            </Typography>
            <Typography sx={{ color: "rgba(255,255,255,.85)", fontSize: 12 }}>
              Bed Occupancy
            </Typography>
          </Box>
        </Stack>

        <Chip
          label={status.label}
          color={status.color}
          size="small"
          sx={{
            fontWeight: 700,
            bgcolor: "rgba(255,255,255,.18)",
            color: "#fff",
          }}
        />
      </Box>

      <Box sx={{ p: 0.9 }}>
        <Stack
          direction="row"
          justifyContent="space-between"
          alignItems="center"
          mb={1}
        >
          <Box>
            <Typography
              sx={{
                fontSize: 28,
                fontWeight: 800,
                lineHeight: 1,
                color: accent,
              }}
            >
              {occupied}
              <Typography
                component="span"
                sx={{ fontSize: 12, color: "text.secondary", fontWeight: 600 }}
              >
                {" "}
                / {total}
              </Typography>
            </Typography>

            <Typography variant="body2" color="text.secondary" fontWeight={600}>
              Beds Occupied
            </Typography>
          </Box>

          <Typography sx={{ fontWeight: 800, fontSize: 18, color: accent }}>
            {percent}%
          </Typography>
        </Stack>

        <LinearProgress
          variant="determinate"
          value={percent}
          sx={{
            height: 7,
            borderRadius: 14,
            mb: 1.2,
            bgcolor: "#e2e8f0",
            "& .MuiLinearProgress-bar": {
              bgcolor: accent,
              borderRadius: 20,
            },
          }}
        />

        <Stack direction="row" spacing={1} justifyContent="space-between">
          <Paper
            elevation={0}
            sx={{
              flex: 1,
              p: 1,
              textAlign: "center",
              bgcolor: "#EFF6FF",
              borderRadius: 2,
            }}
          >
            <Typography fontWeight={800}>{occupied}</Typography>
            <Typography variant="caption">Occupied</Typography>
          </Paper>

          <Paper
            elevation={0}
            sx={{
              flex: 1,
              p: 1,
              textAlign: "center",
              bgcolor: "#F0FDF4",
              borderRadius: 2,
            }}
          >
            <Typography fontWeight={800}>{available}</Typography>
            <Typography variant="caption">Available</Typography>
          </Paper>

          <Paper
            elevation={0}
            sx={{
              flex: 1,
              p: 1,
              textAlign: "center",
              bgcolor: "#FEFCE8",
              borderRadius: 2,
            }}
          >
            <Typography fontWeight={800}>{patients.length}</Typography>
            <Typography variant="caption">Patients</Typography>
          </Paper>
        </Stack>

        <Button
          fullWidth
          variant="contained"
          endIcon={<ArrowForwardIosIcon sx={{ fontSize: 14 }} />}
          sx={{
            mt: 2,
            borderRadius: 2,
            textTransform: "none",
            fontWeight: 700,
          }}
          onClick={onViewDetails}
        >
          View Patient Details
        </Button>
      </Box>
    </Paper>
  );
}

export default function Dashboard() {
  const [appointments, setAppointments] = useState([]);
  const [patientsList, setPatientsList] = useState([]);
  const [beds, setBeds] = useState([]);
  const [dischargeSummaries, setDischargeSummaries] = useState([]);
  const [hrSummary, setHrSummary] = useState({
    totalEmployees: 0,
    activeEmployees: 0,
    pendingLeaves: 0,
  });
  const [attendanceRows, setAttendanceRows] = useState([]);
  const [selectedEmpId, setSelectedEmpId] = useState("");
  const [employeesList, setEmployeesList] = useState(defaultEmployeesList);
  const [leaveRows, setLeaveRows] = useState([]);
  const [openPatients, setOpenPatients] = useState(false);
  const [selectedWard, setSelectedWard] = useState(null);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  const handleCheckIn = async (employee) => {
    if (!employee) return;
    const timeStr = currentTimeKey();
    const today = todayKey();

    try {
      await createHrAttendance({
        employeeId: employee.id,
        employeeName: employee.name,
        department: employee.department || "General",
        attendanceDate: today,
        inTime: timeStr,
        // The database stores this as a nullable TIME value until checkout.
        outTime: null,
        totalHours: "0h",
        overtime: "0h",
        status: "Present",
      });
    } catch (err) {
      console.warn("Backend API save during check-in:", err);
      return;
    }

    setAttendanceRows((prev) => {
      const updated = [...prev];
      const idx = updated.findIndex((row) => {
        const d = getAttendanceDetails(row);
        const id = d.id;
        return (
          String(id) === String(employee.id) ||
          d.name.toLowerCase() === employee.name.toLowerCase()
        );
      });

      if (idx >= 0) {
        const existing = updated[idx];
        if (Array.isArray(existing)) {
          const newRow = [...existing];
          newRow[3] = timeStr;
          newRow[4] = "-";
          newRow[7] = "Present";
          updated[idx] = newRow;
        } else {
          updated[idx] = {
            ...existing,
            inTime: timeStr,
            outTime: "-",
            status: "Present",
          };
        }
      } else {
        const newRow = [
          employee.id,
          employee.name,
          employee.department || "General",
          timeStr,
          "-",
          "0h",
          "0h",
          "Present",
          today,
        ];
        updated.push(newRow);
      }

      return updated;
    });
  };

  const handleCheckOut = async (employee) => {
    if (!employee) return;
    const outTimeStr = currentTimeKey();
    const today = todayKey();

    let inTimeStr = "09:00 AM";
    let calculatedHours = "8h";
    let calculatedOvertime = "0h";

    const currentRecord = attendanceRows.find((row) => {
      const d = getAttendanceDetails(row);
      const id = d.id;
      return (
        String(id) === String(employee.id) ||
        d.name.toLowerCase() === employee.name.toLowerCase()
      );
    });

    if (currentRecord) {
      const d = getAttendanceDetails(currentRecord);
      if (d.in && d.in !== "-") inTimeStr = d.in;
      const res = calculateAttendanceHours(inTimeStr, outTimeStr);
      calculatedHours = res.totalHours;
      calculatedOvertime = res.overtime;
    }

    try {
      await createHrAttendance({
        employeeId: employee.id,
        employeeName: employee.name,
        department: employee.department || "General",
        attendanceDate: today,
        inTime: inTimeStr,
        outTime: outTimeStr,
        totalHours: calculatedHours,
        overtime: calculatedOvertime,
        status: "Completed",
      });
    } catch (err) {
      console.warn("Backend API save during check-out:", err);
      return;
    }

    setAttendanceRows((prev) => {
      const updated = [...prev];
      const idx = updated.findIndex((row) => {
        const d = getAttendanceDetails(row);
        const id = d.id;
        return (
          String(id) === String(employee.id) ||
          d.name.toLowerCase() === employee.name.toLowerCase()
        );
      });

      if (idx >= 0) {
        const existing = updated[idx];
        if (Array.isArray(existing)) {
          const newRow = [...existing];
          newRow[4] = outTimeStr;
          newRow[5] = calculatedHours;
          newRow[6] = calculatedOvertime;
          newRow[7] = "Completed";
          updated[idx] = newRow;
        } else {
          updated[idx] = {
            ...existing,
            outTime: outTimeStr,
            totalHours: calculatedHours,
            overtime: calculatedOvertime,
            status: "Completed",
          };
        }
      }

      return updated;
    });
  };

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const [
        patientsRes,
        appointmentsRes,
        hrSummaryRes,
        attendanceRes,
        leavesRes,
        bedsRes,
        dischargeRes,
        employeesRes,
      ] = await Promise.allSettled([
        getPatients(),
        getAppointments(),
        getHrDashboard(),
        getHrAttendance(),
        getHrLeaves(),
        api.get("/api/beds"),
        api.get("/api/discharge-summaries"),
        getHrEmployees(),
      ]);

      setPatientsList(
        patientsRes.status === "fulfilled"
          ? patientsRes.value.data?.data || []
          : [],
      );
      setAppointments(
        appointmentsRes.status === "fulfilled"
          ? appointmentsRes.value.data || []
          : [],
      );
      if (hrSummaryRes.status === "fulfilled")
        setHrSummary(hrSummaryRes.value.data || {});

      if (
        attendanceRes.status === "fulfilled" &&
        Array.isArray(attendanceRes.value.data)
      ) {
        const todayBackendRows = attendanceRes.value.data.filter((r) => {
          const d = getAttendanceDetails(r);
          return isToday(d.date);
        });
        setAttendanceRows(todayBackendRows);
      } else {
        setAttendanceRows([]);
      }

      if (
        employeesRes.status === "fulfilled" &&
        Array.isArray(employeesRes.value.data) &&
        employeesRes.value.data.length > 0
      ) {
        setEmployeesList(employeesRes.value.data.map(normalizeEmployee));
      }

      setLeaveRows(
        leavesRes.status === "fulfilled" ? leavesRes.value.data || [] : [],
      );
      setBeds(bedsRes.status === "fulfilled" ? bedsRes.value.data || [] : []);
      setDischargeSummaries(
        dischargeRes.status === "fulfilled"
          ? dischargeRes.value.data || []
          : [],
      );
    } catch (err) {
      console.error("Dashboard load failed", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const loadData = async () => {
      await fetchDashboardData();
    };
    loadData();
  }, []);

  const getPatientName = (id, appointment) => {
    if (appointment?.patientName) return appointment.patientName;
    const patient = patientsList.find((item) => String(item.id) === String(id));
    return patient?.name || "Unknown Patient";
  };

  const dashboardStats = useMemo(() => {
    const today = todayKey();
    const todayAppointments = appointments.filter(
      (appointment) =>
        isToday(appointment.date) &&
        String(appointment.status || "").toUpperCase() !== "CANCELLED",
    );

    const completedToday = todayAppointments.filter(
      (appointment) =>
        String(appointment.status || "").toUpperCase() === "COMPLETED",
    );
    const pendingToday = todayAppointments.filter((appointment) => {
      const status = String(appointment.status || "BOOKED").toUpperCase();
      return !["COMPLETED", "CANCELLED"].includes(status);
    });

    const now = new Date();
    const upcomingAppointments = [...appointments]
      .filter((appointment) => {
        if (
          !appointment.date ||
          String(appointment.status || "").toUpperCase() === "CANCELLED"
        )
          return false;
        const status = String(appointment.status || "BOOKED").toUpperCase();
        if (status === "COMPLETED") return false;
        return new Date(appointment.date) >= now;
      })
      .sort((a, b) => new Date(a.date) - new Date(b.date))
      .slice(0, 6);

    const newPatientsToday = patientsList.filter(
      (patient) =>
        isToday(patient.createdAt) || isToday(patient.registrationDate),
    ).length;

    const todayAdmissions = beds.filter((bed) =>
      isToday(bed.admissionDate),
    ).length;
    const todayDischarges = dischargeSummaries.filter((summary) =>
      isToday(summary.dateOfDischarge),
    ).length;

    const presentToday = attendanceRows.filter((row) => {
      const status = Array.isArray(row) ? row[7] : row.status;
      return ["Present", "Late Entry", "Completed"].includes(
        String(status || ""),
      );
    }).length;
    const absentToday = attendanceRows.filter((row) => {
      const status = Array.isArray(row) ? row[7] : row.status;
      return String(status || "") === "Absent";
    }).length;
    const onLeaveToday = leaveRows.filter((leave) => {
      const start = datePart(leave[3]);
      const end = datePart(leave[4]);
      const managerStatus = String(leave[6] || "").toLowerCase();
      const hrStatus = String(leave[7] || "").toLowerCase();
      const approved = managerStatus === "approved" || hrStatus === "approved";
      return approved && start && end && today >= start && today <= end;
    }).length;

    const roomTypes = ["GENERAL", "ICU", "PRIVATE"];
    const bedOccupancy = roomTypes.map((roomType, index) => {
      const typeBeds = beds.filter(
        (bed) => normalizeRoomType(bed.roomType) === roomType,
      );
      const occupiedBeds = typeBeds.filter((bed) => bed.status === "OCCUPIED");
      const accents = [palette.blue, palette.red, palette.violet];
      const wardGradients = [gradients.blue, gradients.red, gradients.violet];
      return {
        label: roomType.charAt(0) + roomType.slice(1).toLowerCase(),
        roomType,
        total: typeBeds.length,
        occupied: occupiedBeds.length,
        accent: accents[index],
        gradient: wardGradients[index],
        patients: occupiedBeds.map((bed) => ({
          name: bed.patientName || "Unknown Patient",
          bedNo: bed.bedNumber || bed.bedNo || "-",
          doctor: bed.doctorName || bed.doctor || "N/A",
          admitDate: bed.admissionDate ? datePart(bed.admissionDate) : "",
          status: bed.patientStatus || bed.condition || "Stable",
        })),
      };
    });

    return {
      todayAppointments,
      completedToday,
      pendingToday,
      upcomingAppointments,
      newPatientsToday,
      todayOpd: todayAppointments.length,
      todayAdmissions,
      todayDischarges,
      presentToday,
      absentToday,
      onLeaveToday,
      bedOccupancy,
    };
  }, [
    appointments,
    patientsList,
    beds,
    dischargeSummaries,
    attendanceRows,
    leaveRows,
  ]);

  const totalEmployees = Number(hrSummary.totalEmployees || 0);

  const topMetrics = [
    {
      title: "Total Patients",
      value: patientsList.length,
      detail:
        dashboardStats.newPatientsToday > 0
          ? `${dashboardStats.newPatientsToday} new registrations`
          : "No new registrations",
      icon: PeopleIcon,
      accent: palette.blue,
      gradient: gradients.blue,
    },
    {
      title: "Today's Appts",
      value: dashboardStats.todayAppointments.length,
      detail: `${dashboardStats.completedToday.length} completed · ${dashboardStats.pendingToday.length} pending`,
      icon: TodayIcon,
      accent: palette.green,
      gradient: gradients.green,
    },
    {
      title: "Upcoming Visits",
      value: dashboardStats.upcomingAppointments.length,
      detail: `${appointments.length} total appointments`,
      icon: EventIcon,
      accent: palette.teal,
      gradient: gradients.teal,
    },
    {
      title: "Present Staff",
      value: dashboardStats.presentToday,
      detail: `${totalEmployees} staff present`,
      icon: GroupsIcon,
      accent: palette.violet,
      gradient: gradients.violet,
    },
    {
      title: "Pending Leave",
      value: hrSummary.pendingLeaves || 0,
      detail: `${dashboardStats.onLeaveToday} on leave today`,
      icon: EventAvailableIcon,
      accent: palette.amber,
      gradient: gradients.amber,
    },
    {
      title: "Today's Registrations",
      value: dashboardStats.newPatientsToday,
      detail: `${patientsList.length} total registered patients`,
      icon: PeopleIcon,
      accent: palette.indigo, 
      gradient: gradients.indigo,
    },
  ];

  return (
    <Box
      sx={{
        width: "100%",
        p: { xs: 1.5, sm: 2, lg: 2.5, xl: 3 },
        background: (theme) =>
          theme.palette.mode === "dark" ? "transparent" : palette.page,
        minHeight: "100%",
      }}
    >
      <Paper elevation={0} sx={{ ...glassSx, p: 0, mb: 2, overflow: "hidden" }}>
        <Box
          sx={{
            background: gradients.indigo,
            px: { xs: 2, md: 2.5 },
            py: { xs: 1.75, md: 2 },
            display: "flex",
            flexDirection: { xs: "column", sm: "row" },
            alignItems: "center",
            justifyContent: "space-between",
            gap: { xs: 1.5, sm: 2 },
            width: "100%",
          }}
        >
          <Stack direction="row" spacing={1.5} alignItems="center">
            <Avatar
              sx={{
                bgcolor: "rgba(255,255,255,0.22)",
                color: "#fff",
                width: 48,
                height: 48,
              }}
            >
              <LocalHospitalIcon />
            </Avatar>
            <Box>
              <Typography variant="h5" sx={{ fontWeight: 950, color: "#fff" }}>
                Hospital Overview
              </Typography>
              <Typography
                sx={{
                  color: "rgba(255,255,255,0.85)",
                  fontWeight: 700,
                  fontSize: 13,
                }}
              >
                {formatTodayLabel()} · Live dashboard
              </Typography>
            </Box>
          </Stack>
          <Button
            startIcon={<AddCircleIcon />}
            component={Link}
            to="/appointments"
            variant="contained"
            sx={{
              alignSelf: { xs: "stretch", md: "center" },
              borderRadius: 2.5,
              height: 42,
              px: 2.5,
              fontWeight: 900,
              textTransform: "none",
              color: "#3730a3",
              bgcolor: "#fff",
              boxShadow: "0 6px 18px rgba(0,0,0,0.15)",
              "&:hover": { bgcolor: "rgba(255,255,255,0.92)" },
              ml: { md: "auto" },
            }}
          >
            Book Appointment
          </Button>
        </Box>
      </Paper>

      {loading && <LinearProgress sx={{ mb: 2, borderRadius: 999 }} />}

      <Grid
        container
        spacing={{ xs: 1.25, lg: 1.5 }}
        alignItems="stretch"
        sx={{ mb: { xs: 1.5, lg: 2 } }}
      >
        {topMetrics.map((metric) => (
          <Grid
            size={{ xs: 12, sm: 6, md: 2 }}
            key={metric.title}
          >
            <StatCard {...metric} />
          </Grid>
        ))}
      </Grid>

      <Grid
        container
        spacing={{ xs: 1.25, lg: 1.5 }}
        alignItems="stretch"
        sx={{ mb: { xs: 1.5, lg: 2 } }}
      >
        <Grid size={{ xs: 12, md: 4 }}>
          <SectionCard
            title="Today's Activity"
            subtitle="OPD, admissions & discharges"
            gradient={gradients.cyan}
          >
            <Stack spacing={1.25}>
              {[
                {
                  label: "OPD Visits",
                  value: dashboardStats.todayOpd,
                  icon: LocalHospitalIcon,
                  color: palette.blue,
                  bg: "rgba(37,99,235,0.08)",
                },
                {
                  label: "IPD Admissions",
                  value: dashboardStats.todayAdmissions,
                  icon: LoginIcon,
                  color: palette.green,
                  bg: "rgba(5,150,105,0.08)",
                },
                {
                  label: "Discharges",
                  value: dashboardStats.todayDischarges,
                  icon: LogoutIcon,
                  color: palette.amber,
                  bg: "rgba(217,119,6,0.08)",
                },
              ].map((item) => (
                <Paper
                  key={item.label}
                  elevation={0}
                  sx={{
                    p: 1,
                    borderRadius: 3,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    bgcolor: item.bg,
                    border: `1px solid ${item.color}22`,
                  }}
                >
                  <Stack direction="row" spacing={1.25} alignItems="center">
                    <Avatar
                      sx={{
                        width: 38,
                        height: 38,
                        bgcolor: `${item.color}22`,
                        color: item.color,
                      }}
                    >
                      <item.icon sx={{ fontSize: 18 }} />
                    </Avatar>
                    <Box>
                      <Typography
                        variant="body2"
                        sx={{ fontWeight: 800, color: "text.primary" }}
                      >
                        {item.label}
                      </Typography>
                      <Typography
                        variant="caption"
                        sx={{ color: palette.muted, fontWeight: 700 }}
                      >
                        Today
                      </Typography>
                    </Box>
                  </Stack>
                  <Typography
                    variant="h6"
                    sx={{ fontWeight: 950, color: item.color }}
                  >
                    {item.value}
                  </Typography>
                </Paper>
              ))}
            </Stack>
          </SectionCard>
        </Grid>

        <Grid size={{ xs: 12, md: 4 }}>
          <SectionCard
            title="Today's Appointments"
            subtitle="Completion status for today"
            gradient={gradients.green}
          >
            <Grid container spacing={1}>
              {[
                {
                  label: "Total",
                  value: dashboardStats.todayAppointments.length,
                  color: palette.blue,
                  bg: "rgba(37,99,235,0.1)",
                },
                {
                  label: "Completed",
                  value: dashboardStats.completedToday.length,
                  color: palette.green,
                  bg: "rgba(5,150,105,0.1)",
                },
                {
                  label: "Pending",
                  value: dashboardStats.pendingToday.length,
                  color: palette.amber,
                  bg: "rgba(217,119,6,0.1)",
                },
              ].map((item) => (
                <Grid size={{ xs: 12, sm: 4 }} key={item.label}>
                  <Paper
                    elevation={0}
                    sx={{
                      p: 1,
                      borderRadius: 3,
                      textAlign: "center",
                      bgcolor: item.bg,
                      border: `1px solid ${item.color}22`,
                    }}
                  >
                    <Typography
                      variant="h6"
                      sx={{ fontWeight: 900, color: item.color }}
                    >
                      {item.value}
                    </Typography>
                    <Typography
                      variant="caption"
                      sx={{ color: palette.muted, fontWeight: 700 }}
                    >
                      {item.label}
                    </Typography>
                  </Paper>
                </Grid>
              ))}
            </Grid>

            <Stack direction="row" spacing={1} sx={{ mt: 2, flexWrap: "wrap" }}>
              <Chip
                size="small"
                label={`${dashboardStats.todayAppointments.length} appointments`}
                color="primary"
                sx={{ fontWeight: 800, borderRadius: 2 }}
              />
              <Chip
                size="small"
                label={`${dashboardStats.completedToday.length} done`}
                color="success"
                sx={{ fontWeight: 800, borderRadius: 2 }}
              />
              <Chip
                size="small"
                label={`${dashboardStats.pendingToday.length} pending`}
                color="warning"
                sx={{ fontWeight: 800, borderRadius: 2 }}
              />
            </Stack>
          </SectionCard>
        </Grid>

        <Grid size={{ xs: 12, md: 4 }}>
          <SectionCard
            title="Staff Attendance"
            subtitle="Today's HR snapshot"
            gradient={gradients.violet}
          >
            <Grid container spacing={1}>
              {[
                {
                  label: "Total Employees",
                  value: totalEmployees,
                  color: palette.blue,
                  bg: "rgba(37,99,235,0.1)",
                },
                {
                  label: "Present Today",
                  value: dashboardStats.presentToday,
                  color: palette.green,
                  bg: "rgba(5,150,105,0.1)",
                },
                {
                  label: "Absent Today",
                  value: dashboardStats.absentToday,
                  color: palette.red,
                  bg: "rgba(220,38,38,0.1)",
                },
                {
                  label: "On Leave",
                  value: dashboardStats.onLeaveToday,
                  color: palette.amber,
                  bg: "rgba(217,119,6,0.1)",
                },
              ].map((item) => (
                <Grid size={{ xs: 6 }} key={item.label}>
                  <Paper
                    elevation={0}
                    sx={{
                      p: 0.85,
                      borderRadius: 3,
                      textAlign: "center",
                      bgcolor: item.bg,
                      border: `1px solid ${item.color}22`,
                    }}
                  >
                    <Typography
                      variant="h6"
                      sx={{
                        fontWeight: 900,
                        color: item.color,
                        lineHeight: 1.1,
                      }}
                    >
                      {item.value}
                    </Typography>
                    <Typography
                      variant="caption"
                      sx={{ color: palette.muted, fontWeight: 700 }}
                    >
                      {item.label}
                    </Typography>
                  </Paper>
                </Grid>
              ))}
            </Grid>
          </SectionCard>
        </Grid>
      </Grid>

      <Grid container spacing={2} sx={{ mb: 2 }}>
        <Grid size={{ xs: 12, lg: 6 }}>
          <SectionCard
            title="Upcoming Appointments"
            subtitle="Next scheduled visits"
            gradient={gradients.blue}
            action={
              <Button
                size="small"
                endIcon={<ArrowForwardIcon />}
                component={Link}
                to="/appointments"
                sx={{ fontWeight: 800, textTransform: "none" }}
              >
                View All
              </Button>
            }
          >
            <TableContainer>
              <Table size="small">
                <TableHead sx={tableHeadSx(gradients.blue)}>
                  <TableRow>
                    <TableCell>Time</TableCell>
                    <TableCell>Patient</TableCell>
                    <TableCell>Doctor</TableCell>
                    <TableCell>Status</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {dashboardStats.upcomingAppointments.map(
                    (appointment, index) => (
                      <TableRow key={appointment.id || index} hover>
                        <TableCell sx={{ fontWeight: 800 }}>
                          {formatTime(appointment.date)}
                        </TableCell>
                        <TableCell sx={{ fontWeight: 800 }}>
                          {getPatientName(appointment.patientId, appointment)}
                        </TableCell>
                        <TableCell>{appointment.doctorName || "N/A"}</TableCell>
                        <TableCell>
                          <Chip
                            size="small"
                            label={appointment.status || "Booked"}
                            color={statusChipColor(
                              appointment.status || "Booked",
                            )}
                            sx={{ fontWeight: 800 }}
                          />
                        </TableCell>
                      </TableRow>
                    ),
                  )}
                  {!dashboardStats.upcomingAppointments.length && (
                    <TableRow>
                      <TableCell
                        colSpan={4}
                        align="center"
                        sx={{ py: 3, color: palette.muted, fontWeight: 800 }}
                      >
                        No upcoming appointments found.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </SectionCard>
        </Grid>

        <Grid size={{ xs: 12, lg: 6 }}>
          <StaffCheckInCard
            employees={employeesList}
            attendanceRows={attendanceRows}
            onCheckIn={handleCheckIn}
            onCheckOut={handleCheckOut}
            selectedEmpId={selectedEmpId}
            setSelectedEmpId={setSelectedEmpId}
          />
        </Grid>
      </Grid>

      <Grid container spacing={2} sx={{ mb: 2 }}>
        <Grid size={{ xs: 12 }}>
          <SectionCard
            title="Attendance Summary"
            subtitle="Daily attendance, late entry, half day and absent tracking"
            gradient={gradients.blue}
            // action={
            //   <Button
            //     size="small"
            //     component={Link}
            //     to="/hr"
            //     endIcon={<ArrowForwardIcon />}
            //     sx={{ fontWeight: 800, textTransform: "none" }}
            //   >
            //     View All
            //   </Button>
            // }
          >
            <TableContainer>
              <Table size="small">
                <TableHead sx={tableHeadSx(gradients.blue)}>
                  <TableRow>
                    <TableCell>Date</TableCell>
                    <TableCell>Employee Name</TableCell>
                    <TableCell>In</TableCell>
                    <TableCell>Out</TableCell>
                    <TableCell>Hours</TableCell>
                    <TableCell>Overtime</TableCell>
                    <TableCell>Status</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {attendanceRows.map((row, index) => {
                    const item = getAttendanceDetails(row);
                    return (
                      <TableRow key={index} hover>
                        <TableCell sx={{ fontWeight: 700, color: palette.muted }}>
                          {formatDisplayDate(item.date)}
                        </TableCell>
                        <TableCell sx={{ fontWeight: 800 }}>
                          {item.name}
                        </TableCell>
                        <TableCell>{formatTime(item.in)}</TableCell>
                        <TableCell>{formatTime(item.out)}</TableCell>
                        <TableCell>{item.hours}</TableCell>
                        <TableCell>{item.overtime}</TableCell>
                        <TableCell>
                          <Chip
                            size="small"
                            label={item.status}
                            color={statusChipColor(item.status)}
                            sx={{ fontWeight: 800 }}
                          />
                        </TableCell>
                      </TableRow>
                    );
                  })}
                  {!attendanceRows.length && (
                    <TableRow>
                      <TableCell
                        colSpan={7}
                        align="center"
                        sx={{ py: 3, color: palette.muted, fontWeight: 800 }}
                      >
                        No attendance records found for today.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </SectionCard>
        </Grid>
      </Grid>

      <Grid container spacing={2}>
        {dashboardStats.bedOccupancy.map((ward) => (
          <Grid key={ward.roomType} size={{ xs: 12, sm: 6, lg: 4, xl: 3 }}>
            <BedOccupancyCard
              label={ward.label}
              occupied={ward.occupied}
              total={ward.total}
              patients={ward.patients}
              accent={ward.accent}
              gradient={ward.gradient}
              onViewDetails={() => {
                setSelectedWard(ward);
                setOpenPatients(true);
              }}
            />
          </Grid>
        ))}
      </Grid>

      <Dialog
        open={openPatients}
        onClose={() => setOpenPatients(false)}
        maxWidth="lg"
        fullWidth
      >
        <DialogTitle
          sx={{
            background: gradients.blue,
            color: "#fff",
            fontWeight: 800,
          }}
        >
          <Stack
            direction="row"
            justifyContent="space-between"
            alignItems="center"
          >
            <Stack direction="row" spacing={1} alignItems="center">
              <BedIcon />
              <Typography variant="h6" fontWeight={800}>
                {selectedWard?.label} Patients
              </Typography>
            </Stack>
            <Chip
              label={`${selectedWard?.occupied || 0}/${selectedWard?.total || 0} Beds`}
              sx={{
                bgcolor: "rgba(255,255,255,.2)",
                color: "#fff",
                fontWeight: 700,
              }}
            />
          </Stack>
        </DialogTitle>

        <DialogContent sx={{ mt: 2 }}>
          <Stack
            direction={{ xs: "column", sm: "row" }}
            justifyContent="space-between"
            mb={2}
            spacing={2}
          >
            <TextField
              size="small"
              placeholder="Search Patient..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon />
                  </InputAdornment>
                ),
              }}
              sx={{ width: { xs: "100%", sm: 320 } }}
            />

            <Chip
              color="primary"
              label={`Patients : ${selectedWard?.patients?.length || 0}`}
            />
          </Stack>

          <TableContainer
            component={Paper}
            elevation={0}
            sx={{ borderRadius: 3, border: "1px solid #E5E7EB" }}
          >
            <Table>
              <TableHead>
                <TableRow sx={{ bgcolor: "#EFF6FF" }}>
                  <TableCell>Bed No</TableCell>
                  <TableCell>Patient</TableCell>
                  <TableCell>Doctor</TableCell>
                  <TableCell>Admit Date</TableCell>
                  <TableCell align="center">Status</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {selectedWard?.patients
                  ?.filter((patient) =>
                    patient.name.toLowerCase().includes(search.toLowerCase()),
                  )
                  .map((patient, index) => (
                    <TableRow key={`${patient.bedNo}-${index}`} hover>
                      <TableCell>
                        <Typography fontWeight={700}>
                          {patient.bedNo}
                        </Typography>
                      </TableCell>
                      <TableCell>{patient.name}</TableCell>
                      <TableCell>{patient.doctor || "Dr. Rao"}</TableCell>
                      <TableCell>
                        {patient.admitDate || "10-Jul-2026"}
                      </TableCell>
                      <TableCell align="center">
                        <Chip
                          size="small"
                          label={patient.status || "Stable"}
                          color={
                            patient.status === "Critical"
                              ? "error"
                              : patient.status === "Observation"
                                ? "warning"
                                : "success"
                          }
                        />
                      </TableCell>
                    </TableRow>
                  ))}
              </TableBody>
            </Table>
          </TableContainer>
        </DialogContent>

        <DialogActions sx={{ p: 2 }}>
          <Button variant="outlined" onClick={() => setOpenPatients(false)}>
            Close
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
