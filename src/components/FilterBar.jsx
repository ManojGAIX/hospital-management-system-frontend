import React from "react";
import {
  Box,
  Button,
  IconButton,
  InputAdornment,
  MenuItem,
  Paper,
  Select,
  Stack,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import RefreshIcon from "@mui/icons-material/Refresh";

export default function FilterBar({
  fromDate,
  onFromDateChange,
  toDate,
  onToDateChange,
  selects = [],
  searchValue,
  onSearchChange,
  searchPlaceholder = "Search...",
  onReset,
  onSearch,
  children,
}) {
  return (
    <Paper
      variant="outlined"
      sx={{
        p: 1.5,
        mb: 2,
        borderRadius: "14px",
        borderColor: "#e2e8f0",
      }}
    >
      <Stack
        direction={{ xs: "column", lg: "row" }}
        spacing={1.25}
        alignItems={{ xs: "stretch", lg: "center" }}
        flexWrap="wrap"
        useFlexGap
      >
        {onFromDateChange && (
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1,
              px: 1.5,
              height: 44,
              borderRadius: "10px",
              border: "1px solid #cbd5e1",
              flex: { xs: "1 1 100%", sm: "1 1 200px", lg: "0 1 215px" },
            }}
          >
            <Typography
              variant="caption"
              sx={{
                fontWeight: 700,
                color: "#64748b",
                letterSpacing: "0.04em",
                flexShrink: 0,
              }}
            >
              FROM
            </Typography>
            <input
              type="date"
              value={fromDate || ""}
              onChange={(e) => onFromDateChange(e.target.value)}
              style={{
                border: "none",
                outline: "none",
                background: "transparent",
                color: "inherit",
                fontFamily: "inherit",
                fontSize: "13.5px",
                fontWeight: 600,
                width: "100%",
              }}
            />
          </Box>
        )}

        {onToDateChange && (
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1,
              px: 1.5,
              height: 44,
              borderRadius: "10px",
              border: "1px solid #cbd5e1",
              flex: { xs: "1 1 100%", sm: "1 1 200px", lg: "0 1 215px" },
            }}
          >
            <Typography
              variant="caption"
              sx={{
                fontWeight: 700,
                color: "#64748b",
                letterSpacing: "0.04em",
                flexShrink: 0,
              }}
            >
              TO
            </Typography>
            <input
              type="date"
              value={toDate || ""}
              onChange={(e) => onToDateChange(e.target.value)}
              style={{
                border: "none",
                outline: "none",
                background: "transparent",
                color: "inherit",
                fontFamily: "inherit",
                fontSize: "13.5px",
                fontWeight: 600,
                width: "100%",
              }}
            />
          </Box>
        )}

        {selects.map((sel) => (
          <Box
            key={sel.label}
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1,
              pl: 1.5,
              pr: 0.75,
              height: 44,
              borderRadius: "10px",
              border: "1px solid #cbd5e1",
              flex: {
                xs: "1 1 100%",
                sm: "1 1 200px",
                lg: `0 1 ${sel.minWidth || 220}px`,
              },
            }}
          >
            <Typography
              variant="caption"
              sx={{
                fontWeight: 700,
                color: "#64748b",
                letterSpacing: "0.04em",
                whiteSpace: "nowrap",
                flexShrink: 0,
              }}
            >
              {sel.label}
            </Typography>
            <Select
              size="small"
              value={sel.value}
              onChange={(e) => sel.onChange(e.target.value)}
              variant="standard"
              disableUnderline
              sx={{
                flex: 1,
                minWidth: 0,
                fontSize: 13.5,
                fontWeight: 600,
              }}
            >
              {sel.options.map((opt) => (
                <MenuItem key={String(opt.value)} value={opt.value}>
                  {opt.label}
                </MenuItem>
              ))}
            </Select>
          </Box>
        ))}

        {onSearchChange && (
          <TextField
            size="small"
            placeholder={searchPlaceholder}
            value={searchValue || ""}
            onChange={(e) => onSearchChange(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon fontSize="small" sx={{ color: "#64748b" }} />
                </InputAdornment>
              ),
            }}
            sx={{
              flex: 1,
              minWidth: { xs: "100%", lg: 220 },
              "& .MuiOutlinedInput-root": {
                height: 44,
                borderRadius: "10px",
              },
            }}
          />
        )}

        {(onReset || onSearch || children) && (
          <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
            {onReset && (
              <Tooltip title="Reset filters & refresh">
                <IconButton
                  onClick={onReset}
                  sx={{
                    width: 44,
                    height: 44,
                    borderRadius: "10px",
                    border: "1px solid #cbd5e1",
                  }}
                >
                  <RefreshIcon fontSize="small" />
                </IconButton>
              </Tooltip>
            )}
            {onSearch && (
              <Button
                variant="contained"
                startIcon={<SearchIcon />}
                onClick={onSearch}
                sx={{
                  height: 44,
                  px: 2.5,
                  borderRadius: "10px",
                  textTransform: "none",
                  fontWeight: 700,
                  bgcolor: "#1d4ed8",
                  "&:hover": { bgcolor: "#1e40af" },
                  whiteSpace: "nowrap",
                }}
              >
                Search
              </Button>
            )}
            {children}
          </Stack>
        )}
      </Stack>
    </Paper>
  );
}
