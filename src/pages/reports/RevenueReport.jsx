import { formatIST } from "../../utils/istDateTime";
import ReportPage from "../../components/reports/ReportPage";
import { REPORT_ENDPOINTS } from "../../api/reportApi";

const COLUMNS = [
  { key: "transactionDate", label: "Date", render: (r) => formatIST(r.transactionDate) },
  { key: "transactionNumber", label: "Transaction / Invoice No." },
  {
    key: "patientName",
    label: "Patient",
    render: (r) => r.patientName || (r.patientId ? `Patient ${r.patientId}` : "—"),
  },
  { key: "patientId", label: "Patient ID", render: (r) => (r.patientId ? `P-${r.patientId}` : "—") },
  { key: "source", label: "Department / Source" },
  { key: "chargeType", label: "Charge Type" },
  { key: "description", label: "Description" },
  { key: "amount", label: "Amount", money: true, totalKey: "grossRevenue" },
  { key: "discount", label: "Discount", money: true, totalKey: "discount" },
  { key: "netAmount", label: "Net Amount", money: true, totalKey: "netRevenue" },
  { key: "paymentMode", label: "Payment Mode" },
  { key: "paymentStatus", label: "Payment Status" },
  { key: "collectedBy", label: "Collected By" },
  { key: "createdDate", label: "Created Date", render: (r) => formatIST(r.createdDate) },
];

const SUMMARY = [
  { key: "grossRevenue", label: "Gross Revenue", format: "money" },
  { key: "discount", label: "Discount", format: "money" },
  { key: "netRevenue", label: "Net Revenue", format: "money" },
  { key: "paid", label: "Paid", format: "money" },
  { key: "pending", label: "Pending", format: "money" },
  { key: "refunded", label: "Refunded", format: "money" },
  { key: "cash", label: "Cash", format: "money" },
  { key: "upi", label: "UPI", format: "money" },
  { key: "card", label: "Card", format: "money" },
  { key: "otherModes", label: "Other Modes", format: "money" },
  { key: "transactions", label: "Transactions", format: "count" },
];

const FILTERS = [
  { key: "source", label: "Department / Source", optionsKey: "sources" },
  { key: "paymentMode", label: "Payment Mode", optionsKey: "paymentModes" },
  { key: "paymentStatus", label: "Payment Status", optionsKey: "paymentStatuses" },
  { key: "createdBy", label: "Created By" },
];

export default function RevenueReport() {
  return (
    <ReportPage
      title="Revenue Report"
      subtitle="Consolidated revenue across OPD, Billing/IPD, Pharmacy and Procedure — gross, discounts, net, collections and payment-mode splits."
      color="#047857"
      endpoint={REPORT_ENDPOINTS.revenue}
      columns={COLUMNS}
      summary={SUMMARY}
      filters={FILTERS}
      landscape
    />
  );
}