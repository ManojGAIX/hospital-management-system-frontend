import React, { useEffect, useState } from "react";
import api from "../services/api";
import { sortNewestFirst } from "../utils/sortNewestFirst";
import FilterBar from "../components/FilterBar";

import {
  Box,
  Paper,
  Typography,
  TextField,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TableContainer,
  Button,
  TablePagination,
  Chip,
  Tabs,
  Tab,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Stack,
  Tooltip,
  Divider,
  CircularProgress,
  Select,
  MenuItem,
  InputAdornment,
} from "@mui/material";

import LocalPharmacyIcon from "@mui/icons-material/LocalPharmacy";
import ReceiptLongIcon from "@mui/icons-material/ReceiptLong";
import CurrencyRupeeIcon from "@mui/icons-material/CurrencyRupee";
import TodayIcon from "@mui/icons-material/Today";

import VisibilityIcon from "@mui/icons-material/Visibility";
import PictureAsPdfIcon from "@mui/icons-material/PictureAsPdf";
import PrintIcon from "@mui/icons-material/Print";
import SearchIcon from "@mui/icons-material/Search";
import RefreshIcon from "@mui/icons-material/Refresh";
import IconButton from "@mui/material/IconButton";

<IconButton
  color="error"
  onClick={() => handleGeneratePDF(sale.id)}
  title="Download PDF"
>
  <PictureAsPdfIcon fontSize="large" />
</IconButton>;

import { toast } from "react-toastify";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import hospitalLogo from "/logo.png";
import { useNavigate } from "react-router-dom";
import { getMedicineLabel } from "../utils/medicineFormatter";

export default function PharmacyHistory() {
  const navigate = useNavigate();

  const [sales, setSales] = useState([]);
  const [search, setSearch] = useState("");
  const [invoiceStartDate, setInvoiceStartDate] = useState("");
  const [invoiceEndDate, setInvoiceEndDate] = useState("");
  const [invoicePaymentMode, setInvoicePaymentMode] = useState("ALL");

  const [page, setPage] = React.useState(0);
  const [rowsPerPage, setRowsPerPage] = React.useState(5); // Default to 5 rows

  const [tabIndex, setTabIndex] = useState(0); // 0 = Invoices, 1 = Medicines Sold Report
  const [reportData, setReportData] = useState([]);
  const [reportSearch, setReportSearch] = useState("");
  const [reportStartDate, setReportStartDate] = useState("");
  const [reportEndDate, setReportEndDate] = useState("");

  const [reportPage, setReportPage] = useState(0);
  const [reportRowsPerPage, setReportRowsPerPage] = useState(10);

  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [previewBill, setPreviewBill] = useState(null);

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0); // Reset to first page
  };

  const handleReportPageChange = (event, newPage) => {
    setReportPage(newPage);
  };

  const handleReportRowsPerPageChange = (event) => {
    setReportRowsPerPage(parseInt(event.target.value, 10));
    setReportPage(0);
  };

  useEffect(() => {
    loadHistory();
    loadReport();
  }, []);

  const loadHistory = async () => {
    try {
      const res = await api.get("api/pharmacy/history");

      setSales(
        sortNewestFirst(res.data, ["saleDate", "createdDate", "createdAt"]),
      );
    } catch (err) {
      console.error(err);
    }
  };

  const loadReport = async () => {
    try {
      const res = await api.get("api/pharmacy/sales-report");
      setReportData(res.data || []);
    } catch (err) {
      console.error("Failed to load sales report", err);
    }
  };

  const filtered = sales.filter((s) => {
    const matchesSearch =
      (s.invoiceNumber || "").toLowerCase().includes(search.toLowerCase()) ||
      (s.patientName || "").toLowerCase().includes(search.toLowerCase()) ||
      (s.mobile || "").includes(search);

    const saleTime = s.saleDate ? new Date(s.saleDate).getTime() : null;
    const matchesStartDate =
      !invoiceStartDate ||
      (saleTime !== null &&
        saleTime >= new Date(`${invoiceStartDate}T00:00:00`).getTime());
    const matchesEndDate =
      !invoiceEndDate ||
      (saleTime !== null &&
        saleTime <= new Date(`${invoiceEndDate}T23:59:59`).getTime());

    const matchesPayMode =
      invoicePaymentMode === "ALL" ||
      (s.paymentMode || "").toUpperCase() === invoicePaymentMode;

    return matchesSearch && matchesStartDate && matchesEndDate && matchesPayMode;
  });

  const filteredReport = reportData.filter((item) => {
    const matchesSearch =
      (item.patientName || "")
        .toLowerCase()
        .includes(reportSearch.toLowerCase()) ||
      (item.medicineName || "")
        .toLowerCase()
        .includes(reportSearch.toLowerCase()) ||
      (item.invoiceNumber || "")
        .toLowerCase()
        .includes(reportSearch.toLowerCase());

    const matchesStartDate =
      !reportStartDate || new Date(item.saleDate) >= new Date(reportStartDate);

    const matchesEndDate =
      !reportEndDate ||
      new Date(item.saleDate) <= new Date(reportEndDate + "T23:59:59");

    return matchesSearch && matchesStartDate && matchesEndDate;
  });

  const totalRevenue = filtered.reduce(
    (sum, bill) => sum + Number(bill.finalAmount || 0),
    0,
  );

  const todayRevenue = filtered.reduce((sum, bill) => {
    if (!bill.saleDate) return sum;

    const billDate = new Date(bill.saleDate);

    const today = new Date();

    console.log("billDate", billDate);
    console.log("today", today);

    const isToday =
      billDate.getDate() === today.getDate() &&
      billDate.getMonth() === today.getMonth() &&
      billDate.getFullYear() === today.getFullYear();

    console.log("isToday", isToday);

    return isToday ? sum + Number(bill.finalAmount || 0) : sum;
  }, 0);

  const todayBillsCount = filtered.filter((bill) => {
    if (!bill.saleDate) return false;

    const billDate = new Date(bill.saleDate);
    const today = new Date();

    return (
      billDate.getDate() === today.getDate() &&
      billDate.getMonth() === today.getMonth() &&
      billDate.getFullYear() === today.getFullYear()
    );
  }).length;

  const todayCashRevenue = filtered.reduce((sum, bill) => {
    if (!bill.saleDate) return sum;

    const billDate = new Date(bill.saleDate);
    const today = new Date();

    const isToday =
      billDate.getDate() === today.getDate() &&
      billDate.getMonth() === today.getMonth() &&
      billDate.getFullYear() === today.getFullYear();

    const isCash = bill.paymentMode?.toUpperCase() === "CASH";

    return isToday && isCash ? sum + Number(bill.finalAmount || 0) : sum;
  }, 0);

  const todayUpiRevenue = filtered.reduce((sum, bill) => {
    if (!bill.saleDate) return sum;

    const billDate = new Date(bill.saleDate);
    const today = new Date();

    const isToday =
      billDate.getDate() === today.getDate() &&
      billDate.getMonth() === today.getMonth() &&
      billDate.getFullYear() === today.getFullYear();

    const isUpi = bill.paymentMode?.toUpperCase() === "UPI";

    return isToday && isUpi ? sum + Number(bill.finalAmount || 0) : sum;
  }, 0);

  const todayCardRevenue = filtered.reduce((sum, bill) => {
    if (!bill.saleDate) return sum;

    const billDate = new Date(bill.saleDate);
    const today = new Date();

    const isToday =
      billDate.getDate() === today.getDate() &&
      billDate.getMonth() === today.getMonth() &&
      billDate.getFullYear() === today.getFullYear();

    const isCard = bill.paymentMode?.toUpperCase() === "CARD";

    return isToday && isCard ? sum + Number(bill.finalAmount || 0) : sum;
  }, 0);

  const handleView = (id) => {
    window.open(`/pharmacy-bill/${id}`, "_blank");
  };

  const handlePreview = async (saleId) => {
    setPreviewOpen(true);
    setPreviewLoading(true);
    setPreviewBill(null);
    try {
      const res = await api.get(`/api/pharmacy/${saleId}`);
      setPreviewBill({
        ...res.data.invoice,
        items: res.data.items || [],
      });
    } catch (err) {
      console.error(err);
      toast.error("Failed to load bill preview");
      setPreviewOpen(false);
    } finally {
      setPreviewLoading(false);
    }
  };

  const handleGeneratePDF = async (saleId) => {
    try {
      const res = await api.get(`/api/pharmacy/${saleId}`);

      const billData = {
        ...res.data.invoice, // ✅ invoice, not sale
        items: res.data.items || [],
      };

      generatePDF(billData);
    } catch (err) {
      console.error(err);
      toast.error("Failed to load bill details");
    }
  };

  const createBillPDF = (billData) => {
    if (!billData) return null;

    const doc = new jsPDF();

    // ==========================
    // HEADER
    // ==========================

    doc.setFontSize(18);
    doc.setTextColor(30, 58, 138);
    doc.setFont(undefined, "bold");

    doc.text("MADHAV MEDICAL & GENERAL STORES", 105, 18, {
      align: "center",
    });

    doc.setFontSize(10);
    doc.setTextColor(80, 80, 80);
    doc.setFont(undefined, "normal");

    doc.text(
      "Madhav Hosp. Premises, Near Kanni Towers, Railway Station Road, Indi - 586209",
      105,
      28,
      {
        align: "center",
      },
    );

    doc.setDrawColor(30, 58, 138);
    doc.setLineWidth(0.5);
    doc.line(10, 34, 200, 34);

    // ==========================
    // TITLE
    // ==========================

    doc.setFontSize(16);
    doc.setTextColor(30, 58, 138);
    doc.setFont(undefined, "bold");

    doc.text("PHARMACY BILL", 105, 44, {
      align: "center",
    });

    // ==========================
    // PATIENT DETAILS
    // ==========================

    let y = 58;

    doc.setTextColor(0);
    doc.setFontSize(11);

    doc.setFont(undefined, "bold");
    doc.text("Patient Name", 15, y);
    doc.text(":", 50, y);

    doc.setFont(undefined, "normal");
    doc.text(String(billData.patientName || "-"), 55, y);

    doc.setFont(undefined, "bold");
    doc.text("Invoice No", 125, y);
    doc.text(":", 150, y);

    doc.setFont(undefined, "normal");
    doc.text(String(billData.invoiceNumber || "-"), 155, y);

    y += 10;

    doc.setFont(undefined, "bold");
    doc.text("Mobile", 15, y);
    doc.text(":", 50, y);

    doc.setFont(undefined, "normal");
    doc.text(String(billData.mobile || "-"), 55, y);

    doc.setFont(undefined, "bold");
    doc.text("Date", 125, y);
    doc.text(":", 150, y);

    doc.setFont(undefined, "normal");

    const billDate = billData.saleDate
      ? new Date(billData.saleDate).toLocaleDateString("en-GB")
      : "-";

    doc.text(billDate, 155, y);

    // ==========================
    // ITEMS TABLE
    // ==========================

    const body = (billData.items || []).map((item, index) => [
      index + 1,
      getMedicineLabel(item) || item.medicineName || "",
      item.quantity || 0,
      Number(item.unitPrice || 0).toFixed(2),
      `${item.gstPercent || 0}%`,
      Number(item.subtotal || 0).toFixed(2),
    ]);

    autoTable(doc, {
      startY: y + 12,

      head: [["SI No", "Medicine", "Qty", "Price", "GST", "Amount"]],

      body,

      theme: "grid",

      headStyles: {
        fillColor: [30, 58, 138],
        textColor: 255,
        halign: "center",
      },
    });

    // ==========================
    // TOTALS
    // ==========================

    let finalY = doc.lastAutoTable.finalY + 15;

    if (finalY + 68 > 280) {
      doc.addPage();
      finalY = 20;
    }

    const subtotal = Number(billData.subtotal || 0);
    const gstAmount = Number(billData.gstAmount || 0);
    const discount = Number(billData.discount || 0);
    const finalAmount = Number(billData.finalAmount || 0);

    doc.setFontSize(11);
    doc.setTextColor(0);

    doc.text(`Subtotal : Rs. ${subtotal.toFixed(2)}`, 195, finalY, {
      align: "right",
    });

    doc.text(`GST : Rs. ${gstAmount.toFixed(2)}`, 195, finalY + 8, {
      align: "right",
    });

    doc.text(`Discount : Rs. ${discount.toFixed(2)}`, 195, finalY + 16, {
      align: "right",
    });

    doc.setFont(undefined, "bold");
    doc.setFontSize(15);
    doc.setTextColor(30, 58, 138);

    doc.text(`Grand Total : Rs. ${finalAmount.toFixed(2)}`, 195, finalY + 30, {
      align: "right",
    });

    // ==========================
    // SIGNATURE
    // ==========================

    const signY = finalY + 55;

    doc.line(140, signY, 190, signY);

    doc.setFontSize(10);
    doc.setTextColor(0);

    doc.text("Authorized Signature", 148, signY + 8);

    return doc;
  };

  const generatePDF = (billData) => {
    const doc = createBillPDF(billData);
    if (!doc) return;
    doc.save(`${billData.invoiceNumber || "PharmacyBill"}.pdf`);
  };

  const handlePrintPreviewPDF = (billData) => {
    const doc = createBillPDF(billData);
    if (!doc) return;
    doc.autoPrint();
    const blobUrl = doc.output("bloburl");
    window.open(blobUrl, "_blank");
  };

  const paginatedInvoices = filtered.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage,
  );

  return (
    <Box p={3}>
      <Paper
        elevation={0}
        sx={{
          p: 3,
          mb: 3,

          borderRadius: "24px",

          background:
            "linear-gradient(135deg, #1E40AF 0%, #2563EB 50%, #06B6D4 100%)",

          color: "#fff",

          boxShadow: "0 15px 35px rgba(30,64,175,0.20)",

          position: "relative",
          overflow: "hidden",
        }}
      >
        {/* Background Effect */}

        <Box
          sx={{
            position: "absolute",
            top: -50,
            right: -50,
            width: 160,
            height: 160,
            borderRadius: "50%",
            background: "rgba(255,255,255,0.08)",
          }}
        />

        <Box
          sx={{
            position: "relative",

            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",

            flexWrap: "wrap",
            gap: 2,
          }}
        >
          {/* LEFT SIDE */}

          <Box>
            <Typography
              variant="h4"
              sx={{
                fontWeight: 800,
                display: "flex",
                alignItems: "center",
                gap: 1,
                mb: 1,
              }}
            >
              <LocalPharmacyIcon fontSize="large" />
              Pharmacy Billing History
            </Typography>

            <Typography
              variant="body2"
              sx={{
                opacity: 0.9,
              }}
            >
              View, search and download all pharmacy bills
            </Typography>
          </Box>

          {/* RIGHT SIDE */}

          <Box
            sx={{
              display: "flex",
              gap: 2,
              flexWrap: "wrap",
            }}
          >
            <Chip
              icon={<ReceiptLongIcon />}
              label={`Total Bills: ${filtered.length} `}
              sx={{
                height: 42,

                background: "rgba(255,255,255,0.15)",

                backdropFilter: "blur(10px)",

                color: "#fff",

                border: "1px solid rgba(255,255,255,0.20)",

                fontWeight: 700,

                "& .MuiChip-icon": {
                  color: "#BFDBFE",
                },
              }}
            />

            {/* <Chip
              icon={<CurrencyRupeeIcon />}
              label={`Total Revenue: ₹${totalRevenue.toLocaleString("en-IN")} `}
              sx={{
                height: 42,

                background: "rgba(16,185,129,0.20)",

                backdropFilter: "blur(10px)",

                color: "#fff",

                border: "1px solid rgba(255,255,255,0.20)",

                fontWeight: 700,

                "& .MuiChip-icon": {
                  color: "#BBF7D0",
                },
              }}
            /> */}

            {/* <Chip
              icon={<TodayIcon />}
              label={`Today Bills: ${todayBillsCount} `}
              sx={{
                height: 42,

                background: "rgba(245,158,11,0.20)",

                backdropFilter: "blur(10px)",

                color: "#fff",

                border: "1px solid rgba(255,255,255,0.20)",

                fontWeight: 700,

                "& .MuiChip-icon": {
                  color: "#FDE68A",
                },
              }}
            /> */}

            {/* <Chip
              icon={<TodayIcon />}
              label={`Today : ₹${todayRevenue.toLocaleString("en-IN")}`}
              sx={{
                height: 42,

                background: "rgba(245,158,11,0.20)",

                backdropFilter: "blur(10px)",

                color: "#fff",

                border: "1px solid rgba(255,255,255,0.20)",

                fontWeight: 700,

                "& .MuiChip-icon": {
                  color: "#FDE68A",
                },
              }}
            /> */}

            {/* <Chip
              icon={<TodayIcon />}
              label={`Today Cash: ₹${todayCashRevenue.toLocaleString("en-IN")}`}
              sx={{
                height: 42,

                background: "rgba(245,158,11,0.20)",

                backdropFilter: "blur(10px)",

                color: "#fff",

                border: "1px solid rgba(255,255,255,0.20)",

                fontWeight: 700,

                "& .MuiChip-icon": {
                  color: "#FDE68A",
                },
              }}
            /> */}

            {/* <Chip
              icon={<TodayIcon />}
              label={`Today UPI: ₹${todayUpiRevenue.toLocaleString("en-IN")}`}
              sx={{
                height: 42,

                background: "rgba(245,158,11,0.20)",

                backdropFilter: "blur(10px)",

                color: "#fff",

                border: "1px solid rgba(255,255,255,0.20)",

                fontWeight: 700,

                "& .MuiChip-icon": {
                  color: "#FDE68A",
                },
              }}
            /> */}
          </Box>
        </Box>
      </Paper>
      {/* TABS FOR HISTORY VS REPORT */}
      <Tabs
        value={tabIndex}
        onChange={(e, v) => setTabIndex(v)}
        sx={{
          mb: 3,
          borderBottom: "1px solid #E2E8F0",
          "& .MuiTab-root": {
            textTransform: "none",
            fontWeight: 700,
            fontSize: "1rem",
            color: "#64748B",
          },
          "& .Mui-selected": {
            color: "#1E40AF !important",
          },
          "& .MuiTabs-indicator": {
            backgroundColor: "#1E40AF",
            height: "3px",
            borderRadius: "3px",
          },
        }}
      >
        <Tab label="Sales Invoices" />
        <Tab label="Medicines Sold Report" />
      </Tabs>

      {tabIndex === 0 && (
        <>
          <FilterBar
            fromDate={invoiceStartDate}
            onFromDateChange={(val) => {
              setInvoiceStartDate(val);
              setPage(0);
            }}
            toDate={invoiceEndDate}
            onToDateChange={(val) => {
              setInvoiceEndDate(val);
              setPage(0);
            }}
            selects={[
              {
                label: "PAYMENT MODES",
                value: invoicePaymentMode,
                onChange: (val) => {
                  setInvoicePaymentMode(val);
                  setPage(0);
                },
                options: [
                  { value: "ALL", label: "All modes" },
                  { value: "CASH", label: "CASH" },
                  { value: "UPI", label: "UPI" },
                  { value: "CARD", label: "CARD" },
                  { value: "SPLIT", label: "SPLIT" },
                ],
              },
            ]}
            searchValue={search}
            onSearchChange={(val) => {
              setSearch(val);
              setPage(0);
            }}
            searchPlaceholder="Search Invoice / Patient / Mobile"
            onReset={() => {
              setSearch("");
              setInvoiceStartDate("");
              setInvoiceEndDate("");
              setInvoicePaymentMode("ALL");
              setPage(0);
              loadHistory();
            }}
            onSearch={() => setPage(0)}
          />

          <TableContainer>
            <Table size="small">
              <TableHead
                sx={{
                  background: "linear-gradient(90deg,#1E40AF,#3B82F6)",
                }}
              >
                <TableRow
                  sx={{
                    background: "linear-gradient(90deg,#1E40AF,#3B82F6)",
                  }}
                >
                  <TableCell sx={{ color: "#fff", fontWeight: "bold" }}>
                    SI No
                  </TableCell>
                  <TableCell sx={{ color: "#fff" }}>Invoice No</TableCell>

                  <TableCell sx={{ color: "#fff" }}>Patient</TableCell>

                  <TableCell sx={{ color: "#fff" }}>Mobile</TableCell>

                  <TableCell sx={{ color: "#fff" }}>Date</TableCell>

                  <TableCell sx={{ color: "#fff" }}>Amount</TableCell>

                  <TableCell sx={{ color: "#fff" }}>PAY</TableCell>

                  <TableCell sx={{ color: "#fff" }}>Action</TableCell>
                </TableRow>
              </TableHead>

              <TableBody>
                {paginatedInvoices.map((sale, index) => (
                  <TableRow key={sale.id}>
                    <TableCell sx={{ fontWeight: "500", textAlign: "center" }}>
                      {page * rowsPerPage + index + 1}
                    </TableCell>
                    <TableCell>{sale.invoiceNumber}</TableCell>

                    <TableCell>{sale.patientName}</TableCell>

                    <TableCell>{sale.mobile}</TableCell>

                    <TableCell>
                      {new Date(sale.saleDate).toLocaleDateString()}
                    </TableCell>

                    <TableCell>
                      ₹
                      {Math.round(Number(sale.finalAmount || 0)).toLocaleString(
                        "en-IN",
                      )}
                    </TableCell>

                    <TableCell>{sale.paymentMode}</TableCell>

                    <TableCell>
                      <Stack direction="row" spacing={1} alignItems="center">
                        <Tooltip title="Preview Bill">
                          <IconButton
                            size="small"
                            onClick={() => handlePreview(sale.id)}
                            sx={{
                              color: "#2563EB",
                              backgroundColor: "#EFF6FF",
                              border: "1px solid #BFDBFE",
                              transition: "all 0.2s ease",
                              "&:hover": {
                                backgroundColor: "#DBEAFE",
                                transform: "scale(1.08)",
                              },
                            }}
                          >
                            <VisibilityIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>

                        <Tooltip title="Download PDF">
                          <IconButton
                            size="small"
                            onClick={() => handleGeneratePDF(sale.id)}
                            sx={{
                              color: "#DC2626",
                              backgroundColor: "#FEF2F2",
                              border: "1px solid #FECACA",
                              transition: "all 0.2s ease",
                              "&:hover": {
                                backgroundColor: "#FEE2E2",
                                transform: "scale(1.08)",
                              },
                            }}
                          >
                            <PictureAsPdfIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      </Stack>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>

          <TablePagination
            rowsPerPageOptions={[5, 10, 25, 50]}
            component="div"
            count={filtered.length}
            rowsPerPage={rowsPerPage}
            page={page}
            onPageChange={handleChangePage}
            onRowsPerPageChange={handleChangeRowsPerPage}
          />
        </>
      )}

      {tabIndex === 1 && (
        <Box>
          <FilterBar
            fromDate={reportStartDate}
            onFromDateChange={(val) => {
              setReportStartDate(val);
              setReportPage(0);
            }}
            toDate={reportEndDate}
            onToDateChange={(val) => {
              setReportEndDate(val);
              setReportPage(0);
            }}
            searchValue={reportSearch}
            onSearchChange={(val) => {
              setReportSearch(val);
              setReportPage(0);
            }}
            searchPlaceholder="Search Patient / Medicine / Invoice"
            onReset={() => {
              setReportSearch("");
              setReportStartDate("");
              setReportEndDate("");
              setReportPage(0);
              loadReport();
            }}
            onSearch={() => setReportPage(0)}
          />

          {/* Table */}
          <TableContainer
            component={Paper}
            elevation={0}
            sx={{ border: "1px solid #E2E8F0", borderRadius: "16px" }}
          >
            <Table size="small">
              <TableHead
                sx={{ background: "linear-gradient(90deg,#1E40AF,#3B82F6)" }}
              >
                <TableRow>
                  <TableCell sx={{ color: "#fff", fontWeight: "bold" }}>
                    SI No
                  </TableCell>
                  <TableCell sx={{ color: "#fff", fontWeight: "bold" }}>
                    Invoice No
                  </TableCell>
                  <TableCell sx={{ color: "#fff", fontWeight: "bold" }}>
                    Date
                  </TableCell>
                  <TableCell sx={{ color: "#fff", fontWeight: "bold" }}>
                    Patient/Customer
                  </TableCell>
                  <TableCell sx={{ color: "#fff", fontWeight: "bold" }}>
                    Medicine
                  </TableCell>
                  <TableCell sx={{ color: "#fff", fontWeight: "bold" }}>
                    Batch
                  </TableCell>
                  <TableCell sx={{ color: "#fff", fontWeight: "bold" }}>
                    Expiry
                  </TableCell>
                  <TableCell sx={{ color: "#fff", fontWeight: "bold" }}>
                    Qty
                  </TableCell>
                  <TableCell sx={{ color: "#fff", fontWeight: "bold" }}>
                    Price
                  </TableCell>
                  <TableCell sx={{ color: "#fff", fontWeight: "bold" }}>
                    Subtotal
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredReport.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={10}
                      align="center"
                      sx={{ py: 6, color: "text.secondary" }}
                    >
                      No matching records found.
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredReport
                    .slice(
                      reportPage * reportRowsPerPage,
                      reportPage * reportRowsPerPage + reportRowsPerPage,
                    )
                    .map((item, idx) => (
                      <TableRow
                        key={idx}
                        sx={{ "&:hover": { background: "#F8FAFC" } }}
                      >
                        <TableCell sx={{ textAlign: "center" }}>
                          {reportPage * reportRowsPerPage + idx + 1}
                        </TableCell>
                        <TableCell sx={{ fontWeight: 600 }}>
                          {item.invoiceNumber}
                        </TableCell>
                        <TableCell>
                          {item.saleDate
                            ? new Date(item.saleDate).toLocaleDateString()
                            : "-"}
                        </TableCell>
                        <TableCell sx={{ fontWeight: 500 }}>
                          {item.patientName}
                        </TableCell>
                        <TableCell>
                          {getMedicineLabel(item) || item.medicineName}
                        </TableCell>
                        <TableCell>{item.batchNo || "-"}</TableCell>
                        <TableCell>
                          {item.expiryDate
                            ? new Date(item.expiryDate)
                                .toLocaleDateString("en-US", {
                                  month: "short",
                                  year: "numeric",
                                })
                                .toUpperCase()
                            : "-"}
                        </TableCell>
                        <TableCell>{item.quantity}</TableCell>
                        <TableCell>₹{item.unitPrice?.toFixed(2)}</TableCell>
                        <TableCell sx={{ fontWeight: 600, color: "#1E40AF" }}>
                          ₹{item.subtotal?.toFixed(2)}
                        </TableCell>
                      </TableRow>
                    ))
                )}
              </TableBody>
            </Table>
          </TableContainer>

          <TablePagination
            rowsPerPageOptions={[10, 25, 50, 100]}
            component="div"
            count={filteredReport.length}
            rowsPerPage={reportRowsPerPage}
            page={reportPage}
            onPageChange={handleReportPageChange}
            onRowsPerPageChange={handleReportRowsPerPageChange}
          />
        </Box>
      )}

      {/* INVOICE PREVIEW DIALOG */}
      <Dialog
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
        fullWidth
        maxWidth="md"
        PaperProps={{
          sx: {
            borderRadius: "18px",
            overflow: "hidden",
          },
        }}
      >
        <DialogTitle
          sx={{
            px: 3,
            py: 2.25,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 1.5,
            flexWrap: "wrap",
            fontWeight: 700,
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.25 }}>
            <Box
              sx={{
                width: 38,
                height: 38,
                borderRadius: "10px",
                display: "grid",
                placeItems: "center",
                bgcolor: "#eff6ff",
                color: "#1d4ed8",
              }}
            >
              <ReceiptLongIcon fontSize="small" />
            </Box>
            <Box>
              <Typography variant="h6" sx={{ fontWeight: 700, lineHeight: 1.2 }}>
                Pharmacy Bill Preview
              </Typography>
              {previewBill?.invoiceNumber && (
                <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                  {previewBill.invoiceNumber}
                </Typography>
              )}
            </Box>
          </Box>
          {previewBill?.paymentMode && (
            <Chip
              label={previewBill.paymentMode}
              size="small"
              color="primary"
              variant="outlined"
              sx={{ fontWeight: 700, borderRadius: "8px" }}
            />
          )}
        </DialogTitle>
        <DialogContent dividers sx={{ p: { xs: 2, sm: 3 } }}>
          {previewLoading ? (
            <Box sx={{ display: "flex", justifyContent: "center", py: 5 }}>
              <CircularProgress />
            </Box>
          ) : previewBill ? (
            <Stack spacing={2.25}>
              {/* Patient & Invoice Metadata Card */}
              <Paper
                variant="outlined"
                sx={{
                  p: 2,
                  borderRadius: "14px",
                  display: "grid",
                  gridTemplateColumns: {
                    xs: "repeat(2, minmax(0, 1fr))",
                    sm: "repeat(4, minmax(0, 1fr))",
                  },
                  gap: 2,
                }}
              >
                <Box>
                  <Typography
                    variant="caption"
                    color="text.secondary"
                    sx={{ fontWeight: 700, letterSpacing: "0.04em", display: "block" }}
                  >
                    PATIENT
                  </Typography>
                  <Typography variant="body2" sx={{ fontWeight: 700, mt: 0.35 }}>
                    {previewBill.patientName || "-"}
                  </Typography>
                </Box>
                <Box>
                  <Typography
                    variant="caption"
                    color="text.secondary"
                    sx={{ fontWeight: 700, letterSpacing: "0.04em", display: "block" }}
                  >
                    MOBILE
                  </Typography>
                  <Typography variant="body2" sx={{ fontWeight: 600, mt: 0.35 }}>
                    {previewBill.mobile || "-"}
                  </Typography>
                </Box>
                <Box>
                  <Typography
                    variant="caption"
                    color="text.secondary"
                    sx={{ fontWeight: 700, letterSpacing: "0.04em", display: "block" }}
                  >
                    DATE
                  </Typography>
                  <Typography variant="body2" sx={{ fontWeight: 600, mt: 0.35 }}>
                    {previewBill.saleDate
                      ? new Date(previewBill.saleDate).toLocaleDateString("en-IN", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        })
                      : "-"}
                  </Typography>
                </Box>
                <Box>
                  <Typography
                    variant="caption"
                    color="text.secondary"
                    sx={{ fontWeight: 700, letterSpacing: "0.04em", display: "block" }}
                  >
                    PAYMENT MODE
                  </Typography>
                  <Typography variant="body2" sx={{ fontWeight: 700, mt: 0.35 }}>
                    {previewBill.paymentMode || "-"}
                  </Typography>
                </Box>
              </Paper>

              {/* Medicines Table Card */}
              <TableContainer
                component={Paper}
                variant="outlined"
                sx={{ borderRadius: "14px", overflow: "hidden" }}
              >
                <Table size="small">
                  <TableHead>
                    <TableRow sx={{ bgcolor: "#1e40af" }}>
                      <TableCell sx={{ color: "#fff", fontWeight: 700, width: 48 }}>
                        #
                      </TableCell>
                      <TableCell sx={{ color: "#fff", fontWeight: 700 }}>
                        Medicine
                      </TableCell>
                      <TableCell sx={{ color: "#fff", fontWeight: 700 }}>
                        Batch
                      </TableCell>
                      <TableCell align="right" sx={{ color: "#fff", fontWeight: 700 }}>
                        Qty
                      </TableCell>
                      <TableCell align="right" sx={{ color: "#fff", fontWeight: 700 }}>
                        Rate
                      </TableCell>
                      <TableCell align="right" sx={{ color: "#fff", fontWeight: 700 }}>
                        Amount
                      </TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {(previewBill.items || []).length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={6} align="center" sx={{ py: 3 }}>
                          No items found.
                        </TableCell>
                      </TableRow>
                    ) : (
                      (previewBill.items || []).map((item, idx) => (
                        <TableRow key={item.id || idx} hover>
                          <TableCell>{idx + 1}</TableCell>
                          <TableCell sx={{ fontWeight: 600 }}>
                            {getMedicineLabel(item)}
                          </TableCell>
                          <TableCell>{item.batchNumber || "-"}</TableCell>
                          <TableCell align="right">{item.quantity}</TableCell>
                          <TableCell align="right">
                            ₹{Number(item.unitPrice || 0).toFixed(2)}
                          </TableCell>
                          <TableCell align="right" sx={{ fontWeight: 700 }}>
                            ₹{Number(item.subtotal || 0).toFixed(2)}
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </TableContainer>

              {/* Totals Summary Card */}
              <Paper
                variant="outlined"
                sx={{
                  p: 2,
                  borderRadius: "14px",
                  display: "grid",
                  gridTemplateColumns: {
                    xs: "repeat(2, minmax(0, 1fr))",
                    sm: "repeat(4, minmax(0, 1fr))",
                  },
                  gap: 2,
                  alignItems: "center",
                }}
              >
                <Box>
                  <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                    Subtotal
                  </Typography>
                  <Typography variant="body2" sx={{ fontWeight: 700 }}>
                    ₹{Number(previewBill.subtotal || 0).toFixed(2)}
                  </Typography>
                </Box>
                <Box>
                  <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                    GST
                  </Typography>
                  <Typography variant="body2" sx={{ fontWeight: 700 }}>
                    ₹{Number(previewBill.gstAmount || 0).toFixed(2)}
                  </Typography>
                </Box>
                <Box>
                  <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                    Discount
                  </Typography>
                  <Typography variant="body2" sx={{ fontWeight: 700 }}>
                    ₹{Number(previewBill.discount || 0).toFixed(2)}
                  </Typography>
                </Box>
                <Box sx={{ textAlign: { xs: "left", sm: "right" } }}>
                  <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                    Total Amount
                  </Typography>
                  <Typography variant="h6" color="primary" sx={{ fontWeight: 800, lineHeight: 1.2 }}>
                    ₹{Math.round(Number(previewBill.finalAmount || 0)).toLocaleString("en-IN")}
                  </Typography>
                </Box>
              </Paper>
            </Stack>
          ) : null}
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2, gap: 1 }}>
          <Button
            onClick={() => setPreviewOpen(false)}
            sx={{ borderRadius: "10px", textTransform: "none", fontWeight: 600 }}
          >
            Close
          </Button>
          {previewBill?.id && (
            <Button
              variant="outlined"
              onClick={() => handleView(previewBill.id)}
              sx={{ borderRadius: "10px", textTransform: "none", fontWeight: 700 }}
            >
              Open Full View
            </Button>
          )}
          {previewBill && (
            <Button
              variant="outlined"
              color="primary"
              startIcon={<PrintIcon />}
              onClick={() => handlePrintPreviewPDF(previewBill)}
              sx={{ borderRadius: "10px", textTransform: "none", fontWeight: 700 }}
            >
              Print Preview
            </Button>
          )}
          {previewBill && (
            <Button
              variant="contained"
              color="error"
              startIcon={<PictureAsPdfIcon />}
              onClick={() => generatePDF(previewBill)}
              sx={{ borderRadius: "10px", textTransform: "none", fontWeight: 700 }}
            >
              Download PDF
            </Button>
          )}
        </DialogActions>
      </Dialog>
    </Box>
  );
}
