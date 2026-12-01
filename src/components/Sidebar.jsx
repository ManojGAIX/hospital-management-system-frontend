import React, { useEffect, useMemo, useRef, useState } from "react";

import {
  Box,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Typography,
  Divider,
  Collapse,
  IconButton,
  InputBase,
} from "@mui/material";

import SearchIcon from "@mui/icons-material/Search";
import KeyboardDoubleArrowLeftIcon from "@mui/icons-material/KeyboardDoubleArrowLeft";
import LogoutIcon from "@mui/icons-material/Logout";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";

import DashboardIcon from "@mui/icons-material/Dashboard";
import PeopleIcon from "@mui/icons-material/People";
import EventIcon from "@mui/icons-material/Event";
import ReceiptIcon from "@mui/icons-material/Receipt";
import MedicationIcon from "@mui/icons-material/Medication";
import ScienceIcon from "@mui/icons-material/Science";
import BedIcon from "@mui/icons-material/Bed";
import LocalHospitalIcon from "@mui/icons-material/LocalHospital";
import LocalPharmacyIcon from "@mui/icons-material/LocalPharmacy";
import SettingsIcon from "@mui/icons-material/Settings";
import ManageAccountsIcon from "@mui/icons-material/ManageAccounts";
import BadgeIcon from "@mui/icons-material/Badge";
import FitnessCenterIcon from "@mui/icons-material/FitnessCenter";
import HealingIcon from "@mui/icons-material/Healing";
import ReceiptLongIcon from "@mui/icons-material/ReceiptLong";
import HistoryIcon from "@mui/icons-material/History";
import ExpandLess from "@mui/icons-material/ExpandLess";
import ExpandMore from "@mui/icons-material/ExpandMore";
import PersonAddIcon from "@mui/icons-material/PersonAdd";
import AccountCircleIcon from "@mui/icons-material/AccountCircle";
import DescriptionIcon from "@mui/icons-material/Description";
import RequestQuoteIcon from "@mui/icons-material/RequestQuote";
import BiotechIcon from "@mui/icons-material/Biotech";
import EditNoteIcon from "@mui/icons-material/EditNote";
import AssessmentIcon from "@mui/icons-material/Assessment";
import PointOfSaleIcon from "@mui/icons-material/PointOfSale";
import Inventory2Icon from "@mui/icons-material/Inventory2";
import LocalShippingIcon from "@mui/icons-material/LocalShipping";
import ListAltIcon from "@mui/icons-material/ListAlt";
import WarehouseIcon from "@mui/icons-material/Warehouse";
import AssignmentReturnIcon from "@mui/icons-material/AssignmentReturn";
import ApartmentIcon from "@mui/icons-material/Apartment";
import WorkIcon from "@mui/icons-material/Work";
import AdminPanelSettingsIcon from "@mui/icons-material/AdminPanelSettings";
import FactCheckIcon from "@mui/icons-material/FactCheck";
import ScheduleIcon from "@mui/icons-material/Schedule";
import EventBusyIcon from "@mui/icons-material/EventBusy";
import PaymentsIcon from "@mui/icons-material/Payments";
import FolderIcon from "@mui/icons-material/Folder";
import SummarizeIcon from "@mui/icons-material/Summarize";

import { useLocation, useNavigate } from "react-router-dom";

const sidebarWidth = 264;

const subLinkIcons = {
  "/patients": PersonAddIcon,
  "/appointments": EventIcon,
  "/PatientProfile": AccountCircleIcon,
  "/prescriptions": DescriptionIcon,
  "/billing": RequestQuoteIcon,
  "/invoice-history": HistoryIcon,
  "/labtests": BiotechIcon,
  "/LabResultEntry": EditNoteIcon,
  "/scanreports": AssessmentIcon,
  "/PharmacyBilling": PointOfSaleIcon,
  "/PharmacyHistory": HistoryIcon,
  "/medicines": Inventory2Icon,
  "/SupplierMaster": LocalShippingIcon,
  "/PharmacyPurchase": ReceiptLongIcon,
  "/PurchaseRegister": ListAltIcon,
  "/CurrentStockRegister": WarehouseIcon,
  "/PurchaseReturn": AssignmentReturnIcon,
  "/hr": DashboardIcon,
  "/hr/employees": BadgeIcon,
  "/hr/departments": ApartmentIcon,
  "/hr/designations": WorkIcon,
  "/hr/roles": AdminPanelSettingsIcon,
  "/hr/attendance": FactCheckIcon,
  "/hr/shifts": ScheduleIcon,
  "/hr/leave": EventBusyIcon,
  "/hr/holidays": EventIcon,
  "/hr/payroll": PaymentsIcon,
  "/hr/documents": FolderIcon,
  "/hr/reports": SummarizeIcon,
  "/beds": BedIcon,
  "/discharge-summary": DescriptionIcon,
  // Reports module
  "/reports": SummarizeIcon,
  "/reports/revenue": PaymentsIcon,
  "/reports/consultations": EventIcon,
  "/reports/lab": ScienceIcon,
};

const menuGroups = [
  {
    id: "patient",
    label: "Patient",
    icon: PeopleIcon,
    children: [
      { label: "Registration", path: "/patients" },
      { label: "Appointments", path: "/appointments", icon: EventIcon },
      { label: "Patient Profile", path: "/PatientProfile" },
    ],
  },
  {
    id: "doctor",
    label: "Doctor",
    icon: LocalHospitalIcon,
    children: [{ label: "Prescriptions", path: "/prescriptions" }],
  },
  {
    id: "billing",
    label: "Billing",
    icon: ReceiptIcon,
    children: [
      { label: "Invoice Billing", path: "/billing" },
      { label: "Invoice History", path: "/invoice-history" },
    ],
  },
  {
    id: "procedure",
    label: "Procedure",
    icon: HealingIcon,
    children: [
      {
        label: "Procedure Master",
        path: "/procedure-master",
        icon: HealingIcon,
      },
      {
        label: "Procedure Billing",
        path: "/procedure-billing",
        icon: ReceiptLongIcon,
      },
      {
        label: "Procedure History",
        path: "/procedure-history",
        icon: HistoryIcon,
      },
    ],
  },
  {
    id: "laboratory",
    label: "Laboratory",
    icon: ScienceIcon,
    children: [
      { label: "Lab Tests", path: "/labtests" },
      { label: "Result Entry", path: "/LabResultEntry" },
      { label: "Reports", path: "/scanreports" },
    ],
  },
  {
    id: "pharmacy",
    label: "Pharmacy",
    icon: MedicationIcon,
    children: [
      {
        label: "Pharmacy Dashboard",
        path: "/pharmacy-dashboard",
        icon: DashboardIcon,
      },
      { label: "Billing", path: "/PharmacyBilling" },
      { label: "Billing History", path: "/PharmacyHistory" },
    ],
  },
  {
    id: "inpatient",
    label: "Inpatient",
    icon: BedIcon,
    children: [
      { label: "Beds & Wards", path: "/beds" },
      { label: "Discharge Summary", path: "/discharge-summary" },
    ],
  },
  {
    id: "reports",
    label: "Reports",
    icon: SummarizeIcon,
    children: [
      { label: "Reports Dashboard", path: "/reports" },
      { label: "Revenue", path: "/reports/revenue", icon: PaymentsIcon },
      { label: "Consultation / OPD", path: "/reports/consultations", icon: EventIcon },
      { label: "Lab Tests", path: "/reports/lab-tests", icon: ScienceIcon },
      { label: "Lab Scans", path: "/reports/lab-scans", icon: BiotechIcon },
      { label: "Billing / Payments", path: "/reports/billing", icon: ReceiptIcon },
      { label: "Pharmacy Sales", path: "/reports/pharmacy-sales", icon: LocalPharmacyIcon },
      { label: "Discharge Summary", path: "/reports/discharges", icon: BedIcon },
      { label: "Inventory / Stock", path: "/reports/inventory", icon: Inventory2Icon },
      { label: "HR", path: "/reports/hr", icon: BadgeIcon },
    ],
  },
  {
    id: "inventory",
    label: "Inventory",
    icon: MedicationIcon,
    children: [
      { label: "Medicines", path: "/medicines" },
      { label: "Suppliers", path: "/SupplierMaster" },
      { label: "GRN", path: "/PharmacyPurchase" },
      // { label: "Purchase Register", path: "/PurchaseRegister" },
      { label: "Current Stock", path: "/CurrentStockRegister" },
      { label: "Purchase Return", path: "/PurchaseReturn" },
    ],
  },
  {
    id: "hr",
    label: "HR",
    icon: BadgeIcon,
    children: [
      { label: "HR Dashboard", path: "/hr" },
      { label: "Employees", path: "/hr/employees" },
      { label: "Departments", path: "/hr/departments" },
      { label: "Designations", path: "/hr/designations" },
      { label: "Roles", path: "/hr/roles" },
      { label: "Attendance", path: "/hr/attendance" },
      { label: "Shifts", path: "/hr/shifts" },
      { label: "Leave", path: "/hr/leave" },
      { label: "Holidays", path: "/hr/holidays" },
      { label: "Payroll", path: "/hr/payroll" },
      { label: "Documents", path: "/hr/documents" },
      { label: "Reports", path: "/hr/reports" },
    ],
  },
];

const directMenuItems = [
  { label: "Dashboard", path: "/dashboard", icon: DashboardIcon },
  { label: "Physiotherapy", path: "/physio", icon: FitnessCenterIcon },
  { label: "Staff", path: "/doctors", icon: LocalHospitalIcon },
  { label: "User & Roles", path: "/userMaster", icon: ManageAccountsIcon },
  { label: "Settings", path: "/settings", icon: SettingsIcon },
];

export default function Sidebar({ open, onItemClick, onClose, onLogout, theme }) {
  const location = useLocation();
  const navigate = useNavigate();
  const searchInputRef = useRef(null);
  const [searchQuery, setSearchQuery] = useState("");
  const themeSettings = theme || {
    accent: "#2563eb",
    accentSoft: "#dbeafe",
    accentStrong: "#1d4ed8",
    sidebar: {
      start: "#0b1d48",
      end: "#0e2252",
      text: "#ffffff",
      muted: "#94a3b8",
      active: "rgba(37,99,235,0.22)",
      activeBorder: "#60a5fa",
    },
  };

  useEffect(() => {
    const handleKeyDown = (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const pageLinks = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem("pageLinks") || "[]");
    } catch {
      return [];
    }
  }, []);

  const role = localStorage.getItem("role") || "";

  const hasPermission = (path) => {
    return (
      pageLinks.includes(path) || (role === "ADMIN" && path.startsWith("/hr"))
    );
  };

  const activeGroup = menuGroups.find((group) =>
    group.children.some((item) => item.path === location.pathname),
  );

  const [openGroups, setOpenGroups] = useState(() => ({
    [activeGroup?.id]: true,
  }));

  useEffect(() => {
    if (activeGroup?.id) {
      setOpenGroups((current) => ({ ...current, [activeGroup.id]: true }));
    }
  }, [activeGroup?.id]);

  const goTo = (path) => () => {
    navigate(path);
    if (onItemClick) {
      onItemClick();
    }
  };

  const toggleGroup = (id) => {
    setOpenGroups((current) => ({ ...current, [id]: !current[id] }));
  };

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const itemStyle = (path, nested = false) => {
    const active = location.pathname === path;

    return {
      minHeight: nested ? 34 : 37,
      px: 1.15,
      py: nested ? 0.5 : 0.65,
      pl: nested ? 4.25 : 1.15,
      mb: 0.35,
      borderRadius: "10px",
      color: active ? "#ffffff" : "rgba(226,232,240,0.84)",
      background: active
        ? "linear-gradient(90deg, #2563eb 0%, #1d4ed8 100%)"
        : "transparent",
      border: "1px solid",
      borderColor: active ? "rgba(96,165,250,0.45)" : "transparent",
      boxShadow: active
        ? "0 6px 18px rgba(37,99,235,0.42)"
        : "none",
      transition: "all 0.18s ease",
      "&:hover": {
        backgroundColor: active ? undefined : "rgba(255,255,255,0.08)",
        color: "#ffffff",
      },
      "& .MuiListItemIcon-root": {
        minWidth: nested ? 28 : 32,
        color: active ? "#ffffff" : "rgba(191,219,254,0.82)",
        "& svg": {
          fontSize: nested ? 17 : 18.5,
        },
      },
      "& .MuiListItemText-primary": {
        fontFamily:
          '"Inter", "Noto Sans Kannada", "Noto Sans Devanagari", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
        fontSize: nested ? 13.5 : 14,
        fontWeight: active ? 600 : 500,
        lineHeight: 1.4,
        letterSpacing: "0.005em",
      },
    };
  };

  const groupStyle = (isActive) => ({
    ...itemStyle("", false),
    color: isActive ? "#ffffff" : "rgba(226,232,240,0.86)",
    backgroundColor: isActive ? "rgba(255,255,255,0.08)" : "transparent",
    borderColor: isActive ? "rgba(255,255,255,0.12)" : "transparent",
    "& .MuiListItemText-primary": {
      fontFamily:
        '"Inter", "Noto Sans Kannada", "Noto Sans Devanagari", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
      fontSize: 14,
      fontWeight: isActive ? 600 : 500,
      lineHeight: 1.4,
      letterSpacing: "0.005em",
    },
  });

  const handleClose = () => {
    if (onClose) onClose();
    else if (onItemClick) onItemClick();
  };

  return (
    <Box
      component="nav"
      sx={{
        width: open ? { xs: 272, md: sidebarWidth } : 0,
        minWidth: open ? { xs: 272, md: sidebarWidth } : 0,
        flexShrink: 0,
        position: { xs: "fixed", md: "relative" },
        top: { xs: 0, md: "auto" },
        left: { xs: 0, md: "auto" },
        zIndex: { xs: 1200, md: 10 },
        height: open
          ? { xs: "calc(100vh - 16px)", md: "calc(100vh - 24px)" }
          : { xs: "calc(100vh - 16px)", md: "calc(100vh - 24px)" },
        m: open ? { xs: 1, md: 1.5 } : 0,
        mr: open ? { xs: 1, md: 0 } : 0,
        borderRadius: "18px",
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
        opacity: open ? 1 : 0,
        pointerEvents: open ? "auto" : "none",
        transform: {
          xs: open ? "translateX(0)" : "translateX(-110%)",
          md: "none",
        },
        transition:
          "width 0.24s ease, min-width 0.24s ease, margin 0.24s ease, opacity 0.2s ease, transform 0.24s ease",
        background: `linear-gradient(180deg, ${themeSettings.sidebar.start} 0%, ${themeSettings.sidebar.end} 100%)`,
        color: themeSettings.sidebar.text,
        border: open ? "1px solid rgba(255,255,255,0.1)" : "none",
        boxShadow: open
          ? "0 18px 40px rgba(8,15,40,0.38)"
          : "none",
      }}
    >
      {/* Header: Logo + Brand + Collapse Button */}
      <Box
        sx={{
          px: 1.5,
          pt: 1.75,
          pb: 1.25,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 0.75,
          flexShrink: 0,
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 1, minWidth: 0 }}>
          <Box
            component="img"
            src="/logo-icon.png"
            alt="Hospital Logo"
            sx={{
              width: 42,
              height: 42,
              objectFit: "contain",
              borderRadius: "10px",
              backgroundColor: "#fff",
              p: 0.25,
              flexShrink: 0,
            }}
          />

          <Box sx={{ minWidth: 0 }}>
            <Typography
              variant="subtitle1"
              noWrap
              sx={{
                fontSize: 17,
                fontWeight: 800,
                lineHeight: 1.15,
                letterSpacing: "0.02em",
                color: "#ffffff",
              }}
            >
              MADHAV
            </Typography>

            <Typography
              variant="caption"
              noWrap
              sx={{
                display: "block",
                fontSize: 11,
                letterSpacing: "0.05em",
                textTransform: "uppercase",
                color: "rgba(191,219,254,0.84)",
                fontWeight: 700,
              }}
            >
              Hospital Management
            </Typography>
          </Box>
        </Box>

        <IconButton
          size="small"
          onClick={handleClose}
          aria-label="Close sidebar"
          sx={{
            width: 28,
            height: 28,
            color: "rgba(226,232,240,0.85)",
            backgroundColor: "rgba(255,255,255,0.08)",
            border: "1px solid rgba(255,255,255,0.12)",
            "&:hover": {
              backgroundColor: "rgba(255,255,255,0.16)",
              color: "#ffffff",
            },
          }}
        >
          <KeyboardDoubleArrowLeftIcon sx={{ fontSize: 17 }} />
        </IconButton>
      </Box>

      {/* Search Menu Bar (Ctrl K) */}
      <Box sx={{ px: 1.5, pb: 1.5, flexShrink: 0 }}>
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 1,
            px: 1.25,
            py: 0.65,
            borderRadius: "10px",
            backgroundColor: "rgba(255,255,255,0.06)",
            border: "1px solid rgba(255,255,255,0.1)",
            "&:focus-within": {
              borderColor: "rgba(96,165,250,0.65)",
              backgroundColor: "rgba(255,255,255,0.09)",
            },
          }}
        >
          <SearchIcon sx={{ fontSize: 17, color: "rgba(148,163,184,0.85)" }} />
          <InputBase
            inputRef={searchInputRef}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search menu..."
            sx={{
              flex: 1,
              fontSize: 13,
              color: "#ffffff",
              "& input::placeholder": {
                color: "rgba(148,163,184,0.85)",
                opacity: 1,
              },
            }}
          />
          <Box
            className="no-translate"
            sx={{
              px: 0.75,
              py: 0.2,
              borderRadius: "6px",
              fontSize: 10.5,
              fontWeight: 600,
              color: "rgba(203,213,225,0.85)",
              backgroundColor: "rgba(255,255,255,0.08)",
              border: "1px solid rgba(255,255,255,0.1)",
              lineHeight: 1.3,
              whiteSpace: "nowrap",
              display: { xs: "none", sm: "inline-block" },
            }}
          >
            Ctrl K
          </Box>
        </Box>
      </Box>

      <Divider sx={{ borderColor: "rgba(255,255,255,0.08)" }} />

      {/* Scrollable Navigation List */}
      <Box
        sx={{
          flex: 1,
          minHeight: 0,
          overflowY: "auto",
          overflowX: "hidden",
          scrollbarWidth: "none",
          msOverflowStyle: "none",
          "&::-webkit-scrollbar": { width: 0, display: "none" },
        }}
      >
        <List sx={{ px: 1.25, py: 1.25 }}>
          {directMenuItems
            .filter(
              (item) =>
                hasPermission(item.path) &&
                (!normalizedQuery ||
                  item.label.toLowerCase().includes(normalizedQuery)),
            )
            .slice(0, 1)
            .map((item) => {
              const Icon = item.icon;

              return (
                <ListItemButton
                  key={item.path}
                  onClick={goTo(item.path)}
                  sx={itemStyle(item.path)}
                >
                  <ListItemIcon>
                    <Icon fontSize="small" />
                  </ListItemIcon>
                  <ListItemText primary={item.label} />
                </ListItemButton>
              );
            })}

          {menuGroups.map((group) => {
            const visibleChildren = group.children.filter(
              (item) =>
                hasPermission(item.path) &&
                (!normalizedQuery ||
                  item.label.toLowerCase().includes(normalizedQuery) ||
                  group.label.toLowerCase().includes(normalizedQuery)),
            );
            if (!visibleChildren.length) {
              return null;
            }

            const Icon = group.icon;
            const isActive = visibleChildren.some(
              (item) => item.path === location.pathname,
            );
            const expanded = normalizedQuery
              ? true
              : Boolean(openGroups[group.id]);

            return (
              <Box key={group.id}>
                <ListItemButton
                  onClick={() => toggleGroup(group.id)}
                  sx={groupStyle(isActive)}
                >
                  <ListItemIcon>
                    <Icon fontSize="small" />
                  </ListItemIcon>
                  <ListItemText primary={group.label} />
                  {expanded ? (
                    <ExpandLess fontSize="small" />
                  ) : (
                    <ExpandMore fontSize="small" />
                  )}
                </ListItemButton>

                <Collapse in={expanded} timeout="auto" unmountOnExit>
                  <List component="div" disablePadding>
                    {visibleChildren.map((item) => {
                      const ChildIcon =
                        item.icon || subLinkIcons[item.path] || group.icon;

                      return (
                        <ListItemButton
                          key={item.path}
                          onClick={goTo(item.path)}
                          sx={itemStyle(item.path, true)}
                        >
                          {ChildIcon && (
                            <ListItemIcon>
                              <ChildIcon fontSize="small" />
                            </ListItemIcon>
                          )}
                          <ListItemText primary={item.label} />
                        </ListItemButton>
                      );
                    })}
                  </List>
                </Collapse>
              </Box>
            );
          })}

          <Divider sx={{ my: 1.25, borderColor: "rgba(255,255,255,0.08)" }} />

          {directMenuItems
            .filter(
              (item) =>
                item.path !== "/dashboard" &&
                hasPermission(item.path) &&
                (!normalizedQuery ||
                  item.label.toLowerCase().includes(normalizedQuery)),
            )
            .map((item) => {
              const Icon = item.icon;

              return (
                <ListItemButton
                  key={item.path}
                  onClick={goTo(item.path)}
                  sx={itemStyle(item.path)}
                >
                  <ListItemIcon>
                    <Icon fontSize="small" />
                  </ListItemIcon>
                  <ListItemText primary={item.label} />
                </ListItemButton>
              );
            })}
        </List>
      </Box>

      {/* Pinned Bottom Sign Out */}
      {onLogout && (
        <Box
          sx={{
            p: 1.25,
            borderTop: "1px solid rgba(255,255,255,0.08)",
            flexShrink: 0,
          }}
        >
          <ListItemButton
            onClick={onLogout}
            sx={{
              minHeight: 42,
              px: 1.25,
              borderRadius: "11px",
              color: "rgba(226,232,240,0.9)",
              "&:hover": {
                backgroundColor: "rgba(255,255,255,0.08)",
                color: "#ffffff",
              },
            }}
          >
            <ListItemIcon
              sx={{
                minWidth: 34,
                color: "rgba(248,113,113,0.9)",
              }}
            >
              <LogoutIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText
              primary="Sign out"
              slotProps={{
                primary: {
                  fontFamily:
                    '"Inter", "Noto Sans Kannada", "Noto Sans Devanagari", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
                  fontSize: 14,
                  fontWeight: 500,
                },
              }}
            />
            <ArrowForwardIcon
              sx={{ fontSize: 16, color: "rgba(148,163,184,0.8)" }}
            />
          </ListItemButton>
        </Box>
      )}
    </Box>
  );
}
