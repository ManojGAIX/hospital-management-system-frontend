import { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Avatar,
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  IconButton,
  InputAdornment,
  LinearProgress,
  Paper,
  Stack,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tabs,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import Grid from "@mui/material/Grid";
import { Link } from "react-router-dom";

import AcUnitIcon from "@mui/icons-material/AcUnit";
import AddShoppingCartIcon from "@mui/icons-material/AddShoppingCart";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import AssignmentTurnedInIcon from "@mui/icons-material/AssignmentTurnedIn";
import AutorenewIcon from "@mui/icons-material/Autorenew";
import CategoryIcon from "@mui/icons-material/Category";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import ErrorOutlineIcon from "@mui/icons-material/ErrorOutlined";
import FileUploadIcon from "@mui/icons-material/FileUpload";
import Inventory2Icon from "@mui/icons-material/Inventory2";
import LocalHospitalIcon from "@mui/icons-material/LocalHospital";
import LocalPharmacyIcon from "@mui/icons-material/LocalPharmacy";
import LocalShippingIcon from "@mui/icons-material/LocalShipping";
import MedicationIcon from "@mui/icons-material/Medication";
import PendingActionsIcon from "@mui/icons-material/PendingActions";
import ReceiptLongIcon from "@mui/icons-material/ReceiptLong";
import RepeatIcon from "@mui/icons-material/Repeat";
import SearchIcon from "@mui/icons-material/Search";
import StorageIcon from "@mui/icons-material/Storage";
import VisibilityIcon from "@mui/icons-material/Visibility";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";

import { getMedicines, getLowStockMedicines } from "../api/medicineApi";
import { getPharmacyHistory } from "../api/pharmacyApi";
import { getPrescriptions, updatePrescription } from "../api/prescriptionApi";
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
  cyan: "#0891b2",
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
  borderRadius: 4,
  border: "1px solid rgba(255,255,255,0.75)",
  background: "rgba(255,255,255,0.72)",
  backdropFilter: "blur(18px)",
  WebkitBackdropFilter: "blur(18px)",
  boxShadow:
    "0 8px 32px rgba(15, 23, 42, 0.06), inset 0 1px 0 rgba(255,255,255,0.9)",
};

const cardSx = {
  borderRadius: 4,
  border: "1px solid #e5eaf1",
  boxShadow: "0 10px 28px rgba(15,23,42,.06)",
  overflow: "hidden",
  bgcolor: "#fff",
};

const numberFormatter = new Intl.NumberFormat("en-IN");

const dateValue = (value) => (value ? new Date(value).getTime() : 0);
const isToday = (value) => {
  if (!value) return false;
  const date = new Date(value);
  const now = new Date();
  return (
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth() &&
    date.getDate() === now.getDate()
  );
};

const getQuantity = (item) =>
  Number(
    item.quantity ??
      item.stock ??
      item.availableQuantity ??
      item.currentStock ??
      0,
  );
const getExpiry = (item) =>
  item.expiryDate || item.expiry || item.expiry_date || "";
const getName = (item) =>
  getMedicineLabel(item) ||
  item.name ||
  item.medicineName ||
  "Unnamed medicine";
const getCategory = (item) =>
  item.category ||
  item.group ||
  item.type ||
  item.medicineCategory ||
  "General";
const getBatch = (item) =>
  item.batchNo || item.batchNumber || item.batch || "N/A";
const getReorderLevel = (item) =>
  Number(item.reorderLevel ?? item.minimumStock ?? 10);
const getSupplier = (item) =>
  item.supplierName || item.supplier || item.manufacturer || "Default Vendor";
const getRackLocation = (item) =>
  item.rackLocation || item.rack || item.shelf || item.location || "Rack A-01";

const getPrescriptionDate = (rx) =>
  rx.createdAt ||
  rx.created_at ||
  rx.updatedAt ||
  rx.updated_at ||
  rx.date ||
  "";

const getBillDate = (bill) =>
  bill.billDate || bill.createdAt || bill.date || bill.created_at;
const getPatientName = (bill) =>
  bill.patientName || bill.patient || bill.customerName || "Walk-in Patient";
const getDoctorName = (bill) =>
  bill.doctorName || bill.doctor || bill.prescribedBy || "N/A";
const getItemCount = (bill) =>
  Array.isArray(bill.items)
    ? bill.items.length
    : Array.isArray(bill.billItems)
      ? bill.billItems.length
      : bill.itemCount || 1;

function StatCard({
  title,
  value,
  detail,
  icon: Icon,
  accent,
  gradient,
  onClick,
  to,
  badge,
}) {
  const content = (
    <Paper
      elevation={0}
      sx={{
        textDecoration: "none",
        color: "#fff",
        position: "relative",
        overflow: "hidden",
        borderRadius: 4,
        background: gradient,
        minHeight: 135,
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        p: 2,
        transition: "transform 0.25s ease, box-shadow 0.25s ease",
        cursor: to || onClick ? "pointer" : "default",
        "&:hover":
          to || onClick
            ? {
                transform: "translateY(-4px)",
                boxShadow: `0 18px 42px ${accent}44, 0 6px 16px rgba(0,0,0,0.12)`,
              }
            : {},
        "&::before": {
          content: '""',
          position: "absolute",
          top: -20,
          right: -20,
          width: 90,
          height: 90,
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
            alignItems: "flex-start",
            justifyContent: "space-between",
            gap: 1,
            mb: 1.2,
          }}
        >
          <Typography
            variant="caption"
            sx={{
              color: "rgba(255,255,255,0.92)",
              fontWeight: 800,
              textTransform: "uppercase",
              letterSpacing: 0.6,
              fontSize: "0.7rem",
              lineHeight: 1.25,
              minWidth: 0,
            }}
          >
            {title}
          </Typography>
          <Box
            sx={{
              width: 36,
              height: 36,
              flexShrink: 0,
              borderRadius: 2.5,
              display: "grid",
              placeItems: "center",
              bgcolor: "rgba(255,255,255,0.22)",
              boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.3)",
            }}
          >
            <Icon sx={{ fontSize: 19, color: "#fff" }} />
          </Box>
        </Box>

        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 0.75,
          }}
        >
          <Typography
            variant="h3"
            sx={{
              fontWeight: 900,
              color: "#fff",
              lineHeight: 1,
              fontVariantNumeric: "tabular-nums",
              fontSize: { xs: "1.5rem", sm: "1.75rem", md: "1.9rem" },
            }}
          >
            {value}
          </Typography>
          {badge && (
            <Chip
              label={badge}
              size="small"
              sx={{
                bgcolor: "rgba(255,255,255,0.25)",
                color: "#fff",
                fontWeight: 800,
                fontSize: "0.65rem",
                height: 20,
                maxWidth: "100%",
              }}
            />
          )}
        </Box>
      </Box>

      <Typography
        sx={{
          mt: 1.2,
          color: "rgba(255,255,255,0.88)",
          fontWeight: 700,
          fontSize: "0.88rem",
          lineHeight: 1.3,
          position: "relative",
          zIndex: 1,
        }}
      >
        {detail}
      </Typography>
    </Paper>
  );

  if (to) {
    return (
      <Link
        to={to}
        style={{ textDecoration: "none", color: "inherit", display: "block" }}
      >
        {content}
      </Link>
    );
  }

  return <Box onClick={onClick}>{content}</Box>;
}

export default function PharmacyDashboard() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [tabIndex, setTabIndex] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");
  const [globalSearch, setGlobalSearch] = useState("");
  const [selectedRx, setSelectedRx] = useState(null);
  const [verifying, setVerifying] = useState(false);

  const [data, setData] = useState({
    medicines: [],
    lowStock: [],
    bills: [],
    prescriptions: [],
  });

  const loadData = async () => {
    setLoading(true);
    setError("");
    const [medicineResult, lowStockResult, billResult, prescriptionResult] =
      await Promise.allSettled([
        getMedicines(),
        getLowStockMedicines(),
        getPharmacyHistory(),
        getPrescriptions(),
      ]);

    const valueOf = (result) =>
      result.status === "fulfilled"
        ? Array.isArray(result.value?.data)
          ? result.value.data
          : []
        : [];

    const loaded = {
      medicines: valueOf(medicineResult),
      lowStock: valueOf(lowStockResult),
      bills: valueOf(billResult),
      prescriptions: valueOf(prescriptionResult),
    };
    setData(loaded);

    if (
      [medicineResult, billResult, prescriptionResult].every(
        (res) => res.status === "rejected",
      )
    ) {
      setError(
        "Live pharmacy operational data could not be loaded right now. Please check the server connection.",
      );
    }
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  // Compute Pharmacy Metrics (No Revenue/Sales)
  const metrics = useMemo(() => {
    const totalMedicines = data.medicines.length;

    const outOfStock = data.medicines.filter((med) => getQuantity(med) <= 0);

    const lowStock = data.lowStock.length
      ? data.lowStock
      : data.medicines.filter(
          (med) =>
            getQuantity(med) > 0 && getQuantity(med) <= getReorderLevel(med),
        );

    const nearExpiry = data.medicines.filter((med) => {
      const expiry = dateValue(getExpiry(med));
      const days = (expiry - Date.now()) / 86400000;
      return expiry && days >= 0 && days <= 90;
    });

    const pendingRx = data.prescriptions.filter((rx) =>
      /pending|new|draft/i.test(String(rx.status || "pending")),
    );

    const dispensedTodayBills = data.bills.filter((bill) =>
      isToday(getBillDate(bill)),
    );

    const dispensedTodayRx = data.prescriptions.filter(
      (rx) =>
        isToday(rx.dispensedAt || rx.updatedAt || rx.created_at) &&
        /dispensed|completed|fulfilled/i.test(String(rx.status || "")),
    );

    const totalDispensedToday = Math.max(
      dispensedTodayBills.length,
      dispensedTodayRx.length,
    );

    const activeInStock = Math.max(
      0,
      totalMedicines - outOfStock.length - lowStock.length,
    );

    const inStockPct = totalMedicines
      ? Math.round((activeInStock / totalMedicines) * 100)
      : 0;
    const lowStockPct = totalMedicines
      ? Math.round((lowStock.length / totalMedicines) * 100)
      : 0;
    const outOfStockPct = totalMedicines
      ? Math.round((outOfStock.length / totalMedicines) * 100)
      : 0;

    return {
      totalMedicines,
      outOfStock,
      lowStock,
      nearExpiry,
      pendingRx,
      dispensedToday: totalDispensedToday,
      activeInStock,
      inStockPct,
      lowStockPct,
      outOfStockPct,
    };
  }, [data]);

  // Global Instant Medicine & Shelf Location Search Results
  const globalSearchResults = useMemo(() => {
    if (!globalSearch.trim()) return [];
    const q = globalSearch.toLowerCase();
    return data.medicines
      .filter(
        (m) =>
          getName(m).toLowerCase().includes(q) ||
          getBatch(m).toLowerCase().includes(q) ||
          getCategory(m).toLowerCase().includes(q) ||
          getRackLocation(m).toLowerCase().includes(q),
      )
      .slice(0, 5);
  }, [data.medicines, globalSearch]);

  // Recent Dispensed Billing Log
  const recentBills = useMemo(() => {
    return [...data.bills]
      .sort((a, b) => dateValue(getBillDate(b)) - dateValue(getBillDate(a)))
      .slice(0, 5);
  }, [data.bills]);

  // Reorder & Replenishment Queue items
  const reorderQueue = useMemo(() => {
    return [...data.medicines]
      .filter((m) => getQuantity(m) <= getReorderLevel(m))
      .sort((a, b) => getQuantity(a) - getQuantity(b))
      .slice(0, 5);
  }, [data.medicines]);

  // Fast moving / Available Medicines
  const fastMovingMedicines = useMemo(() => {
    return [...data.medicines]
      .filter((m) => getQuantity(m) > 0)
      .sort((a, b) => getQuantity(b) - getQuantity(a))
      .slice(0, 5);
  }, [data.medicines]);

  // Critical Return-to-Vendor Expiry Register (<60 days)
  const vendorReturnList = useMemo(() => {
    return data.medicines
      .filter((med) => {
        const expiry = dateValue(getExpiry(med));
        const days = (expiry - Date.now()) / 86400000;
        return expiry && days >= 0 && days <= 60;
      })
      .sort((a, b) => dateValue(getExpiry(a)) - dateValue(getExpiry(b)))
      .slice(0, 5);
  }, [data.medicines]);

  const criticalAlerts = useMemo(() => {
    const lowStockItems = data.medicines.filter(
      (m) => getQuantity(m) <= getReorderLevel(m),
    );
    const expiringSoonItems = data.medicines.filter((m) => {
      const expiry = dateValue(getExpiry(m));
      const days = (expiry - Date.now()) / 86400000;
      return expiry && days >= 0 && days <= 30;
    });

    const uniqueMap = new Map();
    [...lowStockItems, ...expiringSoonItems].forEach((item) => {
      const key = item.id || `${getName(item)}-${getBatch(item)}`;
      if (!uniqueMap.has(key)) {
        uniqueMap.set(key, item);
      }
    });

    return [...uniqueMap.values()]
      .sort((a, b) => getQuantity(a) - getQuantity(b))
      .slice(0, 5);
  }, [data.medicines]);

  // Filtered Watchlist items for table
  const filteredWatchlist = useMemo(() => {
    let items = [...data.medicines];

    if (tabIndex === 1) {
      // Out of stock
      items = items.filter((m) => getQuantity(m) <= 0);
    } else if (tabIndex === 2) {
      // Low stock
      items = items.filter(
        (m) => getQuantity(m) > 0 && getQuantity(m) <= getReorderLevel(m),
      );
    } else if (tabIndex === 3) {
      // Expiring soon
      items = items.filter((m) => {
        const expiry = dateValue(getExpiry(m));
        const days = (expiry - Date.now()) / 86400000;
        return expiry && days >= 0 && days <= 90;
      });
    } else {
      // All Watchlist: items with warning stock or near expiry sorted by lowest stock
      items = items
        .filter(
          (m) =>
            getQuantity(m) <= getReorderLevel(m) ||
            (dateValue(getExpiry(m)) &&
              (dateValue(getExpiry(m)) - Date.now()) / 86400000 <= 90),
        )
        .sort((a, b) => getQuantity(a) - getQuantity(b));
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      items = items.filter(
        (m) =>
          getName(m).toLowerCase().includes(q) ||
          getBatch(m).toLowerCase().includes(q) ||
          getCategory(m).toLowerCase().includes(q),
      );
    }

    return items;
  }, [data.medicines, tabIndex, searchQuery]);

  const handleVerifyPrescription = async (rxId) => {
    if (!rxId) return;
    setVerifying(true);
    try {
      await updatePrescription(rxId, { status: "Verified" });
      setSelectedRx(null);
      await loadData();
    } catch (err) {
      console.error(err);
    } finally {
      setVerifying(false);
    }
  };

  return (
    <Box
      sx={{
        width: "100%",
        p: { xs: 1.5, sm: 2, lg: 2.5, xl: 3 },
        background: (theme) =>
          theme.palette.mode === "dark" ? "transparent" : palette.page,
        minHeight: "100vh",
      }}
    >
      {/* GLOSSY HERO HEADER BANNER WITH INSTANT MEDICINE & SHELF FINDER */}
      <Paper
        elevation={0}
        sx={{ ...glassSx, p: 0, mb: 2.5, overflow: "hidden" }}
      >
        <Box
          sx={{
            background: gradients.indigo,
            px: { xs: 2, md: 3 },
            py: { xs: 2, md: 2.5 },
            display: "flex",
            flexDirection: { xs: "column", lg: "row" },
            alignItems: { xs: "stretch", lg: "center" },
            justifyContent: "space-between",
            gap: 2,
          }}
        >
          <Stack direction="row" spacing={2} alignItems="center">
            <Avatar
              sx={{
                bgcolor: "rgba(255,255,255,0.22)",
                color: "#fff",
                width: 52,
                height: 52,
                boxShadow: "0 8px 20px rgba(0,0,0,0.15)",
              }}
            >
              <MedicationIcon sx={{ fontSize: 30 }} />
            </Avatar>
            <Box sx={{ minWidth: 0 }}>
              <Stack
                direction="row"
                spacing={1}
                alignItems="center"
                flexWrap="wrap"
                useFlexGap
              >
                <Typography
                  variant="h4"
                  sx={{
                    fontWeight: 800,
                    color: "#fff",
                    fontSize: { xs: "1.25rem", sm: "1.45rem", md: "1.6rem" },
                    lineHeight: 1.2,
                  }}
                >
                  Pharmacy Operations Portal
                </Typography>
                <Chip
                  label="LIVE CLINICAL"
                  size="small"
                  sx={{
                    bgcolor: "rgba(255,255,255,0.22)",
                    color: "#fff",
                    fontWeight: 900,
                    fontSize: 10,
                    letterSpacing: 0.5,
                  }}
                />
              </Stack>
              <Typography
                sx={{
                  color: "rgba(255,255,255,0.85)",
                  fontWeight: 650,
                  fontSize: 13.5,
                  mt: 0.3,
                }}
              >
                Stock monitoring, shelf location finder, cold chain monitoring &
                dispensing.
              </Typography>
            </Box>
          </Stack>

          {/* Quick Shelf Location Search Input */}
          <Box sx={{ position: "relative", minWidth: { xs: "100%", sm: 240, lg: 240, xl: 300 } }}>
            <TextField
              size="small"
              placeholder="Find medicine / rack location..."
              value={globalSearch}
              onChange={(e) => setGlobalSearch(e.target.value)}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon
                        sx={{ color: "rgba(255,255,255,0.7)", fontSize: 20 }}
                      />
                    </InputAdornment>
                  ),
                },
              }}
              sx={{
                width: "100%",
                "& .MuiOutlinedInput-root": {
                  borderRadius: 3,
                  bgcolor: "rgba(255,255,255,0.15)",
                  color: "#fff",
                  fontWeight: 700,
                  "& fieldset": { borderColor: "rgba(255,255,255,0.3)" },
                  "&:hover fieldset": { borderColor: "#fff" },
                  "& input::placeholder": {
                    color: "rgba(255,255,255,0.7)",
                    opacity: 1,
                  },
                },
              }}
            />

            {/* Dropdown Live Results */}
            {globalSearchResults.length > 0 && (
              <Paper
                elevation={6}
                sx={{
                  position: "absolute",
                  top: 48,
                  left: 0,
                  right: 0,
                  zIndex: 99,
                  borderRadius: 3,
                  p: 1,
                  bgcolor: "#fff",
                  boxShadow: "0 12px 32px rgba(15,23,42,0.18)",
                }}
              >
                {globalSearchResults.map((med) => (
                  <Box
                    key={med.id}
                    component={Link}
                    to="/PharmacyBilling"
                    sx={{
                      p: 1,
                      borderRadius: 2,
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      textDecoration: "none",
                      color: "inherit",
                      "&:hover": { bgcolor: "#f1f5f9" },
                    }}
                  >
                    <Box>
                      <Typography
                        sx={{
                          fontWeight: 800,
                          fontSize: 13,
                          color: palette.ink,
                        }}
                      >
                        {getName(med)}
                      </Typography>
                      <Typography sx={{ fontSize: 11, color: palette.muted }}>
                        📍 {getRackLocation(med)} · Batch: {getBatch(med)}
                      </Typography>
                    </Box>
                    <Chip
                      label={`${getQuantity(med)} in stock`}
                      size="small"
                      color={getQuantity(med) <= 0 ? "error" : "success"}
                      sx={{ fontWeight: 800, fontSize: 10, height: 20 }}
                    />
                  </Box>
                ))}
              </Paper>
            )}
          </Box>

          <Stack
            direction="row"
            spacing={1.2}
            flexWrap="wrap"
            alignItems="center"
            sx={{ flexShrink: 0 }}
          >
            <Button
              component={Link}
              to="/PharmacyBilling"
              variant="contained"
              startIcon={<AddShoppingCartIcon />}
              sx={{
                borderRadius: 2.5,
                height: 42,
                px: 2.2,
                fontWeight: 800,
                textTransform: "none",
                whiteSpace: "nowrap",
                color: "#1e1b4b",
                bgcolor: "#fff",
                boxShadow: "0 6px 18px rgba(0,0,0,0.15)",
                "&:hover": { bgcolor: "rgba(255,255,255,0.92)" },
              }}
            >
              New Bill / Dispense
            </Button>
            <Tooltip title="Refresh live pharmacy data">
              <IconButton
                onClick={loadData}
                sx={{
                  bgcolor: "rgba(255,255,255,0.18)",
                  color: "#fff",
                  borderRadius: 2.5,
                  width: 42,
                  height: 42,
                  "&:hover": { bgcolor: "rgba(255,255,255,0.28)" },
                }}
              >
                <AutorenewIcon />
              </IconButton>
            </Tooltip>
          </Stack>
        </Box>
      </Paper>

      {error && (
        <Alert severity="warning" sx={{ mb: 2.5, borderRadius: 3 }}>
          {error}
        </Alert>
      )}
      {loading && <LinearProgress sx={{ mb: 2.5, borderRadius: 999 }} />}

      {/* 6 FULL GLOSSY KPI CARDS (Matching Main Dashboard StatCard Design) */}
      <Grid container spacing={2} sx={{ mb: 2.5 }} alignItems="stretch">
        <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2 }}>
          <StatCard
            title="Total Medicines"
            value={numberFormatter.format(metrics.totalMedicines)}
            detail={`${metrics.activeInStock} items safely in stock`}
            icon={MedicationIcon}
            accent={palette.teal}
            gradient={gradients.teal}
            to="/medicines"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2 }}>
          <StatCard
            title="Pending Verification"
            value={numberFormatter.format(metrics.pendingRx.length)}
            detail="Review pending prescriptions"
            icon={PendingActionsIcon}
            accent={palette.blue}
            gradient={gradients.blue}
            badge={metrics.pendingRx.length ? "ACTION NEEDED" : "CLEAR"}
            to="/prescriptions"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2 }}>
          <StatCard
            title="Dispensed Today"
            value={numberFormatter.format(metrics.dispensedToday)}
            detail="Completed clinical bills"
            icon={CheckCircleIcon}
            accent={palette.green}
            gradient={gradients.green}
            to="/PharmacyHistory"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2 }}>
          <StatCard
            title="Low Stock Items"
            value={numberFormatter.format(metrics.lowStock.length)}
            detail="At or below reorder level"
            icon={WarningAmberIcon}
            accent={palette.amber}
            gradient={gradients.amber}
            badge={`${metrics.lowStockPct}%`}
            to="/CurrentStockRegister"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2 }}>
          <StatCard
            title="Out of Stock"
            value={numberFormatter.format(metrics.outOfStock.length)}
            detail="Zero quantity remaining"
            icon={ErrorOutlineIcon}
            accent={palette.red}
            gradient={gradients.red}
            badge={metrics.outOfStock.length > 0 ? "CRITICAL" : "OK"}
            to="/CurrentStockRegister"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2 }}>
          <StatCard
            title="Near Expiry (90d)"
            value={numberFormatter.format(metrics.nearExpiry.length)}
            detail="Expiring within 3 months"
            icon={Inventory2Icon}
            accent={palette.violet}
            gradient={gradients.violet}
            to="/CurrentStockRegister"
          />
        </Grid>
      </Grid>

      {/* COLD CHAIN TEMPERATURE MONITOR & EXPIRING VENDOR RETURN QUEUE */}
      <Grid container spacing={2.5} sx={{ mb: 2.5 }}>
        <Grid size={{ xs: 12, md: 4 }}>
          <Paper elevation={0} sx={{ ...cardSx, p: 2.25, height: "100%" }}>
            <Box
              sx={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                mb: 2,
              }}
            >
              <Box>
                <Typography
                  sx={{ fontWeight: 900, color: palette.ink, fontSize: 16 }}
                >
                  Prescription Verification Queue
                </Typography>
                <Typography
                  sx={{ color: palette.muted, fontSize: 12.5, fontWeight: 600 }}
                >
                  Latest prescriptions waiting pharmacist review
                </Typography>
              </Box>
              <AssignmentTurnedInIcon sx={{ color: palette.blue }} />
            </Box>

            <Stack spacing={1.25}>
              {metrics.pendingRx.length ? (
                metrics.pendingRx.slice(0, 4).map((rx, idx) => (
                  <Box
                    key={rx.id || idx}
                    sx={{
                      p: 1.2,
                      borderRadius: 2.5,
                      bgcolor: "#f8fafc",
                      border: "1px solid #e2e8f0",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                    }}
                  >
                    <Box sx={{ minWidth: 0, pr: 1 }}>
                      <Typography
                        sx={{
                          fontWeight: 800,
                          fontSize: 13,
                          color: palette.ink,
                        }}
                        noWrap
                      >
                        {rx.patientName || rx.patient || "Unknown patient"}
                      </Typography>
                      <Typography
                        sx={{
                          fontSize: 11.5,
                          color: palette.muted,
                          fontWeight: 600,
                        }}
                        noWrap
                      >
                        {rx.doctorName || rx.doctor || "Dr. Assigned"} ·{" "}
                        {new Date(getPrescriptionDate(rx)).toLocaleDateString(
                          "en-IN",
                          { day: "2-digit", month: "short" },
                        )}
                      </Typography>
                    </Box>
                    <Chip
                      label={(rx.status || "Pending").toString()}
                      size="small"
                      color="warning"
                      sx={{ fontWeight: 800, fontSize: 11, height: 22 }}
                    />
                  </Box>
                ))
              ) : (
                <Typography
                  variant="body2"
                  sx={{ color: palette.muted, textAlign: "center", py: 2 }}
                >
                  No prescriptions are waiting for verification right now.
                </Typography>
              )}
            </Stack>

            <Box sx={{ mt: 2, pt: 1.5, borderTop: "1px dashed #e2e8f0" }}>
              <Button
                component={Link}
                to="/prescriptions"
                fullWidth
                variant="outlined"
                endIcon={<ArrowForwardIcon />}
                sx={{
                  borderRadius: 2.5,
                  textTransform: "none",
                  fontWeight: 850,
                }}
              >
                Review All Prescriptions
              </Button>
            </Box>
          </Paper>
        </Grid>

        <Grid size={{ xs: 12, md: 8 }}>
          <Paper elevation={0} sx={{ ...cardSx, p: 2.25, height: "100%" }}>
            <Box
              sx={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                mb: 1.8,
              }}
            >
              <Box>
                <Typography
                  sx={{ fontWeight: 900, color: palette.ink, fontSize: 16 }}
                >
                  Critical Stock Alerts
                </Typography>
                <Typography
                  sx={{ color: palette.muted, fontSize: 12.5, fontWeight: 600 }}
                >
                  Low stock and soon-expiring medicines needing action
                </Typography>
              </Box>
              <Button
                component={Link}
                to="/CurrentStockRegister"
                endIcon={<ArrowForwardIcon />}
                sx={{ fontWeight: 850, textTransform: "none" }}
              >
                View Stock Register
              </Button>
            </Box>

            <TableContainer sx={{ maxHeight: 190 }}>
              <Table size="small">
                <TableHead sx={{ bgcolor: "#f8fafc" }}>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 900, color: palette.ink }}>
                      Medicine
                    </TableCell>
                    <TableCell sx={{ fontWeight: 900, color: palette.ink }}>
                      Batch
                    </TableCell>
                    <TableCell sx={{ fontWeight: 900, color: palette.ink }}>
                      Stock
                    </TableCell>
                    <TableCell sx={{ fontWeight: 900, color: palette.ink }}>
                      Expiry
                    </TableCell>
                    <TableCell
                      align="right"
                      sx={{ fontWeight: 900, color: palette.ink }}
                    >
                      Status
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {criticalAlerts.length ? (
                    criticalAlerts.map((item, idx) => {
                      const expiry = getExpiry(item);
                      const qty = getQuantity(item);
                      const isOut = qty <= 0;
                      const isLow = !isOut && qty <= getReorderLevel(item);
                      const isExpiring =
                        expiry &&
                        (dateValue(expiry) - Date.now()) / 86400000 <= 30;

                      return (
                        <TableRow key={item.id || item.medicineId || idx} hover>
                          <TableCell>
                            <Typography
                              sx={{
                                fontWeight: 800,
                                fontSize: 13,
                                color: palette.ink,
                              }}
                            >
                              {getName(item)}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Typography
                              sx={{
                                fontSize: 12.5,
                                color: palette.muted,
                                fontWeight: 600,
                              }}
                            >
                              {getBatch(item)}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Typography
                              sx={{
                                fontWeight: 900,
                                fontSize: 13,
                                color: isOut
                                  ? palette.red
                                  : isLow
                                    ? palette.amber
                                    : palette.ink,
                              }}
                            >
                              {qty}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Typography
                              sx={{
                                fontSize: 12.5,
                                color: isExpiring ? palette.amber : palette.ink,
                                fontWeight: 650,
                              }}
                            >
                              {expiry
                                ? new Date(expiry).toLocaleDateString("en-IN", {
                                    day: "2-digit",
                                    month: "short",
                                    year: "numeric",
                                  })
                                : "—"}
                            </Typography>
                          </TableCell>
                          <TableCell align="right">
                            <Chip
                              size="small"
                              label={
                                isOut
                                  ? "Out of Stock"
                                  : isExpiring
                                    ? "Expiring Soon"
                                    : "Low Stock"
                              }
                              color={
                                isOut
                                  ? "error"
                                  : isExpiring
                                    ? "warning"
                                    : "warning"
                              }
                              sx={{ fontWeight: 800, fontSize: 11 }}
                            />
                          </TableCell>
                        </TableRow>
                      );
                    })
                  ) : (
                    <TableRow>
                      <TableCell
                        colSpan={5}
                        align="center"
                        sx={{ py: 3, color: palette.muted, fontWeight: 650 }}
                      >
                        No critical stock alerts available at this time.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </Paper>
        </Grid>
      </Grid>

      {/* RECENT DISPENSED BILLS & FAST-MOVING MEDICINES SECTION */}
      <Grid container spacing={2.5} sx={{ mb: 2.5 }}>
        {/* Recent Pharmacy Billing Activity Log */}
        <Grid size={{ xs: 12, lg: 8 }}>
          <Paper elevation={0} sx={cardSx}>
            <Box
              sx={{
                p: 2.25,
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                borderBottom: "1px solid #f1f5f9",
              }}
            >
              <Box>
                <Typography
                  sx={{ fontWeight: 900, color: palette.ink, fontSize: 17 }}
                >
                  Recent Pharmacy Billing & Dispensing Activity
                </Typography>
                <Typography
                  sx={{ color: palette.muted, fontSize: 13, fontWeight: 600 }}
                >
                  Latest completed patient dispenses and billing records
                </Typography>
              </Box>
              <Button
                component={Link}
                to="/PharmacyHistory"
                endIcon={<ArrowForwardIcon />}
                sx={{ textTransform: "none", fontWeight: 800 }}
              >
                View History
              </Button>
            </Box>

            <TableContainer sx={{ maxHeight: 290 }}>
              <Table size="small" stickyHeader>
                <TableHead sx={{ bgcolor: "#f8fafc" }}>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 900, color: palette.ink }}>
                      Bill ID
                    </TableCell>
                    <TableCell sx={{ fontWeight: 900, color: palette.ink }}>
                      Patient Name
                    </TableCell>
                    <TableCell sx={{ fontWeight: 900, color: palette.ink }}>
                      Prescribed By
                    </TableCell>
                    <TableCell sx={{ fontWeight: 900, color: palette.ink }}>
                      Items Dispensed
                    </TableCell>
                    <TableCell sx={{ fontWeight: 900, color: palette.ink }}>
                      Date & Time
                    </TableCell>
                    <TableCell
                      align="right"
                      sx={{ fontWeight: 900, color: palette.ink }}
                    >
                      Action
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {recentBills.length ? (
                    recentBills.map((bill, index) => {
                      const dateStr = getBillDate(bill);
                      const billIdStr =
                        bill.billNumber ||
                        bill.billNo ||
                        bill.id ||
                        `BILL-${index + 101}`;
                      return (
                        <TableRow key={bill.id || index} hover>
                          <TableCell>
                            <Chip
                              label={String(billIdStr)}
                              size="small"
                              sx={{
                                fontWeight: 800,
                                bgcolor: "rgba(37,99,235,0.08)",
                                color: palette.blue,
                                height: 22,
                              }}
                            />
                          </TableCell>
                          <TableCell>
                            <Typography
                              sx={{
                                fontWeight: 800,
                                fontSize: 13.5,
                                color: palette.ink,
                              }}
                            >
                              {getPatientName(bill)}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Typography
                              sx={{
                                fontWeight: 650,
                                fontSize: 12.5,
                                color: palette.muted,
                              }}
                            >
                              {getDoctorName(bill)}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Chip
                              label={`${getItemCount(bill)} items`}
                              size="small"
                              sx={{
                                fontWeight: 800,
                                bgcolor: "#f1f5f9",
                                fontSize: 11,
                                height: 20,
                              }}
                            />
                          </TableCell>
                          <TableCell>
                            <Typography
                              sx={{
                                fontSize: 12,
                                fontWeight: 650,
                                color: palette.ink,
                              }}
                            >
                              {dateStr
                                ? new Date(dateStr).toLocaleString("en-IN", {
                                    day: "2-digit",
                                    month: "short",
                                    hour: "2-digit",
                                    minute: "2-digit",
                                  })
                                : "—"}
                            </Typography>
                          </TableCell>
                          <TableCell align="right">
                            <Button
                              component={Link}
                              to={`/pharmacy-bill/${bill.id || billIdStr}`}
                              size="small"
                              variant="outlined"
                              startIcon={
                                <VisibilityIcon sx={{ fontSize: 14 }} />
                              }
                              sx={{
                                borderRadius: 2,
                                textTransform: "none",
                                fontWeight: 800,
                                py: 0.3,
                                px: 1.2,
                                fontSize: 11.5,
                              }}
                            >
                              View
                            </Button>
                          </TableCell>
                        </TableRow>
                      );
                    })
                  ) : (
                    <TableRow>
                      <TableCell
                        colSpan={6}
                        align="center"
                        sx={{ py: 4, color: palette.muted, fontWeight: 700 }}
                      >
                        No billing logs recorded yet today.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </Paper>
        </Grid>

        {/* Fast-Moving & Available Stock Register */}
        <Grid size={{ xs: 12, lg: 4 }}>
          <Paper
            elevation={0}
            sx={{
              ...cardSx,
              p: 2.25,
              height: "100%",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
            }}
          >
            <Box>
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  mb: 1.8,
                }}
              >
                <Box>
                  <Typography
                    sx={{ fontWeight: 900, color: palette.ink, fontSize: 16 }}
                  >
                    Fast-Moving Stock & Shelf Rack
                  </Typography>
                  <Typography
                    sx={{
                      color: palette.muted,
                      fontSize: 12.5,
                      fontWeight: 600,
                    }}
                  >
                    Storage location & high-turnover items
                  </Typography>
                </Box>
                <StorageIcon sx={{ color: palette.teal }} />
              </Box>

              <Stack spacing={1.3}>
                {fastMovingMedicines.length ? (
                  fastMovingMedicines.map((item, idx) => (
                    <Box
                      key={item.id || idx}
                      sx={{
                        p: 1.2,
                        borderRadius: 2.5,
                        bgcolor: "#f8fafc",
                        border: "1px solid #f1f5f9",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                      }}
                    >
                      <Box sx={{ minWidth: 0, pr: 1 }}>
                        <Typography
                          sx={{
                            fontWeight: 800,
                            fontSize: 13,
                            color: palette.ink,
                          }}
                          noWrap
                        >
                          {getName(item)}
                        </Typography>
                        <Typography
                          sx={{
                            fontSize: 11.5,
                            color: palette.muted,
                            fontWeight: 600,
                          }}
                        >
                          📍 {getRackLocation(item)} · Batch: {getBatch(item)}
                        </Typography>
                      </Box>
                      <Chip
                        label={`${getQuantity(item)} in stock`}
                        size="small"
                        sx={{
                          bgcolor: "rgba(15,118,110,0.12)",
                          color: palette.teal,
                          fontWeight: 900,
                          fontSize: 11,
                        }}
                      />
                    </Box>
                  ))
                ) : (
                  <Typography
                    variant="body2"
                    sx={{ color: palette.muted, textAlign: "center", py: 2 }}
                  >
                    No stock data available.
                  </Typography>
                )}
              </Stack>
            </Box>

            <Box sx={{ mt: 2, pt: 1.5, borderTop: "1px dashed #e2e8f0" }}>
              <Button
                component={Link}
                to="/medicines"
                fullWidth
                variant="outlined"
                endIcon={<ArrowForwardIcon />}
                sx={{
                  borderRadius: 2.5,
                  textTransform: "none",
                  fontWeight: 850,
                }}
              >
                Manage Full Catalog & Racks
              </Button>
            </Box>
          </Paper>
        </Grid>
      </Grid>

      {/* WATCHLIST & SUPPLIER REORDER QUEUE SECTION */}
      <Grid container spacing={2.5}>
        {/* Watchlist Table */}
        <Grid size={{ xs: 12, xl: 8 }}>
          <Paper elevation={0} sx={cardSx}>
            <Box
              sx={{
                p: 2.25,
                display: "flex",
                flexDirection: { xs: "column", sm: "row" },
                justifyContent: "space-between",
                alignItems: { xs: "stretch", sm: "center" },
                gap: 2,
                borderBottom: "1px solid #f1f5f9",
              }}
            >
              <Box>
                <Typography
                  sx={{ fontWeight: 900, color: palette.ink, fontSize: 17 }}
                >
                  Pharmacy Inventory Watchlist
                </Typography>
                <Typography
                  sx={{ color: palette.muted, fontSize: 13, fontWeight: 600 }}
                >
                  Items requiring immediate reorder, expiry check, or stock
                  replenishment
                </Typography>
              </Box>

              <TextField
                size="small"
                placeholder="Search medicine / batch..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                slotProps={{
                  input: {
                    startAdornment: (
                      <InputAdornment position="start">
                        <SearchIcon
                          sx={{ color: palette.muted, fontSize: 18 }}
                        />
                      </InputAdornment>
                    ),
                  },
                }}
                sx={{
                  width: { xs: "100%", sm: 220 },
                  "& .MuiOutlinedInput-root": { borderRadius: 2.5 },
                }}
              />
            </Box>

            <Tabs
              value={tabIndex}
              onChange={(e, val) => setTabIndex(val)}
              sx={{
                px: 2,
                borderBottom: "1px solid #f1f5f9",
                minHeight: 44,
                "& .MuiTab-root": {
                  fontWeight: 800,
                  textTransform: "none",
                  minHeight: 44,
                  fontSize: 13,
                },
              }}
            >
              <Tab
                label={`All Watchlist (${metrics.lowStock.length + metrics.outOfStock.length})`}
              />
              <Tab label={`Out of Stock (${metrics.outOfStock.length})`} />
              <Tab label={`Low Stock (${metrics.lowStock.length})`} />
              <Tab label={`Expiring Soon (${metrics.nearExpiry.length})`} />
            </Tabs>

            <TableContainer sx={{ maxHeight: 360 }}>
              <Table size="small" stickyHeader>
                <TableHead sx={{ bgcolor: "#f8fafc" }}>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 900, color: palette.ink }}>
                      Medicine & Category
                    </TableCell>
                    <TableCell sx={{ fontWeight: 900, color: palette.ink }}>
                      Shelf / Rack
                    </TableCell>
                    <TableCell sx={{ fontWeight: 900, color: palette.ink }}>
                      Batch No.
                    </TableCell>
                    <TableCell sx={{ fontWeight: 900, color: palette.ink }}>
                      Stock Qty
                    </TableCell>
                    <TableCell sx={{ fontWeight: 900, color: palette.ink }}>
                      Expiry Date
                    </TableCell>
                    <TableCell sx={{ fontWeight: 900, color: palette.ink }}>
                      Status
                    </TableCell>
                    <TableCell
                      align="right"
                      sx={{ fontWeight: 900, color: palette.ink }}
                    >
                      Action
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filteredWatchlist.length ? (
                    filteredWatchlist.slice(0, 7).map((item, index) => {
                      const qty = getQuantity(item);
                      const expiry = getExpiry(item);
                      const isNearExp =
                        expiry &&
                        (dateValue(expiry) - Date.now()) / 86400000 <= 90;
                      const isOut = qty <= 0;
                      const isLow = !isOut && qty <= getReorderLevel(item);

                      return (
                        <TableRow
                          key={item.id || item.medicineId || index}
                          hover
                        >
                          <TableCell>
                            <Typography
                              sx={{
                                fontWeight: 800,
                                fontSize: 13.5,
                                color: palette.ink,
                              }}
                            >
                              {getName(item)}
                            </Typography>
                            <Chip
                              label={getCategory(item)}
                              size="small"
                              sx={{
                                height: 18,
                                fontSize: 10,
                                fontWeight: 700,
                                bgcolor: "#f1f5f9",
                              }}
                            />
                          </TableCell>
                          <TableCell>
                            <Typography
                              sx={{
                                fontWeight: 700,
                                fontSize: 12.5,
                                color: palette.indigo,
                              }}
                            >
                              📍 {getRackLocation(item)}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Typography
                              sx={{
                                fontWeight: 700,
                                fontSize: 12.5,
                                color: palette.muted,
                              }}
                            >
                              {getBatch(item)}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Typography
                              sx={{
                                fontWeight: 900,
                                fontSize: 14,
                                color: isOut
                                  ? palette.red
                                  : isLow
                                    ? palette.amber
                                    : palette.ink,
                              }}
                            >
                              {qty}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Typography
                              sx={{
                                fontSize: 12.5,
                                fontWeight: 650,
                                color: isNearExp ? palette.amber : palette.ink,
                              }}
                            >
                              {expiry
                                ? new Date(expiry).toLocaleDateString("en-IN", {
                                    day: "2-digit",
                                    month: "short",
                                    year: "numeric",
                                  })
                                : "—"}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Chip
                              size="small"
                              label={
                                isOut
                                  ? "Out of Stock"
                                  : isNearExp
                                    ? "Near Expiry"
                                    : isLow
                                      ? "Low Stock"
                                      : "In Stock"
                              }
                              color={
                                isOut
                                  ? "error"
                                  : isNearExp || isLow
                                    ? "warning"
                                    : "success"
                              }
                              sx={{ fontWeight: 800, fontSize: 11 }}
                            />
                          </TableCell>
                          <TableCell align="right">
                            <Button
                              component={Link}
                              to="/CurrentStockRegister"
                              size="small"
                              variant="outlined"
                              sx={{
                                borderRadius: 2,
                                textTransform: "none",
                                fontWeight: 800,
                                py: 0.3,
                                px: 1.2,
                                fontSize: 11.5,
                              }}
                            >
                              Manage
                            </Button>
                          </TableCell>
                        </TableRow>
                      );
                    })
                  ) : (
                    <TableRow>
                      <TableCell
                        colSpan={7}
                        align="center"
                        sx={{ py: 4, color: palette.muted, fontWeight: 700 }}
                      >
                        No items match the selected watchlist filter.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>

            <Divider />
            <Box
              sx={{
                p: 1.5,
                px: 2.25,
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <Typography
                variant="caption"
                sx={{ color: palette.muted, fontWeight: 700 }}
              >
                Showing {Math.min(filteredWatchlist.length, 7)} of{" "}
                {filteredWatchlist.length} watchlist records
              </Typography>
              <Button
                component={Link}
                to="/CurrentStockRegister"
                endIcon={<ArrowForwardIcon />}
                sx={{ fontWeight: 850, textTransform: "none", fontSize: 13 }}
              >
                Full Current Stock Register
              </Button>
            </Box>
          </Paper>
        </Grid>

        <Grid size={{ xs: 12, xl: 4 }}>
          <Stack spacing={2.5}>
            <Paper elevation={0} sx={{ ...cardSx, p: 2.25 }}>
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  mb: 1.8,
                }}
              >
                <Box>
                  <Typography
                    sx={{ fontWeight: 900, color: palette.ink, fontSize: 16 }}
                  >
                    Live Inventory Insights
                  </Typography>
                  <Typography
                    sx={{
                      color: palette.muted,
                      fontSize: 12.5,
                      fontWeight: 600,
                    }}
                  >
                    Top alerts from current medicine stock and expiry data
                  </Typography>
                </Box>
                <Inventory2Icon sx={{ color: palette.teal }} />
              </Box>

              <Stack spacing={1.3}>
                {criticalAlerts.length ? (
                  criticalAlerts.map((item, idx) => {
                    const expiry = getExpiry(item);
                    const qty = getQuantity(item);
                    const isOut = qty <= 0;
                    const isLow = !isOut && qty <= getReorderLevel(item);
                    const isExpiring =
                      expiry &&
                      (dateValue(expiry) - Date.now()) / 86400000 <= 30;
                    return (
                      <Box
                        key={item.id || item.medicineId || idx}
                        sx={{
                          p: 1.3,
                          borderRadius: 2.5,
                          bgcolor: "#f8fafc",
                          border: "1px solid #e2e8f0",
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                        }}
                      >
                        <Box sx={{ minWidth: 0, pr: 1 }}>
                          <Typography
                            sx={{
                              fontSize: 13,
                              fontWeight: 800,
                              color: palette.ink,
                              lineHeight: 1.2,
                            }}
                            noWrap
                          >
                            {getName(item)}
                          </Typography>
                          <Typography
                            sx={{
                              fontSize: 11.5,
                              color: palette.muted,
                              fontWeight: 600,
                            }}
                            noWrap
                          >
                            {isOut
                              ? "Out of stock"
                              : isExpiring
                                ? "Expiring soon"
                                : "Low stock"}{" "}
                            · Qty {qty}
                          </Typography>
                        </Box>
                        <Chip
                          label={isOut ? "OUT" : isExpiring ? "EXP" : "LOW"}
                          size="small"
                          color={
                            isOut ? "error" : isExpiring ? "warning" : "warning"
                          }
                          sx={{ fontWeight: 800, fontSize: 11, height: 24 }}
                        />
                      </Box>
                    );
                  })
                ) : (
                  <Typography
                    variant="body2"
                    sx={{ color: palette.muted, textAlign: "center", py: 2 }}
                  >
                    Inventory is stable with no critical alerts.
                  </Typography>
                )}
              </Stack>

              <Box sx={{ mt: 2, pt: 1.5, borderTop: "1px dashed #e2e8f0" }}>
                <Button
                  component={Link}
                  to="/CurrentStockRegister"
                  fullWidth
                  variant="outlined"
                  endIcon={<ArrowForwardIcon />}
                  sx={{
                    borderRadius: 2.5,
                    textTransform: "none",
                    fontWeight: 850,
                  }}
                >
                  Open Full Stock Register
                </Button>
              </Box>
            </Paper>

            <Paper elevation={0} sx={{ ...cardSx, p: 2.25 }}>
              <Typography
                sx={{
                  fontWeight: 900,
                  color: palette.ink,
                  fontSize: 16,
                  mb: 1.8,
                }}
              >
                Quick Pharmacy Actions
              </Typography>
              <Grid container spacing={1.2}>
                {[
                  {
                    label: "New Billing",
                    to: "/PharmacyBilling",
                    icon: AddShoppingCartIcon,
                    color: palette.teal,
                  },
                  {
                    label: "Prescriptions",
                    to: "/prescriptions",
                    icon: FileUploadIcon,
                    color: palette.blue,
                  },
                  {
                    label: "Stock Register",
                    to: "/CurrentStockRegister",
                    icon: Inventory2Icon,
                    color: palette.violet,
                  },
                  {
                    label: "Purchase Entry",
                    to: "/PharmacyPurchase",
                    icon: LocalShippingIcon,
                    color: palette.amber,
                  },
                  {
                    label: "Supplier Master",
                    to: "/SupplierMaster",
                    icon: LocalHospitalIcon,
                    color: palette.cyan,
                  },
                  {
                    label: "Billing History",
                    to: "/PharmacyHistory",
                    icon: ReceiptLongIcon,
                    color: palette.green,
                  },
                ].map((act) => (
                  <Grid key={act.label} size={{ xs: 6 }}>
                    <Button
                      component={Link}
                      to={act.to}
                      fullWidth
                      variant="outlined"
                      startIcon={<act.icon />}
                      sx={{
                        justifyContent: "flex-start",
                        py: 1.1,
                        px: 1.2,
                        textTransform: "none",
                        borderRadius: 2.5,
                        color: act.color,
                        borderColor: `${act.color}40`,
                        fontSize: 12.5,
                        fontWeight: 800,
                        "&:hover": {
                          bgcolor: `${act.color}0a`,
                          borderColor: act.color,
                        },
                      }}
                    >
                      {act.label}
                    </Button>
                  </Grid>
                ))}
              </Grid>
            </Paper>
          </Stack>
        </Grid>
      </Grid>

      {/* PRESCRIPTION VERIFICATION DIALOG MODAL */}
      <Dialog
        open={Boolean(selectedRx)}
        onClose={() => setSelectedRx(null)}
        maxWidth="sm"
        fullWidth
        slotProps={{ paper: { sx: { borderRadius: 4, p: 1 } } }}
      >
        <DialogTitle
          sx={{
            fontWeight: 900,
            color: palette.ink,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <Stack direction="row" spacing={1} alignItems="center">
            <AssignmentTurnedInIcon color="primary" />
            <Typography variant="h6" sx={{ fontWeight: 900 }}>
              Verify Doctor Prescription
            </Typography>
          </Stack>
          <Chip
            label={selectedRx?.status || "Pending"}
            color="warning"
            size="small"
            sx={{ fontWeight: 800 }}
          />
        </DialogTitle>
        <DialogContent dividers sx={{ borderStyle: "dashed" }}>
          {selectedRx && (
            <Stack spacing={2}>
              <Box
                sx={{
                  p: 1.5,
                  borderRadius: 2.5,
                  bgcolor: "#f8fafc",
                  border: "1px solid #e2e8f0",
                }}
              >
                <Typography
                  variant="caption"
                  sx={{ color: palette.muted, fontWeight: 700 }}
                >
                  Patient Details
                </Typography>
                <Typography
                  variant="subtitle1"
                  sx={{ fontWeight: 900, color: palette.ink }}
                >
                  {selectedRx.patientName ||
                    selectedRx.patient ||
                    "Patient Name"}
                </Typography>
                <Typography
                  variant="caption"
                  sx={{ color: palette.muted, fontWeight: 650 }}
                >
                  Doctor:{" "}
                  {selectedRx.doctorName || selectedRx.doctor || "Dr. Assigned"}
                </Typography>
              </Box>

              <Box>
                <Typography
                  variant="subtitle2"
                  sx={{ fontWeight: 800, color: palette.ink, mb: 1 }}
                >
                  Prescribed Medicines List
                </Typography>
                <Paper
                  variant="outlined"
                  sx={{ borderRadius: 2.5, overflow: "hidden" }}
                >
                  <Table size="small">
                    <TableHead sx={{ bgcolor: "#f1f5f9" }}>
                      <TableRow>
                        <TableCell sx={{ fontWeight: 800 }}>Medicine</TableCell>
                        <TableCell sx={{ fontWeight: 800 }}>
                          Dosage / Frequency
                        </TableCell>
                        <TableCell sx={{ fontWeight: 800 }}>Qty</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {Array.isArray(
                        selectedRx.medicines || selectedRx.items,
                      ) ? (
                        (selectedRx.medicines || selectedRx.items).map(
                          (m, i) => (
                            <TableRow key={i}>
                              <TableCell sx={{ fontWeight: 750 }}>
                                {m.name || m.medicineName || m}
                              </TableCell>
                              <TableCell>
                                {m.dosage || m.frequency || "1-0-1"}
                              </TableCell>
                              <TableCell sx={{ fontWeight: 800 }}>
                                {m.quantity || m.qty || 1}
                              </TableCell>
                            </TableRow>
                          ),
                        )
                      ) : (
                        <TableRow>
                          <TableCell colSpan={3} sx={{ color: palette.muted }}>
                            {selectedRx.notes ||
                              selectedRx.instructions ||
                              "1x Paracetamol, 1x Amoxicillin"}
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </Paper>
              </Box>
            </Stack>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 2, gap: 1 }}>
          <Button
            onClick={() => setSelectedRx(null)}
            variant="outlined"
            sx={{ borderRadius: 2.5, fontWeight: 800, textTransform: "none" }}
          >
            Close
          </Button>
          <Button
            onClick={() => handleVerifyPrescription(selectedRx?.id)}
            variant="contained"
            color="success"
            disabled={verifying}
            startIcon={<CheckCircleIcon />}
            sx={{ borderRadius: 2.5, fontWeight: 850, textTransform: "none" }}
          >
            {verifying ? "Verifying..." : "Approve & Mark Verified"}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
