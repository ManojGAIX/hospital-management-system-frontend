import { useState } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Box,
  Stack,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
} from "@mui/material";
import { formatIST } from "../../utils/istDateTime";
import { inr } from "../../utils/reportUtils";
import ReportPage from "../../components/reports/ReportPage";
import { REPORT_ENDPOINTS, fetchConsultationDetail } from "../../api/reportApi";

const COLUMNS = [
  { key: "consultationDate", label: "Date", render: (r) => formatIST(r.consultationDate) },
  { key: "visitNumber", label: "Visit No." },
  {
    key: "patientName",
    label: "Patient",
    render: (r) => r.patientName || (r.patientId ? `Patient ${r.patientId}` : "—"),
  },
  {
    key: "patientId",
    label: "Patient ID",
    render: (r) => r.patientCode || (r.patientId ? `P-${r.patientId}` : "—"),
  },
  { key: "visitType", label: "Visit Type" },
  { key: "doctorName", label: "Doctor" },
  { key: "queueNumber", label: "Queue" },
  { key: "consultationFee", label: "Consultation", money: true, totalKey: "consultationCharges" },
  { key: "registrationFee", label: "Registration", money: true, totalKey: "registrationCharges" },
  { key: "otherCharges", label: "Other Charges", money: true, totalKey: "otherCharges" },
  { key: "totalCharges", label: "Total Charges", money: true, totalKey: "totalCharges" },
  { key: "totalPaid", label: "Total Paid", money: true, totalKey: "totalCollected" },
  { key: "paymentMode", label: "Payment Mode" },
  { key: "appointmentStatus", label: "Status" },
  { key: "createdBy", label: "Created By" },
  { key: "createdDate", label: "Created Date", render: (r) => formatIST(r.createdDate) },
];

const SUMMARY = [
  { key: "totalConsultations", label: "Total Consultations", format: "count" },
  { key: "newPatients", label: "New Patients", format: "count" },
  { key: "followUpPatients", label: "Follow-up Patients", format: "count" },
  { key: "consultationCharges", label: "Consultation Charges", format: "money" },
  { key: "registrationCharges", label: "Registration Charges", format: "money" },
  { key: "otherCharges", label: "Other Charges", format: "money" },
  { key: "totalCharges", label: "Total Charges", format: "money" },
  { key: "totalCollected", label: "Total Amount Collected", format: "money" },
  { key: "pendingAmount", label: "Pending Amount", format: "money" },
  { key: "cashCollection", label: "Cash Collection", format: "money" },
  { key: "upiCollection", label: "UPI Collection", format: "money" },
  { key: "cardCollection", label: "Card Collection", format: "money" },
  { key: "otherModeCollection", label: "Other Modes", format: "money" },
  { key: "appointmentStatusCounts", label: "Appointment Status", format: "chips" },
];

const FILTERS = [
  { key: "doctor", label: "Doctor", optionsKey: "doctors" },
  { key: "visitType", label: "Visit Type", optionsKey: "visitTypes" },
  { key: "paymentMode", label: "Payment Mode", optionsKey: "paymentModes" },
  { key: "paymentStatus", label: "Payment Status", optionsKey: "paymentStatuses" },
  { key: "appointmentStatus", label: "Appointment Status", optionsKey: "appointmentStatuses" },
  { key: "createdBy", label: "Created By" },
];

const field = (label, value) => (
  <Box>
    <Typography variant="caption" sx={{ fontWeight: 800, color: "#64748b", display: "block" }}>
      {label}
    </Typography>
    <Typography sx={{ fontWeight: 700, color: "#0f172a" }}>{value || "—"}</Typography>
  </Box>
);

export default function ConsultationReport() {
  const [detail, setDetail] = useState(null);
  const [open, setOpen] = useState(false);
  const [loadingDetail, setLoadingDetail] = useState(false);

  const openDetail = async (row) => {
    setOpen(true);
    setLoadingDetail(true);
    setDetail(null);
    try {
      setDetail(await fetchConsultationDetail(row.appointmentId));
    } catch {
      setDetail(null);
    } finally {
      setLoadingDetail(false);
    }
  };

  return (
    <>
      <ReportPage
        title="Consultation / OPD Report"
        subtitle="Billable consultations joined with appointment payments — who was seen, what was charged, collected, and by whom."
        color="#1d4ed8"
        endpoint={REPORT_ENDPOINTS.consultations}
        columns={COLUMNS}
        summary={SUMMARY}
        filters={FILTERS}
        landscape
        onRowClick={openDetail}
      />

      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle sx={{ fontWeight: 950, color: "#0f172a" }}>
          Consultation Details {detail?.visitNumber ? `— ${detail.visitNumber}` : ""}
        </DialogTitle>
        <DialogContent dividers>
          {loadingDetail ? (
            <Typography sx={{ color: "#64748b", py: 4, textAlign: "center", fontWeight: 700 }}>
              Loading…
            </Typography>
          ) : detail ? (
            <Stack spacing={2.5}>
              <Paper elevation={0} sx={{ p: 2, borderRadius: 2, border: "1px solid #dbe4ee" }}>
                <Typography sx={{ fontWeight: 950, color: "#1d4ed8", mb: 1 }}>Patient Details</Typography>
                <Stack direction="row" flexWrap="wrap" useFlexGap spacing={3}>
                  {field("Patient Name", detail.patientName)}
                  {field("Patient ID", detail.patientCode || (detail.patientId ? `P-${detail.patientId}` : ""))}
                  {field("Contact", detail.contact)}
                </Stack>
              </Paper>

              <Paper elevation={0} sx={{ p: 2, borderRadius: 2, border: "1px solid #dbe4ee" }}>
                <Typography sx={{ fontWeight: 950, color: "#1d4ed8", mb: 1 }}>Appointment</Typography>
                <Stack direction="row" flexWrap="wrap" useFlexGap spacing={3}>
                  {field("Visit Number", detail.visitNumber)}
                  {field("Visit Type", detail.visitType)}
                  {field("Doctor", detail.doctorName)}
                  {field("Date", formatIST(detail.consultationDate))}
                  {field("Queue Number", detail.queueNumber)}
                  {field("Status", detail.appointmentStatus)}
                  {field("Consultation Fee", inr(detail.consultationFee))}
                  {field("Registration Fee", inr(detail.registrationFee))}
                </Stack>
              </Paper>

              <Paper elevation={0} sx={{ overflow: "hidden", borderRadius: 2, border: "1px solid #dbe4ee" }}>
                <Box sx={{ px: 2, py: 1.25, borderBottom: "1px solid #eef2f7" }}>
                  <Typography sx={{ fontWeight: 950, color: "#1d4ed8" }}>Payments</Typography>
                </Box>
                <TableContainer>
                  <Table size="small">
                    <TableHead>
                      <TableRow sx={{ bgcolor: "#f8fafc" }}>
                        {["Payment Date", "Charge", "Amount", "Mode", "Status", "Created By", "Created Date"].map((h) => (
                          <TableCell key={h} sx={{ fontWeight: 900, color: "#334155" }}>
                            {h}
                          </TableCell>
                        ))}
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {detail.payments.length === 0 && (
                        <TableRow>
                          <TableCell colSpan={7} sx={{ textAlign: "center", color: "#64748b", py: 3 }}>
                            No payment records for this appointment.
                          </TableCell>
                        </TableRow>
                      )}
                      {detail.payments.map((p, i) => (
                        <TableRow key={i}>
                          <TableCell>{formatIST(p.paymentDate)}</TableCell>
                          <TableCell>{p.chargeName}</TableCell>
                          <TableCell>{inr(p.amount)}</TableCell>
                          <TableCell>{p.paymentMode || "—"}</TableCell>
                          <TableCell>{p.paymentStatus || "—"}</TableCell>
                          <TableCell>{p.createdBy || "—"}</TableCell>
                          <TableCell>{formatIST(p.createdDate)}</TableCell>
                        </TableRow>
                      ))}
                      <TableRow>
                        <TableCell colSpan={2} sx={{ fontWeight: 950, color: "#0f172a" }}>
                          Totals
                        </TableCell>
                        <TableCell sx={{ fontWeight: 950 }}>{inr(detail.totalCharges)}</TableCell>
                        <TableCell colSpan={2} sx={{ fontWeight: 950 }}>
                          Paid: {inr(detail.totalPaid)} • Pending: {inr(detail.pendingAmount)}
                        </TableCell>
                        <TableCell colSpan={2} sx={{ fontWeight: 950 }} />
                      </TableRow>
                    </TableBody>
                  </Table>
                </TableContainer>
              </Paper>

              <Paper elevation={0} sx={{ p: 2, borderRadius: 2, border: "1px solid #dbe4ee" }}>
                <Typography sx={{ fontWeight: 950, color: "#1d4ed8", mb: 1 }}>Audit</Typography>
                <Stack direction="row" flexWrap="wrap" useFlexGap spacing={3}>
                  {field("Created By", detail.createdBy)}
                  {field("Created Date", formatIST(detail.createdDate))}
                  {field("Updated By", detail.updatedBy)}
                  {field("Updated Date", formatIST(detail.updatedDate))}
                </Stack>
              </Paper>
            </Stack>
          ) : (
            <Typography sx={{ color: "#b91c1c", fontWeight: 700, textAlign: "center", py: 3 }}>
              Unable to load consultation details.
            </Typography>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(false)} sx={{ fontWeight: 800 }}>
            Close
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}