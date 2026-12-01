import { formatIST } from "../../utils/istDateTime";
import ReportPage from "../../components/reports/ReportPage";
import { REPORT_ENDPOINTS } from "../../api/reportApi";

const COLUMNS = [
  { key: "testDate", label: "Test Date", render: (r) => formatIST(r.testDate) },
  { key: "labOrderNumber", label: "Order Number" },
  {
    key: "patientName",
    label: "Patient",
    render: (r) => r.patientName || (r.patientId ? `Patient ${r.patientId}` : "—"),
  },
  { key: "patientId", label: "Patient ID", render: (r) => (r.patientId ? `P-${r.patientId}` : "—") },
  { key: "doctorName", label: "Doctor" },
  { key: "testName", label: "Test Name" },
  { key: "category", label: "Category" },
  { key: "amount", label: "Amount", money: true, totalKey: "totalCharged" },
  { key: "paymentStatus", label: "Payment Status" },
  { key: "testStatus", label: "Test Status" },
  { key: "resultStatus", label: "Result Status" },
  { key: "createdBy", label: "Created By" },
  { key: "createdDate", label: "Created Date", render: (r) => formatIST(r.createdDate) },
];

const SUMMARY = [
  { key: "totalTests", label: "Total Tests", format: "count" },
  { key: "completed", label: "Completed", format: "count" },
  { key: "pending", label: "Pending", format: "count" },
  { key: "cancelled", label: "Cancelled", format: "count" },
  { key: "totalRevenue", label: "Total Revenue (Billed)", format: "money" },
  { key: "paid", label: "Paid", format: "money" },
  { key: "unbilled", label: "Unbilled", format: "money" },
];

const FILTERS = [
  { key: "testName", label: "Test", optionsKey: "testNames" },
  { key: "status", label: "Test Status", optionsKey: "statuses" },
  { key: "paymentStatus", label: "Payment Status", optionsKey: "paymentStatuses" },
  { key: "createdBy", label: "Created By" },
];

export default function LabTestsReport() {
  return (
    <ReportPage
      title="Lab Test Report"
      subtitle="Lab orders, tests, amounts, test and result status — who ordered, when, and for which patient."
      color="#0891b2"
      endpoint={REPORT_ENDPOINTS.labTests}
      columns={COLUMNS}
      summary={SUMMARY}
      filters={FILTERS}
      landscape
    />
  );
}