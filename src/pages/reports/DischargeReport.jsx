import ReportPage from "../../components/reports/ReportPage";
import { REPORT_ENDPOINTS } from "../../api/reportApi";

const d = (v) => (v ? `${String(v).slice(0, 10)}` : "—");

const COLUMNS = [
  { key: "admissionNumber", label: "Admission No." },
  {
    key: "patientName",
    label: "Patient",
    render: (r) => r.patientName || (r.patientId ? `Patient ${r.patientId}` : "—"),
  },
  { key: "patientId", label: "Patient ID", render: (r) => (r.patientId ? `P-${r.patientId}` : "—") },
  { key: "doctorName", label: "Doctor" },
  { key: "admissionDate", label: "Admission Date", render: (r) => d(r.admissionDate) },
  { key: "dischargeDate", label: "Discharge Date", render: (r) => d(r.dischargeDate) },
  { key: "lengthOfStay", label: "Length of Stay" },
  { key: "diagnosis", label: "Diagnosis" },
  { key: "dischargeStatus", label: "Discharge Status" },
  { key: "totalBill", label: "Total Bill", money: true, totalKey: "totalBilling" },
  { key: "totalPaid", label: "Paid", money: true, totalKey: "totalCollected" },
  { key: "pendingAmount", label: "Pending", money: true, totalKey: "totalPending" },
];

const SUMMARY = [
  { key: "totalAdmissions", label: "Total Admissions", format: "count" },
  { key: "totalDischarges", label: "Total Discharges", format: "count" },
  { key: "inHospital", label: "In Hospital", format: "count" },
  { key: "averageLengthOfStay", label: "Avg. Length of Stay", format: "text" },
  { key: "totalBilling", label: "Total Billing", format: "money" },
  { key: "totalCollected", label: "Total Collected", format: "money" },
  { key: "totalPending", label: "Total Pending", format: "money" },
];

const FILTERS = [
  { key: "doctor", label: "Doctor", optionsKey: "doctors" },
  { key: "status", label: "Discharge Status", optionsKey: "statuses" },
];

export default function DischargeReport() {
  return (
    <ReportPage
      title="Discharge Summary Report"
      subtitle="Inpatient admissions, discharges, length of stay, diagnosis and associated billing."
      color="#be185d"
      endpoint={REPORT_ENDPOINTS.discharges}
      columns={COLUMNS}
      summary={SUMMARY}
      filters={FILTERS}
      landscape
    />
  );
}