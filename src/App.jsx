import { lazy, Suspense, useMemo } from "react";

import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import { CircularProgress, Box, ThemeProvider, createTheme } from "@mui/material";
import "react-toastify/dist/ReactToastify.css";
import { useThemeMode } from "./context/ThemeModeContext";

// ============================================
// PAGES (lazy-loaded to reduce the initial bundle)
// ============================================

const Login = lazy(() => import("./pages/Login"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const Doctors = lazy(() => import("./pages/Doctors"));
const Patients = lazy(() => import("./pages/Patients/Patients"));
const Appointments = lazy(() => import("./pages/Appointments"));
const Billing = lazy(() => import("./pages/Billing"));
const Prescriptions = lazy(() => import("./pages/Prescriptions"));
const Medicines = lazy(() => import("./pages/Medicines"));
const Pharmacy = lazy(() => import("./pages/PharmacyBilling"));
const LabTests = lazy(() => import("./pages/LabTests"));
const ScanReports = lazy(() => import("./pages/ScanReports"));
const InvoiceHistory = lazy(() => import("./pages/InvoiceHistory"));
const SystemSettings = lazy(() => import("./pages/SystemSettings"));
const BedManagement = lazy(() => import("./pages/Beds"));
const PhysioManagement = lazy(() => import("./pages/PhysioManagement"));
const PharmacyHistory = lazy(() => import("./pages/PharmacyHistory"));
const PharmacyBillView = lazy(() => import("./pages/PharmacyBillView"));
const ProcedureMaster = lazy(() => import("./pages/ProcedureMaster"));
//const ProcedureEntry = lazy(() => import("./pages/ProcedureEntry"));
const ProcedureHistory = lazy(() => import("./pages/ProcedureHistory"));
const ProcedureBilling = lazy(() => import("./pages/ProcedureBilling"));
const ProcedureBillView = lazy(() => import("./pages/ProcedureBillView"));
const PatientProfile = lazy(() => import("./pages/PatientProfile"));
const LabResultEntry = lazy(() => import("./pages/LabResultEntry"));
const SupplierMaster = lazy(() => import("./pages/SupplierMaster"));
const PharmacyPurchase = lazy(() => import("./pages/PharmacyPurchase"));
const PurchaseRegister = lazy(() => import("./pages/PurchaseRegister"));
const CurrentStockRegister = lazy(
  () => import("./pages/CurrentStockRegister")
);
const PurchaseReturn = lazy(() => import("./pages/PurchaseReturn"));
const DischargeSummary = lazy(() => import("./pages/DischargeSummary"));
const HRModule = lazy(() => import("./pages/HRModule"));
const PharmacyDashboard = lazy(() => import("./pages/PharmacyDashboard"));
const ReportsDashboard = lazy(() => import("./pages/ReportsDashboard"));
// Professional Reports module pages
const ConsultationReport = lazy(() => import("./pages/reports/ConsultationReport"));
const RevenueReport = lazy(() => import("./pages/reports/RevenueReport"));
const BillingReport = lazy(() => import("./pages/reports/BillingReport"));
const PharmacySalesReport = lazy(() => import("./pages/reports/PharmacySalesReport"));
const LabTestsReport = lazy(() => import("./pages/reports/LabTestsReport"));
const LabScanReport = lazy(() => import("./pages/reports/LabScanReport"));
const DischargeReport = lazy(() => import("./pages/reports/DischargeReport"));
const InventoryReport = lazy(() => import("./pages/reports/InventoryReport"));
const HRReport = lazy(() => import("./pages/reports/HRReport"));

// ============================================
// COMPONENTS
// ============================================

import MainLayout from "./layouts/MainLayout";
import UserMaster from "./pages/UserMaster";

// Simple fallback shown while a lazy route chunk loads
function PageFallback() {
  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        minHeight: "60vh",
      }}
    >
      <CircularProgress />
    </Box>
  );
}

export default function App() {
  const { themeMode } = useThemeMode();

  const muiTheme = useMemo(
    () =>
      createTheme({
        palette: {
          mode: themeMode,
          ...(themeMode === "dark"
            ? {
                background: {
                  default: "#0b1220",
                  paper: "#111c33",
                },
                text: {
                  primary: "#e2e8f0",
                  secondary: "#94a3b8",
                },
                divider: "rgba(148, 163, 184, 0.16)",
              }
            : {}),
        },
        typography: {
          fontFamily:
            'Inter, "Noto Sans Kannada", "Noto Sans Devanagari", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
        },
      }),
    [themeMode],
  );

  return (
    <ThemeProvider theme={muiTheme}>
      <ToastContainer
        theme={themeMode}
        position="top-right"
        autoClose={3500}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        pauseOnFocusLoss
        draggable
        pauseOnHover
      />
      <BrowserRouter>
        <Suspense fallback={<PageFallback />}>
          <Routes>
          {/* LOGIN */}

          <Route path="/login" element={<Login />} />

          {/* DEFAULT */}

          <Route path="/" element={<Navigate to="/login" />} />

          {/* PROTECTED ROUTES */}

          <Route element={<MainLayout />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/pharmacy-dashboard" element={<PharmacyDashboard />} />

            <Route path="/doctors" element={<Doctors />} />

            <Route path="/patients" element={<Patients />} />

            <Route path="/appointments" element={<Appointments />} />

            <Route path="/billing" element={<Billing />} />

            <Route path="/prescriptions" element={<Prescriptions />} />

            <Route path="/medicines" element={<Medicines />} />

            <Route path="/PharmacyBilling" element={<Pharmacy />} />

            <Route path="/labtests" element={<LabTests />} />

            <Route path="/scanreports" element={<ScanReports />} />

            <Route path="/invoice-history" element={<InvoiceHistory />} />

            <Route path="/settings" element={<SystemSettings />} />

            <Route path="/beds" element={<BedManagement />} />

            <Route path="/userMaster" element={<UserMaster />} />
            <Route path="/physio" element={<PhysioManagement />} />

            <Route path="/PharmacyHistory" element={<PharmacyHistory />} />

            <Route path="/pharmacy-bill/:id" element={<PharmacyBillView />} />

            <Route path="/procedure-master" element={<ProcedureMaster />} />
            {/* <Route path="/procedure-entry" element={<ProcedureEntry />} /> */}
            <Route path="/procedure-history" element={<ProcedureHistory />} />

            <Route path="/procedure-billing" element={<ProcedureBilling />} />

            <Route path="/procedure-bill/:id" element={<ProcedureBillView />} />
            <Route path="/PatientProfile" element={<PatientProfile />} />
            <Route
              path="/PatientProfile/:patientId"
              element={<PatientProfile />}
            />

            <Route path="/LabResultEntry" element={<LabResultEntry />} />

            <Route path="/SupplierMaster" element={<SupplierMaster />} />
            <Route path="/PharmacyPurchase" element={<PharmacyPurchase />} />

            <Route path="/PurchaseRegister" element={<PurchaseRegister />} />
            <Route
              path="/CurrentStockRegister"
              element={<CurrentStockRegister />}
            />
            <Route path="/PurchaseReturn" element={<PurchaseReturn />} />
            <Route path="/discharge-summary" element={<DischargeSummary />} />
            <Route path="/hr" element={<HRModule />} />
            <Route path="/hr/employees" element={<HRModule />} />
            <Route path="/hr/departments" element={<HRModule />} />
            <Route path="/hr/designations" element={<HRModule />} />
            <Route path="/hr/roles" element={<HRModule />} />
            <Route path="/hr/attendance" element={<HRModule />} />
            <Route path="/hr/shifts" element={<HRModule />} />
            <Route path="/hr/leave" element={<HRModule />} />
            <Route path="/hr/holidays" element={<HRModule />} />
            <Route path="/hr/payroll" element={<HRModule />} />
            <Route path="/hr/documents" element={<HRModule />} />
            <Route path="/hr/reports" element={<HRModule />} />

            <Route path="/reports" element={<ReportsDashboard />} />
            <Route path="/reports/consultations" element={<ConsultationReport />} />
            <Route path="/reports/revenue" element={<RevenueReport />} />
            <Route path="/reports/billing" element={<BillingReport />} />
            <Route path="/reports/pharmacy-sales" element={<PharmacySalesReport />} />
            <Route path="/reports/lab-tests" element={<LabTestsReport />} />
            <Route path="/reports/lab-scans" element={<LabScanReport />} />
            <Route path="/reports/discharges" element={<DischargeReport />} />
            <Route path="/reports/inventory" element={<InventoryReport />} />
            <Route path="/reports/hr" element={<HRReport />} />
          </Route>
        </Routes>
        </Suspense>
      </BrowserRouter>
    </ThemeProvider>
  );
}
