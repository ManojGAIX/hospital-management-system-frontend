import { useState } from "react";
import { Box, Paper, Tab, Tabs, Typography } from "@mui/material";
import ReportPage from "../../components/reports/ReportPage";
import { formatIST } from "../../utils/istDateTime";
import { REPORT_ENDPOINTS } from "../../api/reportApi";

const OVERRIDES = {
  attendance: {
    title: "HR Attendance Report",
    subtitle: "Daily check-in / check-out records with department, designation, status and audit.",
    color: "#475569",
    endpoint: REPORT_ENDPOINTS.hrAttendance,
    columns: [
      { key: "attendanceDate", label: "Date", render: (r) => (r.attendanceDate ? String(r.attendanceDate).slice(0, 10) : "—") },
      { key: "employeeId", label: "Employee ID" },
      { key: "employeeName", label: "Employee Name" },
      { key: "department", label: "Department" },
      { key: "designation", label: "Designation" },
      { key: "inTime", label: "Check In", render: (r) => (r.inTime ? String(r.inTime.slice(0, 5)) : "—") },
      { key: "outTime", label: "Check Out", render: (r) => (r.outTime ? String(r.outTime.slice(0, 5)) : "—") },
      { key: "totalHours", label: "Total Hours" },
      { key: "overtime", label: "Overtime" },
      { key: "status", label: "Status" },
      { key: "createdBy", label: "Created By" },
      { key: "createdDate", label: "Created Date", render: (r) => formatIST(r.createdDate) },
    ],
    summary: [
      { key: "totalRecords", label: "Total Records", format: "count" },
      { key: "present", label: "Present", format: "count" },
      { key: "absent", label: "Absent", format: "count" },
      { key: "leave", label: "On Leave", format: "count" },
      { key: "holiday", label: "Holiday", format: "count" },
      { key: "totalHoursWorked", label: "Hours Worked", format: "count" },
    ],
    filters: [
      { key: "department", label: "Department", optionsKey: "departments" },
      { key: "status", label: "Status", optionsKey: "statuses" },
    ],
  },
  leave: {
    title: "HR Leave Report",
    subtitle: "Leave requests with type, duration, approval chain and overall status.",
    color: "#b45309",
    endpoint: REPORT_ENDPOINTS.hrLeave,
    columns: [
      { key: "requestNo", label: "Request No." },
      { key: "employeeName", label: "Employee Name" },
      { key: "leaveType", label: "Leave Type" },
      { key: "fromDate", label: "From", render: (r) => (r.fromDate ? String(r.fromDate).slice(0, 10) : "—") },
      { key: "toDate", label: "To", render: (r) => (r.toDate ? String(r.toDate).slice(0, 10) : "—") },
      { key: "days", label: "Days" },
      { key: "managerStatus", label: "Manager Status" },
      { key: "hrStatus", label: "HR Status" },
      { key: "overallStatus", label: "Overall Status" },
    ],
    summary: [
      { key: "totalRequests", label: "Total Requests", format: "count" },
      { key: "approved", label: "Approved", format: "count" },
      { key: "pending", label: "Pending", format: "count" },
      { key: "rejected", label: "Rejected", format: "count" },
      { key: "approvedDays", label: "Approved Days", format: "count" },
    ],
    filters: [
      { key: "leaveType", label: "Leave Type", optionsKey: "leaveTypes" },
      { key: "status", label: "Status", optionsKey: "statuses" },
    ],
  },
  payroll: {
    title: "HR Payroll Report",
    subtitle: "Salary components, deductions and net pay per employee.",
    color: "#7c3aed",
    endpoint: REPORT_ENDPOINTS.hrPayroll,
    columns: [
      { key: "employeeName", label: "Employee Name" },
      { key: "basic", label: "Basic", money: true },
      { key: "hra", label: "HRA", money: true },
      { key: "da", label: "DA", money: true },
      { key: "allowance", label: "Allowance", money: true },
      { key: "deductions", label: "Deductions", money: true },
      { key: "netSalary", label: "Net Salary", money: true, totalKey: "netPayroll" },
      { key: "status", label: "Status" },
    ],
    summary: [
      { key: "totalEmployees", label: "Total Employees", format: "count" },
      { key: "netPayroll", label: "Net Payroll", format: "money" },
      { key: "totalDeductions", label: "Deductions", format: "money" },
      { key: "paid", label: "Paid", format: "count" },
      { key: "pending", label: "Pending", format: "count" },
    ],
    filters: [{ key: "status", label: "Status", optionsKey: "statuses" }],
    dateFilter: false,
  },
};

export default function HRReport() {
  const [tab, setTab] = useState("attendance");
  const cfg = OVERRIDES[tab];

  return (
    <Box sx={{ p: 2 }}>
      <Typography variant="h6" sx={{ fontWeight: 950, color: "#0f172a", mb: 1 }}>
        HR Reports
      </Typography>
      <Typography variant="body2" sx={{ fontWeight: 700, color: "#64748b", mb: 1 }}>
        Attendance, Leave and Payroll — separate reports kept independent for clarity.
      </Typography>
      <Paper elevation={0} sx={{ borderRadius: 2, border: "1px solid #dbe4ee", mb: 2, p: 0.5 }}>
        <Tabs
          value={tab}
          onChange={(e, v) => setTab(v)}
          variant="scrollable"
          scrollButtons="auto"
          sx={{ "& .MuiTab-root": { textTransform: "none", fontWeight: 800 } }}
        >
          <Tab value="attendance" label="Attendance" />
          <Tab value="leave" label="Leave" />
          <Tab value="payroll" label="Payroll" />
        </Tabs>
      </Paper>

      <ReportPage
        key={tab}
        title={cfg.title}
        subtitle={cfg.subtitle}
        color={cfg.color}
        endpoint={cfg.endpoint}
        columns={cfg.columns}
        summary={cfg.summary}
        filters={cfg.filters}
        dateFilter={cfg.dateFilter !== false}
        landscape={tab === "attendance"}
      />
    </Box>
  );
}