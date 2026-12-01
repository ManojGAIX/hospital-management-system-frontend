import React, { useState, useEffect } from "react";

import {
  Box,
  AppBar,
  Toolbar,
  Typography,
  Avatar,
  IconButton,
  Tooltip,
  useMediaQuery,
  FormControl,
  Select,
  MenuItem,
} from "@mui/material";

import DarkModeIcon from "@mui/icons-material/DarkMode";
import LightModeIcon from "@mui/icons-material/LightMode";

import { Outlet, useNavigate, useLocation, Navigate } from "react-router-dom";

import MenuIcon from "@mui/icons-material/Menu";
import FullscreenIcon from "@mui/icons-material/Fullscreen";
import FullscreenExitIcon from "@mui/icons-material/FullscreenExit";

import Sidebar from "../components/Sidebar";
import LanguageSwitcher from "../components/LanguageSwitcher";
import { getThemeSettings, themePresets } from "../theme";
import { useThemeMode } from "../context/ThemeModeContext";

export default function MainLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const isDesktop = useMediaQuery("(min-width:900px)");

  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const { themeMode, setThemeMode, themePreset, setThemePreset } = useThemeMode();

  const themeSettings = getThemeSettings(themeMode, themePreset);

  useEffect(() => {
    setSidebarOpen(isDesktop);
  }, [isDesktop]);

  useEffect(() => {
    if (!isDesktop) {
      setSidebarOpen(false);
    }
  }, [isDesktop, location.pathname]);

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };

    document.addEventListener("fullscreenchange", handleFullscreenChange);

    return () => {
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
    };
  }, []);

  const token = localStorage.getItem("token");

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  const username = localStorage.getItem("username") || "User";
  const role = localStorage.getItem("role") || "STAFF";

  const logout = () => {
    localStorage.clear();
    navigate("/login");
  };

  const toggleFullscreen = async () => {
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
        return;
      }

      await document.documentElement.requestFullscreen();
    } catch (error) {
      console.error("Fullscreen mode failed", error);
    }
  };

  const pageTitles = {
    "/dashboard": {
      title: "Hospital Overview",
      subtitle: "Real-time healthcare analytics and clinic performance",
    },
    "/pharmacy-dashboard": {
      title: "Pharmacy Dashboard",
      subtitle: "Sales, prescriptions, inventory and pharmacy alerts",
    },
    "/patients": {
      title: "Patient Registry",
      subtitle: "Manage patient records and medical history",
    },
    "/appointments": {
      title: "Appointment Booking",
      subtitle: "Schedule and manage doctor consultations",
    },
    "/PatientProfile": {
      title: "Patient Profile",
      subtitle: "View Patient Profile records and medical history",
    },
    "/prescriptions": {
      title: "Prescription Management",
      subtitle: "Generate and manage digital prescriptions",
    },
    "/PharmacyBilling": {
      title: "Pharmacy Billing",
      subtitle: "Manage pharmacy sales and invoices",
    },
    "/PharmacyHistory": {
      title: "Pharmacy History",
      subtitle: "Manage pharmacy history and invoices",
    },
    "/labtests": {
      title: "Lab Test Management",
      subtitle: "Manage diagnostic reports and investigations",
    },
    "/LabResultEntry": {
      title: "Laboratory Result Entry",
      subtitle: "Enter investigation results",
    },
    "/beds": {
      title: "Ward & Bed Management",
      subtitle: "Monitor patient admissions and bed occupancy",
    },
    "/scanreports": {
      title: "Scan Reports",
      subtitle: "Manage MRI, CT Scan and X-Ray reports",
    },
    "/billing": {
      title: "Billing & Payments",
      subtitle: "Generate invoices and manage payments",
    },
    "/invoice-history": {
      title: "Invoice History",
      subtitle: "Search invoices and history",
    },
    "/SupplierMaster": {
      title: "Supplier Master",
      subtitle: "Manage supplier details",
    },
    "/PharmacyPurchase": {
      title: "Goods Receipt Note",
      subtitle: "Manage pharmacy purchase details",
    },
    "/PurchaseRegister": {
      title: "Purchase Register",
      subtitle: "View pharmacy purchase details",
    },
    "/CurrentStockRegister": {
      title: "Current Stock Register",
      subtitle: "View available pharmacy stock",
    },
    "/medicines": {
      title: "Medicine Inventory",
      subtitle: "Manage medicines and stock quantities",
    },
    "/doctors": {
      title: "Staff Management",
      subtitle: "Manage staff profiles and departments",
    },
    "/userMaster": {
      title: "User Master",
      subtitle: "Configure user privilege settings",
    },
    "/physio": {
      title: "Physiotherapy Management",
      subtitle: "Manage rehabilitation sessions and patient recovery progress",
    },
    "/settings": {
      title: "System Configuration",
      subtitle: "Manage hospital operational billing tariffs",
    },
    "/procedure-master": {
      title: "Procedure Master",
      subtitle: "Manage all clinical procedures and charges",
    },
    "/procedure-billing": {
      title: "Procedure Billing",
      subtitle: "Create procedure bills for OPD patients",
    },
    "/procedure-history": {
      title: "Procedure History",
      subtitle: "View and print procedure bills",
    },
    "/PurchaseReturn": {
      title: "Purchase Return",
      subtitle: "Manage pharmacy purchase returns",
    },
    "/hr": {
      title: "HR Dashboard",
      subtitle: "Human resources operations and workforce analytics",
    },
    "/hr/employees": {
      title: "Employee Master",
      subtitle: "Register employees, documents, reporting and bank details",
    },
    "/hr/departments": {
      title: "Department Management",
      subtitle: "Create, edit and disable hospital departments",
    },
    "/hr/designations": {
      title: "Designation Management",
      subtitle: "Map designations to departments and grades",
    },
    "/hr/roles": {
      title: "Employee Role Management",
      subtitle: "Assign HR roles, user type, department and permissions",
    },
    "/hr/attendance": {
      title: "Attendance Management",
      subtitle: "Daily attendance, overtime, late entry, half day and absence",
    },
    "/hr/shifts": {
      title: "Shift Management",
      subtitle:
        "Create and assign morning, evening, night and emergency shifts",
    },
    "/hr/leave": {
      title: "Leave Management",
      subtitle: "Leave workflow with manager and HR approvals",
    },
    "/hr/holidays": {
      title: "Holiday Calendar",
      subtitle: "National, festival, weekly off and department holidays",
    },
    "/hr/payroll": {
      title: "Payroll Processing",
      subtitle: "Salary master, deductions, payslip and salary register",
    },
    "/hr/documents": {
      title: "Employee Documents",
      subtitle: "Version control, expiry notification and compliance tracking",
    },
    "/hr/reports": {
      title: "HR Reports",
      subtitle:
        "Employee, attendance, leave, payroll, shift and appraisal reports",
    },
    "/discharge-summary": {
      title: "Discharge Summary",
      subtitle: "Manage patient clinical discharge summaries and documents",
    },
    "/reports": {
      title: "Reports Dashboard",
      subtitle: "Consultation, Lab, Revenue, Pharmacy, Inventory & HR analytics",
    },
    "/reports/revenue": {
      title: "Revenue Report",
      subtitle: "OPD, Billing, Pharmacy & Procedure collections",
    },
    "/reports/consultations": {
      title: "Consultation / OPD Report",
      subtitle: "Appointments, doctor collections and visit analytics",
    },
    "/reports/lab-tests": {
      title: "Lab Tests Report",
      subtitle: "Diagnostic orders, results, status and revenue",
    },
    "/reports/lab-scans": {
      title: "Lab Scan Reports",
      subtitle: "Radiology and scan uploads summary",
    },
    "/reports/billing": {
      title: "Billing / Payments Report",
      subtitle: "Invoice and payment transactions",
    },
    "/reports/pharmacy-sales": {
      title: "Pharmacy Sales Report",
      subtitle: "Medicine sales, batches, GST and collections",
    },
    "/reports/discharges": {
      title: "Discharge Summary Report",
      subtitle: "Inpatient admissions, stays and discharge billing",
    },
    "/reports/inventory": {
      title: "Inventory / Stock Report",
      subtitle: "Stock levels, expiry tracking and valuation",
    },
    "/reports/hr": {
      title: "HR Report",
      subtitle: "Attendance, leave and payroll analytics",
    },
  };

  const currentPage = pageTitles[location.pathname] || {
    title: "Hospital Management System",
    subtitle: "Welcome back",
  };

  return (
    <Box
      sx={{
        display: "flex",
        minHeight: "100vh",
        width: "100%",
        backgroundColor: themeMode === "dark" ? "#0b1220" : "#eef3f8",
        overflow: "hidden",
      }}
    >
      <Sidebar
        open={sidebarOpen}
        onItemClick={() => {
          if (!isDesktop) setSidebarOpen(false);
        }}
        onClose={() => setSidebarOpen(false)}
        onLogout={logout}
        theme={themeSettings}
      />

      {sidebarOpen && !isDesktop && (
        <Box
          onClick={() => setSidebarOpen(false)}
          sx={{
            position: "fixed",
            inset: 0,
            zIndex: 1100,
            backgroundColor: "rgba(15,23,42,0.45)",
            backdropFilter: "blur(2px)",
          }}
        />
      )}

      <Box
        sx={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          minWidth: 0,
          height: "100vh",
          overflow: "hidden",
        }}
      >
        <AppBar
          position="static"
          elevation={0}
          sx={{
            flexShrink: 0,
            width: "auto",
            mx: { xs: 1.5, sm: 2, lg: 2.5, xl: 3 },
            mt: { xs: 1, md: 1.5 },
            borderRadius: "16px",
            background: themeSettings.appBar.background,
            backdropFilter: "blur(16px)",
            color: themeSettings.appBar.text,
            border: `1px solid ${themeSettings.appBar.border}`,
            boxShadow: "0 4px 20px rgba(15,23,42,0.05)",
            zIndex: 8,
          }}
        >
          <Toolbar
            sx={{
              minHeight: { xs: 60, sm: 66 },
              px: { xs: 1.5, sm: 2 },
              gap: 1.5,
              justifyContent: "space-between",
            }}
          >
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 1.5,
                minWidth: 0,
              }}
            >
              {(!sidebarOpen || !isDesktop) && (
                <Tooltip title="Open sidebar">
                  <IconButton
                    onClick={() => setSidebarOpen(true)}
                    sx={{
                      width: 40,
                      height: 40,
                      color: themeSettings.accentStrong,
                      backgroundColor: themeSettings.accentSoft,
                      border: `1px solid ${themeSettings.appBar.buttonBorder}`,
                      "&:hover": {
                        backgroundColor:
                          themeMode === "dark"
                            ? "rgba(148,163,184,0.14)"
                            : "#e1eff7",
                      },
                    }}
                  >
                    <MenuIcon />
                  </IconButton>
                </Tooltip>
              )}

              <Box sx={{ minWidth: 0 }}>
                <Typography
                  variant="h5"
                  noWrap
                  sx={{
                    maxWidth: { xs: "40vw", sm: "44vw", md: "none" },
                    fontSize: { xs: 17, sm: 19, md: 20 },
                    fontWeight: 700,
                    color: themeSettings.appBar.text,
                    lineHeight: 1.2,
                    letterSpacing: "-0.01em",
                  }}
                >
                  {currentPage.title}
                </Typography>

                <Typography
                  variant="body2"
                  noWrap
                  sx={{
                    maxWidth: { xs: "40vw", sm: "44vw", md: "none" },
                    fontSize: { xs: 12, sm: 13 },
                    color: themeSettings.appBar.muted,
                    fontWeight: 500,
                    mt: 0.25,
                  }}
                >
                  {currentPage.subtitle}
                </Typography>
              </Box>
            </Box>

            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: { xs: 1, sm: 1.5 },
              }}
            >
              <LanguageSwitcher
                mode={themeMode}
                accent={themeSettings.accent}
                accentSoft={themeSettings.accentSoft}
                border={themeSettings.appBar.buttonBorder}
              />

              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 1,
                  background:
                    themeMode === "dark"
                      ? "rgba(15,23,42,0.45)"
                      : "rgba(255,255,255,0.5)",
                  borderRadius: 2,
                  border: `1px solid ${themeSettings.appBar.buttonBorder}`,
                  px: 1,
                  py: 0.5,
                }}
              >
                <Tooltip
                  title={
                    themeMode === "dark"
                      ? "Switch to light mode"
                      : "Switch to dark mode"
                  }
                >
                  <IconButton
                    size="small"
                    onClick={() =>
                      setThemeMode((current) =>
                        current === "dark" ? "light" : "dark",
                      )
                    }
                    sx={{
                      color: themeSettings.accentStrong,
                      backgroundColor: themeSettings.accentSoft,
                      border: `1px solid ${themeSettings.appBar.buttonBorder}`,
                    }}
                  >
                    {themeMode === "dark" ? (
                      <LightModeIcon fontSize="small" />
                    ) : (
                      <DarkModeIcon fontSize="small" />
                    )}
                  </IconButton>
                </Tooltip>

                <FormControl
                  size="small"
                  sx={{ minWidth: 145, display: { xs: "none", lg: "inline-flex" } }}
                >
                  <Select
                    value={themePreset}
                    onChange={(event) => setThemePreset(event.target.value)}
                    displayEmpty
                    sx={{
                      color: themeSettings.appBar.text,
                      background:
                        themeMode === "dark"
                          ? "rgba(15,23,42,0.7)"
                          : "rgba(255,255,255,0.8)",
                      borderRadius: 1.5,
                      fontSize: 13,
                      fontWeight: 700,
                      "& .MuiOutlinedInput-notchedOutline": { border: "none" },
                      "& .MuiSelect-icon": { color: themeSettings.appBar.text },
                    }}
                  >
                    {themePresets.map((preset) => (
                      <MenuItem key={preset.key} value={preset.key}>
                        <Box
                          sx={{ display: "flex", alignItems: "center", gap: 1 }}
                        >
                          <Box
                            sx={{
                              width: 12,
                              height: 12,
                              borderRadius: "50%",
                              background: preset.accent,
                              border: "1px solid rgba(255,255,255,0.6)",
                            }}
                          />
                          {preset.label}
                        </Box>
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Box>

              <Tooltip title={isFullscreen ? "Exit fullscreen" : "Fullscreen"}>
                <IconButton
                  onClick={toggleFullscreen}
                  sx={{
                    width: 38,
                    height: 38,
                    color:
                      themeMode === "dark"
                        ? "#93c5fd"
                        : themeSettings.accentStrong,
                    backgroundColor:
                      themeMode === "dark" ? "rgba(15,23,42,0.7)" : "#f8fafc",
                    border: `1px solid ${themeSettings.appBar.buttonBorder}`,
                    "&:hover": {
                      backgroundColor:
                        themeMode === "dark"
                          ? "rgba(148,163,184,0.14)"
                          : "#eef6fb",
                    },
                  }}
                >
                  {isFullscreen ? <FullscreenExitIcon fontSize="small" /> : <FullscreenIcon fontSize="small" />}
                </IconButton>
              </Tooltip>

              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 1,
                  pl: 0.5,
                  pr: { xs: 0.5, md: 1.5 },
                  py: 0.4,
                  borderRadius: "999px",
                  border: `1px solid ${themeSettings.appBar.buttonBorder}`,
                  backgroundColor:
                    themeMode === "dark"
                      ? "rgba(15,23,42,0.55)"
                      : "rgba(248,250,252,0.9)",
                }}
              >
                <Avatar
                  sx={{
                    width: 34,
                    height: 34,
                    fontSize: 14,
                    color: "#ffffff",
                    backgroundColor: themeSettings.accentStrong,
                    fontWeight: 700,
                  }}
                >
                  {username?.charAt(0)?.toUpperCase()}
                </Avatar>

                <Box
                  sx={{
                    textAlign: "left",
                    display: { xs: "none", md: "block" },
                    lineHeight: 1.15,
                  }}
                >
                  <Typography
                    variant="body2"
                    sx={{
                      fontSize: 13,
                      fontWeight: 600,
                      color: themeSettings.appBar.text,
                      lineHeight: 1.2,
                    }}
                  >
                    {username}
                  </Typography>

                  <Typography
                    variant="caption"
                    sx={{
                      fontSize: 11,
                      color: themeSettings.appBar.muted,
                      fontWeight: 500,
                      display: "block",
                      lineHeight: 1.15,
                    }}
                  >
                    {role}
                  </Typography>
                </Box>
              </Box>
            </Box>
          </Toolbar>
        </AppBar>

        <Box
          component="main"
          sx={{
            flex: 1,
            width: "100%",
            minHeight: 0,
            p: { xs: 1.5, sm: 2, lg: 2.5, xl: 3 },
            overflow: "auto",
            boxSizing: "border-box",
            backgroundColor: themeMode === "dark" ? "#0b1220" : "#eef3f8",
            scrollbarWidth: "none",
            msOverflowStyle: "none",
            "&::-webkit-scrollbar": {
              width: 0,
              height: 0,
              display: "none",
            },
          }}
        >
          <Outlet />
        </Box>
      </Box>
    </Box>
  );
}
