import { formatIST } from "../../utils/istDateTime";
import ReportPage from "../../components/reports/ReportPage";
import { REPORT_ENDPOINTS } from "../../api/reportApi";

const statusColor = {
  OK: "#047857",
  "LOW STOCK": "#b45309",
  "OUT OF STOCK": "#b91c1c",
  "NEAR EXPIRY": "#ca8a04",
  EXPIRED: "#dc2626",
};

const COLUMNS = [
  { key: "itemCode", label: "Item Code" },
  { key: "medicineName", label: "Item / Medicine" },
  { key: "category", label: "Category" },
  { key: "batchNo", label: "Batch No." },
  { key: "expiryDate", label: "Expiry Date", render: (r) => (r.expiryDate ? String(r.expiryDate).slice(0, 10) : "—") },
  { key: "openingStock", label: "Opening" },
  { key: "issued", label: "Issued / Sold" },
  { key: "currentStock", label: "Current Stock" },
  { key: "reorderLevel", label: "Reorder Level" },
  { key: "unitCost", label: "Unit Cost", money: true },
  { key: "stockValue", label: "Stock Value", money: true, totalKey: "totalStockValue" },
  { key: "supplier", label: "Supplier" },
  {
    key: "stockStatus",
    label: "Status",
    render: (r) => (
      <span style={{ color: statusColor[r.stockStatus] || "#334155", fontWeight: 900 }}>
        {r.stockStatus || "—"}
      </span>
    ),
  },
  { key: "createdBy", label: "Created By" },
  { key: "createdDate", label: "Created Date", render: (r) => formatIST(r.createdDate) },
];

const SUMMARY = [
  { key: "totalItems", label: "Total Items", format: "count" },
  { key: "totalStockValue", label: "Total Stock Value", format: "money" },
  { key: "lowStockItems", label: "Low Stock", format: "count" },
  { key: "outOfStockItems", label: "Out of Stock", format: "count" },
  { key: "nearExpiryItems", label: "Near Expiry", format: "count" },
  { key: "expiredItems", label: "Expired", format: "count" },
];

const FILTERS = [
  { key: "category", label: "Category", optionsKey: "categories" },
  { key: "stockStatus", label: "Stock Status", optionsKey: "stockStatuses" },
];

export default function InventoryReport() {
  return (
    <ReportPage
      title="Inventory / Stock Report"
      subtitle="Current stock snapshot from GRN batch purchases and medicine master — stock levels, expiry alerts, reorder levels and stock value."
      color="#65a30d"
      endpoint={REPORT_ENDPOINTS.inventory}
      columns={COLUMNS}
      summary={SUMMARY}
      filters={FILTERS}
      dateFilter={false}
      landscape
    />
  );
}