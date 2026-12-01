import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import api from "../services/api";
import { sortNewestFirst } from "../utils/sortNewestFirst";

import {
  Box,
  Paper,
  Typography,
  Grid,
  TextField,
  MenuItem,
  Button,
  Table,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
  TableContainer,
  IconButton,
  Divider,
  Autocomplete,
} from "@mui/material";

import DeleteIcon from "@mui/icons-material/Delete";
import AddCircleIcon from "@mui/icons-material/AddCircle";
import SaveIcon from "@mui/icons-material/Save";
export default function ProcedureBilling() {
  const [patients, setPatients] = useState([]);
  const [visits, setVisits] = useState([]);
  const [procedures, setProcedures] = useState([]);

  const [patientId, setPatientId] = useState("");
  const [visitId, setVisitId] = useState("");

  const [patientName, setPatientName] = useState("");
  const [mobile, setMobile] = useState("");

  const [discount, setDiscount] = useState(0);

  const [items, setItems] = useState([]);

  const [paymentMode, setPaymentMode] = useState("CASH");

  useEffect(() => {
    loadPatients();
    loadProcedures();
  }, []);

  const loadPatients = async () => {
    const res = await api.get("/api/patients");
    setPatients(sortNewestFirst(res.data.data || []));
  };

  const loadProcedures = async () => {
    const res = await api.get("/api/procedures");
    setProcedures(sortNewestFirst(res.data));
  };

  const handlePatientChange = async (value) => {
    setPatientId(value);

    const patient = patients.find((p) => String(p.id) === String(value));

    if (patient) {
      setPatientName(patient.name);
      setMobile(patient.phone || "");
    }

    try {
      const response = await api.get(`/api/visits/active/${value}`);

      setVisits(response.data);

      if (response.data.length > 0) {
        setVisitId(response.data[0].id);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleVisitChange = (e) => {
    setVisitId(e.target.value);
  };

  const addProcedure = () => {
    setItems([
      ...items,
      {
        procedureId: "",
        procedureName: "",
        unitPrice: 0,
        quantity: 1,
        amount: 0,
      },
    ]);
  };

  const handleProcedureChange = (index, procedureId) => {
    const procedure = procedures.find((p) => p.id === procedureId);
    const updated = [...items];
    const qty = Math.max(1, Number(updated[index]?.quantity || 1));
    const unitPrice = Number(procedure?.charge || 0);

    updated[index] = {
      procedureId,
      procedureName: procedure?.procedureName || "",
      unitPrice,
      quantity: qty,
      amount: unitPrice * qty,
    };

    setItems(updated);
  };

  const handleQuantityChange = (index, rawQty) => {
    const updated = [...items];
    const qty = Math.max(1, parseInt(rawQty || 1, 10) || 1);
    const current = updated[index];
    const unitPrice = Number(
      current.unitPrice ??
        (current.quantity ? Number(current.amount || 0) / Number(current.quantity) : current.amount || 0),
    );

    updated[index] = {
      ...current,
      unitPrice,
      quantity: qty,
      amount: unitPrice * qty,
    };

    setItems(updated);
  };

  const removeItem = (index) => {
    const updated = [...items];

    updated.splice(index, 1);

    setItems(updated);
  };

  const subtotal = items.reduce((sum, item) => sum + Number(item.amount), 0);

  const finalAmount = subtotal - Number(discount || 0);

  const saveBill = async () => {
    // Patient Validation
    if (!patientId || !patientName?.trim()) {
      toast.warning("Please select a patient");
      return;
    }

    // Visit Validation
    if (!visitId) {
      toast.warning("Please select a visit");
      return;
    }

    // Procedure Validation
    if (items.length === 0) {
      toast.warning("Please add at least one procedure");
      return;
    }

    const payload = {
      patientId,
      visitId,
      patientName,
      mobile,
      subtotal,
      discount,
      finalAmount,
      paymentMode,
      items,
    };

    try {
      await api.post("/api/procedure-bills", payload);

      toast.success("Procedure Bill Saved");

      setPatientId("");
      setPatientName("");
      setVisitId("");
      setMobile("");
      setItems([]);
      setDiscount(0);
    } catch (err) {
      console.error(err);
      toast.error("Failed");
    }
  };

  return (
    <Box p={3}>
      <Paper
        elevation={3}
        sx={{
          p: 3,
          mb: 3,
          borderRadius: 3,
        }}
      >
        <Grid container spacing={2}>
          {/* Patient Search */}

          <Grid size={{ xs: 12, md: 4 }}>
            <Autocomplete
              size="small"
              autoHighlight
              options={patients}
              getOptionLabel={(option) =>
                `${option.patientCode || ""} - ${option.name || ""}`
              }
              value={
                patients.find((p) => String(p.id) === String(patientId)) || null
              }
              onChange={(event, newValue) => {
                if (newValue) {
                  handlePatientChange(newValue.id);
                } else {
                  setPatientId("");
                  setPatientName("");
                  setVisits([]);
                  setVisitId("");
                  setMobile("");
                }
              }}
              sx={{ "& .MuiOutlinedInput-root": { borderRadius: "10px" } }}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Search Patient"
                  placeholder="PRN / Patient Name"
                />
              )}
              isOptionEqualToValue={(option, value) => option.id === value.id}
            />
          </Grid>

          {/* Visit Search */}

          <Grid size={{ xs: 12, md: 4 }}>
            <Autocomplete
              size="small"
              autoHighlight
              options={visits}
              getOptionLabel={(option) =>
                `${option.visitNumber || ""} - ${option.doctorName || ""}`
              }
              value={
                visits.find((v) => String(v.id) === String(visitId)) || null
              }
              onChange={(event, newValue) => {
                if (newValue) {
                  handleVisitChange({
                    target: {
                      value: newValue.id,
                    },
                  });
                } else {
                  setVisitId("");
                }
              }}
              sx={{ "& .MuiOutlinedInput-root": { borderRadius: "10px" } }}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Select Visit"
                  placeholder="Visit Number"
                />
              )}
              isOptionEqualToValue={(option, value) => option.id === value.id}
            />
          </Grid>

          {/* Mobile */}

          <Grid size={{ xs: 12, md: 4 }}>
            <TextField
              size="small"
              fullWidth
              label="Mobile Number"
              value={mobile || ""}
              sx={{ "& .MuiOutlinedInput-root": { borderRadius: "10px" } }}
              InputProps={{
                readOnly: true,
              }}
            />
          </Grid>
        </Grid>
      </Paper>

      <Paper sx={{ p: { xs: 2, md: 3 }, borderRadius: "16px" }}>
        <Box
          display="flex"
          justifyContent="space-between"
          alignItems="center"
          flexWrap="wrap"
          gap={1.5}
          mb={2}
        >
          <Typography variant="h6" fontWeight={700}>
            Procedures
          </Typography>

          <Button
            variant="contained"
            startIcon={<AddCircleIcon />}
            onClick={addProcedure}
            sx={{
              minWidth: 165,
              height: 42,
              borderRadius: "10px",
              textTransform: "none",
              fontSize: "0.9rem",
              fontWeight: 700,
              background: "linear-gradient(135deg, #1E40AF, #06B6D4)",
              boxShadow: "0 6px 18px rgba(30,64,175,0.22)",
              transition: "all 0.2s ease",
              "&:hover": {
                background: "linear-gradient(135deg, #1D4ED8, #0891B2)",
                transform: "translateY(-1px)",
              },
            }}
          >
            Add Procedure
          </Button>
        </Box>

        <Paper
          elevation={0}
          variant="outlined"
          sx={{
            borderRadius: "14px",
            overflow: "hidden",
            mt: 1,
          }}
        >
          <Box
            sx={{
              px: 2,
              py: 1.25,
              background: "linear-gradient(90deg,#1E40AF,#3B82F6)",
              color: "#fff",
            }}
          >
            <Typography variant="subtitle1" fontWeight={700}>
              Selected Procedures
            </Typography>
          </Box>

          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow sx={{ backgroundColor: "#f1f5f9" }}>
                  <TableCell sx={{ fontWeight: 700, width: "55%" }}>
                    Procedure
                  </TableCell>

                  <TableCell align="center" sx={{ fontWeight: 700, width: "15%" }}>
                    Qty
                  </TableCell>

                  <TableCell align="right" sx={{ fontWeight: 700, width: "18%" }}>
                    Amount
                  </TableCell>

                  <TableCell align="center" sx={{ fontWeight: 700, width: "12%" }}>
                    Action
                  </TableCell>
                </TableRow>
              </TableHead>

              <TableBody>
                {items.map((item, index) => (
                  <TableRow
                    key={index}
                    hover
                    sx={{
                      "&:hover": {
                        backgroundColor: "#f8fafc",
                      },
                    }}
                  >
                    <TableCell>
                      <TextField
                        select
                        fullWidth
                        size="small"
                        value={item.procedureId}
                        sx={{ "& .MuiOutlinedInput-root": { borderRadius: "10px" } }}
                        onChange={(e) =>
                          handleProcedureChange(index, e.target.value)
                        }
                      >
                        {procedures.map((p) => (
                          <MenuItem key={p.id} value={p.id}>
                            {p.procedureName}
                          </MenuItem>
                        ))}
                      </TextField>
                    </TableCell>

                    <TableCell align="center">
                      <TextField
                        type="number"
                        size="small"
                        value={item.quantity ?? 1}
                        onChange={(e) =>
                          handleQuantityChange(index, e.target.value)
                        }
                        inputProps={{ min: 1, style: { textAlign: "center" } }}
                        sx={{
                          width: 84,
                          "& .MuiOutlinedInput-root": { borderRadius: "10px" },
                        }}
                      />
                    </TableCell>

                    <TableCell
                      align="right"
                      sx={{
                        fontWeight: 700,
                        color: "#16a34a",
                        fontSize: "15px",
                        fontVariantNumeric: "tabular-nums",
                        whiteSpace: "nowrap",
                      }}
                    >
                      ₹{Number(item.amount || 0).toFixed(2)}
                    </TableCell>

                    <TableCell align="center">
                      <IconButton
                        size="small"
                        color="error"
                        onClick={() => removeItem(index)}
                      >
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))}

                {items.length === 0 && (
                  <TableRow>
                    <TableCell
                      colSpan={4}
                      align="center"
                      sx={{
                        py: 4,
                        color: "#64748b",
                        fontStyle: "italic",
                      }}
                    >
                      No Procedures Added
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </Paper>

        <Paper
          elevation={0}
          variant="outlined"
          sx={{
            mt: 2.5,
            p: { xs: 2, md: 2.5 },
            borderRadius: "14px",
            background: "linear-gradient(135deg,#ffffff,#f8fafc)",
          }}
        >
          <Grid container spacing={2}>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <TextField
                size="small"
                fullWidth
                label="Subtotal"
                value={`₹ ${Number(subtotal).toFixed(2)}`}
                sx={{ "& .MuiOutlinedInput-root": { borderRadius: "10px" } }}
                InputProps={{
                  readOnly: true,
                }}
              />
            </Grid>

            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <TextField
                size="small"
                fullWidth
                label="Discount"
                type="number"
                value={discount}
                sx={{ "& .MuiOutlinedInput-root": { borderRadius: "10px" } }}
                onChange={(e) => setDiscount(e.target.value)}
              />
            </Grid>

            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <TextField
                size="small"
                select
                fullWidth
                label="Payment Mode"
                value={paymentMode}
                sx={{ "& .MuiOutlinedInput-root": { borderRadius: "10px" } }}
                onChange={(e) => setPaymentMode(e.target.value)}
              >
                <MenuItem value="CASH">Cash</MenuItem>
                <MenuItem value="UPI">UPI</MenuItem>
                <MenuItem value="CARD">Card</MenuItem>
                <MenuItem value="INSURANCE">Insurance</MenuItem>
              </TextField>
            </Grid>

            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <TextField
                size="small"
                fullWidth
                label="Final Amount"
                value={`₹ ${Number(finalAmount).toFixed(2)}`}
                InputProps={{
                  readOnly: true,
                }}
                sx={{
                  "& .MuiOutlinedInput-root": {
                    borderRadius: "10px",
                    fontWeight: "bold",
                    color: "green",
                  },
                }}
              />
            </Grid>
          </Grid>

          <Box
            sx={{
              mt: 2.5,
              p: 2,
              borderRadius: "12px",
              backgroundColor: "#f1f5f9",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: 2,
            }}
          >
            <Box>
              <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700 }}>
                TOTAL PROCEDURES
              </Typography>

              <Typography variant="h6" fontWeight={700}>
                {items.length}
              </Typography>
            </Box>

            <Box>
              <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700 }}>
                GRAND TOTAL
              </Typography>

              <Typography variant="h5" fontWeight={700} color="success.main" sx={{ fontVariantNumeric: "tabular-nums" }}>
                ₹{Number(finalAmount).toFixed(2)}
              </Typography>
            </Box>

            <Button
              variant="contained"
              size="large"
              startIcon={<SaveIcon />}
              onClick={saveBill}
              sx={{
                minWidth: 210,
                height: 46,
                borderRadius: "10px",
                textTransform: "none",
                fontSize: "0.95rem",
                fontWeight: 700,
                background: "linear-gradient(135deg, #10B981, #059669)",
                boxShadow: "0 6px 18px rgba(16,185,129,0.25)",
                transition: "all 0.2s ease",
                "&:hover": {
                  background: "linear-gradient(135deg, #059669, #047857)",
                  transform: "translateY(-1px)",
                },
              }}
            >
              Save Procedure Bill
            </Button>
          </Box>
        </Paper>
      </Paper>
    </Box>
  );
}
