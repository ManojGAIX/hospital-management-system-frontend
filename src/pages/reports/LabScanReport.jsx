import { formatIST } from "../../utils/istDateTime";
import ReportPage from "../../components/reports/ReportPage";
import { REPORT_ENDPOINTS } from "../../api/reportApi";

const COLUMNS = [
  { key: "scanDate", label: "Scan Date", render: (r) => formatIST(r.scanDate) },
  { key: "scanOrderNumber", label: "Order Number" },
  {
    key: "patientName",
    label: "Patient",
    render: (r) => r.patientName || (r.patientId ? `Patient ${r.patientId}` : "—"),
  },
  { key: "patientId", label: "Patient ID", render: (r) => (r.patientId ? `P-${r.patientId}` : "—") },
  { key: "doctorName", label: "Doctor" },
  { key: "scanType", label: "Scan Type" },
  { key: "bodyStudy", label: "Body / Study" },
  { key: "scanStatus", label: "Scan Status" },
  { key: "createdBy", label: "Created By" },
  { key: "createdDate", label: "Created Date", render: (r) => formatIST(r.createdDate) },
];

const SUMMARY = [
  { key: "totalScans", label: "Total Scans", format: "count" },
  { key: "reportsGenerated", label: "Reports Generated", format: "count" },
  { key: "reportsPending", label: "Reports Pending", format: "count" },
  { key: "statusCounts", label: "Status", format: "chips" },
];

const FILTERS = [{ key: "scanType", label: "Scan Type", optionsKey: "scanTypes" }];

export default function LabScanReport() {
  return (
    <ReportPage
      title="Lab Scan / Radiology Report"
      subtitle="Radiology / scan orders with upload status — which patient, which scan, when it was uploaded, and by whom."
      color="#7c3aed"
      endpoint={REPORT_ENDPOINTS.scans}
      columns={COLUMNS}
      summary={SUMMARY}
      filters={FILTERS}
      landscape
    />
  );
}