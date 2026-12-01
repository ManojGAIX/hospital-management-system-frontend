import React from "react";
import { Paper, Stack, Typography, Box } from "@mui/material";

export default function StatCard({ label, value, sub, icon: Icon, color = "#1d4ed8", accent = "#dbeafe" }) {
  return (
    <Paper
      elevation={0}
      sx={{
        borderRadius: "16px",
        border: "1px solid #dbe4ee",
        p: 1.75,
        flex: "1 1 150px",
        minWidth: 140,
        backgroundColor: "#fff",
        boxShadow: "0 4px 14px rgba(15,23,42,0.05)",
      }}
    >
      <Stack direction="row" alignItems="center" spacing={1}>
        {Icon && (
          <Box
            sx={{
              width: 36,
              height: 36,
              borderRadius: 2,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              bgcolor: accent,
              color,
              flexShrink: 0,
            }}
          >
            <Icon fontSize="small" />
          </Box>
        )}
        <Box sx={{ minWidth: 0 }}>
          <Typography variant="caption" sx={{ fontWeight: 800, color: "#64748b", display: "block" }}>
            {label}
          </Typography>
          <Typography variant="h6" sx={{ fontWeight: 950, color: "#0f172a", lineHeight: 1.15 }}>
            {value ?? "—"}
          </Typography>
        </Box>
      </Stack>
      {sub && (
        <Typography variant="caption" sx={{ fontWeight: 700, color: "#94a3b8", display: "block", mt: 0.5 }}>
          {sub}
        </Typography>
      )}
    </Paper>
  );
}