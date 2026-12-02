import { formatIST } from "../../utils/istDateTime";
import ReportPage from "../../components/reports/ReportPage";
import { REPORT_ENDPOINTS } from "../../api/reportApi";

const COLUMNS = [
  { key: "saleDate", label: "Sale Date", render: (r) => formatIST(r.saleDate) },
  { key: "invoiceNumber", label: "Invoice Number" },
  {
    key: "patientName",
    label: "Patient",
    render: (r) => r.patientName || (r.patientId ? `Patient ${r.patientId}` : "—"),
  },
  { key: "patientId", label: "Patient ID", render: (r) => (r.patientId ? `P-${r.patientId}` : "—") },
  { key: "medicineName", label: "Medicine" },
  { key: "batchNo", label: "Batch No." },
  { key: "quantity", label: "Qty" },
  { key: "unitPrice", label: "Unit Price", money: true },
  { key: "discount", label: "Discount", money: true },
  { key: "gstAmount", label: "Tax (GST)", money: true },
  { key: "totalAmount", label: "Total Amount", money: true, totalKey: "netSales" },
  { key: "paymentMode", label: "Payment Mode" },
  { key: "paymentStatus", label: "Payment Status" },
  { key: "issueCategory", label: "Issue Category" },
  { key: "creditPersonName", label: "Credit Recipient" },
  { key: "soldBy", label: "Sold By" },
  { key: "createdDate", label: "Created Date", render: (r) => formatIST(r.createdDate) },
];

const SUMMARY = [
  { key: "totalSales", label: "Total Invoices", format: "count" },
  { key: "totalItemsSold", label: "Items Sold", format: "count" },
  { key: "grossSales", label: "Gross (excl. GST)", format: "money" },
  { key: "gstAmount", label: "GST Amount", format: "money" },
  { key: "totalDiscount", label: "Total Discount", format: "money" },
  { key: "netSales", label: "Net Sales", format: "money" },
  { key: "paid", label: "Paid", format: "money" },
  { key: "pending", label: "Pending", format: "money" },
  { key: "creditBills", label: "Credit Bills", format: "count" },
  { key: "creditValue", label: "Credit Ref. Value", format: "money" },
  { key: "cash", label: "Cash", format: "money" },
  { key: "upi", label: "UPI", format: "money" },
  { key: "card", label: "Card", format: "money" },
  { key: "otherModes", label: "Other Modes", format: "money" },
];

const FILTERS = [
  { key: "medicineName", label: "Medicine", optionsKey: "medicines" },
  { key: "patientName", label: "Patient", optionsKey: "patients" },
  { key: "paymentMode", label: "Payment Mode", optionsKey: "paymentModes" },
  { key: "paymentStatus", label: "Payment Status", optionsKey: "paymentStatuses" },
  { key: "createdBy", label: "Created By" },
];

export default function PharmacySalesReport() {
  return (
    <ReportPage
      title="Pharmacy Sales Report"
      subtitle="Item-level pharmacy sales from pharmacy_sale joined to pharmacy_sale_item — medicines, batches, quantities, tax, discounts and collections."
      color="#0e7490"
      endpoint={REPORT_ENDPOINTS.pharmacySales}
      columns={COLUMNS}
      summary={SUMMARY}
      filters={FILTERS}
      landscape
    />
  );
}