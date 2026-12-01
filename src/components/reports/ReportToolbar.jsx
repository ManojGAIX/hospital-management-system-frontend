import React, { useState } from "react";
import { Box, Paper, Tabs, Tab, TextField, Stack, Button, Typography } from "@mui/material";
import { DateRange } from "@mui/icons-material";
import { MODES } from "../../utils/reportUtils";

export default function ReportToolbar({
  title,
  mode,
  onModeChange,
  from,
  to,
  onFromChange,
  onToChange,
  onExportCsv,
  onExportPdf,
}) {
  const [csvBusy, setCsvBusy] = useState(false);
  const [pdfBusy, setPdfBusy] = useState(false);

  const tabIndex = MODES.findIndex((m) => m.value === mode);
  const safeIndex = tabIndex >= 0 ? tabIndex : 0;

  const handleCsv = async () => {
    if (!onExportCsv) return;
    setCsvBusy(true);
    try {
      await onExportCsv();
    } finally {
      setCsvBusy(false);
    }
  };

  const handlePdf = async () => {
    if (!onExportPdf) return;
    setPdfBusy(true);
    try {
      await onExportPdf();
    } finally {
      setPdfBusy(false);
    }
  };

  return (
    <Paper
      elevation={0}
      sx={{
        borderRadius: "16px",
        border: "1px solid #dbe4ee",
        backgroundColor: "#ffffff",
        boxShadow: "0 8px 24px rgba(15,23,42,0.05)",
        mb: 2.5,
        overflow: "hidden",
      }}
    >
      <Box sx={{ borderBottom: "1px solid #eef2f7", px: 2.5, pt: 2 }}>
        <Stack
          direction={{ xs: "column", md: "row" }}
          justifyContent="space-between"
          alignItems={{ xs: "stretch", md: "center" }}
          spacing={1.5}
        >
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 700, color: "#0f172a" }}>
              {title}
            </Typography>
            <Typography variant="body2" sx={{ fontWeight: 500, color: "#64748b" }}>
              Current • Date-wise • Month-wise • Day-wise
            </Typography>
          </Box>
          <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
            {onExportCsv && (
              <Button
                size="small"
                variant="outlined"
                onClick={handleCsv}
                disabled={csvBusy}
                sx={{ borderRadius: "10px", textTransform: "none", fontWeight: 700 }}
              >
                {csvBusy ? "Exporting…" : "Export CSV"}
              </Button>
            )}
            {onExportPdf && (
              <Button
                size="small"
                variant="contained"
                onClick={handlePdf}
                disabled={pdfBusy}
                sx={{ borderRadius: "10px", textTransform: "none", fontWeight: 700 }}
              >
                {pdfBusy ? "Generating…" : "Export PDF"}
              </Button>
            )}
          </Stack>
        </Stack>
        <Tabs
          value={safeIndex}
          onChange={(e, v) => onModeChange(MODES[v].value)}
          variant="scrollable"
          scrollButtons="auto"
          sx={{
            mt: 1,
            minHeight: 40,
            "& .MuiTab-root": { textTransform: "none", fontWeight: 700, minHeight: 40 },
          }}
        >
          {MODES.map((m) => (
            <Tab key={m.value} label={m.label} />
          ))}
        </Tabs>
      </Box>

      {mode === "range" && (
        <Box sx={{ px: 2.5, py: 1.5, display: "flex", gap: 1.5, alignItems: "center", flexWrap: "wrap" }}>
          <DateRange fontSize="small" sx={{ color: "#64748b" }} />
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1,
              px: 1.5,
              height: 40,
              borderRadius: "10px",
              border: "1px solid #cbd5e1",
            }}
          >
            <Typography variant="caption" sx={{ fontWeight: 700, color: "#64748b" }}>
              FROM
            </Typography>
            <input
              type="date"
              value={from || ""}
              onChange={(e) => onFromChange?.(e.target.value)}
              style={{
                border: "none",
                outline: "none",
                background: "transparent",
                color: "inherit",
                fontFamily: "inherit",
                fontSize: "13px",
                fontWeight: 600,
              }}
            />
          </Box>
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1,
              px: 1.5,
              height: 40,
              borderRadius: "10px",
              border: "1px solid #cbd5e1",
            }}
          >
            <Typography variant="caption" sx={{ fontWeight: 700, color: "#64748b" }}>
              TO
            </Typography>
            <input
              type="date"
              value={to || ""}
              onChange={(e) => onToChange?.(e.target.value)}
              style={{
                border: "none",
                outline: "none",
                background: "transparent",
                color: "inherit",
                fontFamily: "inherit",
                fontSize: "13px",
                fontWeight: 600,
              }}
            />
          </Box>
        </Box>
      )}
    </Paper>
  );
}