import { formatIST } from "../../utils/istDateTime";
import ReportPage from "../../components/reports/ReportPage";
import { REPORT_ENDPOINTS } from "../../api/reportApi";

const COLUMNS = [
  { key: "paymentDate", label: "Payment Date", render: (r) => formatIST(r.paymentDate) },
  { key: "billNumber", label: "Invoice / Bill No." },
  {
    key: "patientName",
    label: "Patient",
    render: (r) => r.patientName || (r.patientId ? `Patient ${r.patientId}` : "—"),
  },
  { key: "patientId", label: "Patient ID", render: (r) => (r.patientId ? `P-${r.patientId}` : "—") },
  { key: "chargeName", label: "Charge Name" },
  { key: "amount", label: "Amount", money: true, totalKey: "totalBilled" },
  { key: "discount", label: "Discount", money: true, totalKey: "discount" },
  { key: "netAmount", label: "Net Amount", money: true, totalKey: "netAmount" },
  { key: "paymentMode", label: "Payment Mode" },
  { key: "paymentStatus", label: "Payment Status" },
  { key: "referenceNumber", label: "Reference No." },
  { key: "collectedBy", label: "Collected By" },
  { key: "createdDate", label: "Created Date", render: (r) => formatIST(r.createdDate) },
];

const SUMMARY = [
  { key: "totalBills", label: "Total Bills", format: "count" },
  { key: "totalBilled", label: "Total Billed", format: "money" },
  { key: "totalPaid", label: "Total Paid", format: "money" },
  { key: "totalPending", label: "Total Pending", format: "money" },
  { key: "totalRefunded", label: "Total Refunded", format: "money" },
  { key: "discount", label: "Discount", format: "money" },
  { key: "cash", label: "Cash", format: "money" },
  { key: "upi", label: "UPI", format: "money" },
  { key: "card", label: "Card", format: "money" },
  { key: "otherModes", label: "Other Modes", format: "money" },
];

const FILTERS = [
  { key: "paymentMode", label: "Payment Mode", optionsKey: "paymentModes" },
  { key: "paymentStatus", label: "Payment Status", optionsKey: "paymentStatuses" },
  { key: "createdBy", label: "Created By" },
];

export default function BillingReport() {
  return (
    <ReportPage
      title="Billing / Payments Report"
      subtitle="Transaction-level payments from invoices, appointment payments and procedure bills — who collected what, when, and how."
      color="#b45309"
      endpoint={REPORT_ENDPOINTS.billing}
      columns={COLUMNS}
      summary={SUMMARY}
      filters={FILTERS}
      landscape
    />
  );
}