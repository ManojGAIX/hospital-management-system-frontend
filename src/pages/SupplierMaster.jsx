import React, { useEffect, useState } from "react";
import api from "../services/api";
import { sortNewestFirst } from "../utils/sortNewestFirst";

import {
  Box,
  Paper,
  Grid,
  Typography,
  TextField,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
} from "@mui/material";

import AddCircleIcon from "@mui/icons-material/AddCircle";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import TablePagination from "@mui/material/TablePagination";

const API = "/api/suppliers";

export default function SupplierMaster() {
  const [suppliers, setSuppliers] = useState([]);

  const [editingId, setEditingId] = useState(null);

  const [formData, setFormData] = useState({
    supplierCode: "",
    supplierName: "",
    contactPerson: "",
    mobile: "",
    email: "",
    gstNumber: "",
    drugLicenseNo: "",
    address: "",
    city: "",
    state: "",
    pincode: "",
  });

  useEffect(() => {
    loadSuppliers();
  }, []);

  const loadSuppliers = async () => {
    const res = await api.get(API);
    setSuppliers(sortNewestFirst(res.data));
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async () => {
    if (editingId) {
      await api.put(`${API}/${editingId}`, formData);
    } else {
      await api.post(API, formData);
    }

    resetForm();

    loadSuppliers();
  };

  const resetForm = () => {
    setEditingId(null);

    setFormData({
      supplierCode: "",
      supplierName: "",
      contactPerson: "",
      mobile: "",
      email: "",
      gstNumber: "",
      drugLicenseNo: "",
      address: "",
      city: "",
      state: "",
      pincode: "",
    });
  };

  const editSupplier = (row) => {
    setEditingId(row.id);

    setFormData(row);
  };

  const deleteSupplier = async (id) => {
    await api.delete(`${API}/${id}`);

    loadSuppliers();
  };

  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [search, setSearch] = useState("");

  const filteredSuppliers = suppliers.filter((row) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return [row.supplierCode, row.supplierName, row.mobile, row.gstNumber, row.city]
      .filter(Boolean)
      .some((val) => String(val).toLowerCase().includes(q));
  });

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  return (
    <Box sx={{ p: { xs: 1.5, sm: 2.5 } }}>
      <Paper
        elevation={0}
        sx={{
          p: { xs: 2, sm: 3 },
          borderRadius: "16px",
          border: "1px solid",
          borderColor: "divider",
          bgcolor: "background.paper",
          "& .MuiOutlinedInput-root": { borderRadius: "12px" },
        }}
      >
        <Typography variant="h6" fontWeight={700} color="primary.main" mb={2.5}>
          {editingId ? "Edit Supplier" : "Add New Supplier"}
        </Typography>

        <Grid container spacing={2}>
          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <TextField
              fullWidth
              size="small"
              label="Supplier Code"
              name="supplierCode"
              value={formData.supplierCode}
              onChange={handleChange}
            />
          </Grid>

          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <TextField
              fullWidth
              size="small"
              label="Supplier Name"
              name="supplierName"
              value={formData.supplierName}
              onChange={handleChange}
            />
          </Grid>

          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <TextField
              fullWidth
              size="small"
              label="Contact Person"
              name="contactPerson"
              value={formData.contactPerson}
              onChange={handleChange}
            />
          </Grid>

          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <TextField
              fullWidth
              size="small"
              label="Mobile"
              name="mobile"
              value={formData.mobile}
              onChange={handleChange}
            />
          </Grid>

          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <TextField
              fullWidth
              size="small"
              label="GST Number"
              name="gstNumber"
              value={formData.gstNumber}
              onChange={handleChange}
            />
          </Grid>

          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <TextField
              fullWidth
              size="small"
              label="Drug License No"
              name="drugLicenseNo"
              value={formData.drugLicenseNo}
              onChange={handleChange}
            />
          </Grid>

          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <TextField
              fullWidth
              size="small"
              label="Email"
              name="email"
              value={formData.email}
              onChange={handleChange}
            />
          </Grid>

          <Grid size={{ xs: 12 }}>
            <TextField
              fullWidth
              size="small"
              label="Address"
              name="address"
              value={formData.address}
              onChange={handleChange}
            />
          </Grid>

          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <TextField
              fullWidth
              size="small"
              label="City"
              name="city"
              value={formData.city}
              onChange={handleChange}
            />
          </Grid>

          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <TextField
              fullWidth
              size="small"
              label="State"
              name="state"
              value={formData.state}
              onChange={handleChange}
            />
          </Grid>

          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <TextField
              fullWidth
              size="small"
              label="Pincode"
              name="pincode"
              value={formData.pincode}
              onChange={handleChange}
            />
          </Grid>
        </Grid>

        <Box sx={{ mt: 3, display: "flex", gap: 1.5, flexWrap: "wrap" }}>
          <Button
            variant="contained"
            startIcon={editingId ? <EditIcon /> : <AddCircleIcon />}
            onClick={handleSubmit}
            sx={{
              height: 44,
              px: 3,
              borderRadius: "12px",
              textTransform: "none",
              fontWeight: 700,
              background: "linear-gradient(135deg,#1E40AF,#06B6D4)",
            }}
          >
            {editingId ? "Update Supplier" : "Add Supplier"}
          </Button>
          {editingId && (
            <Button
              variant="outlined"
              onClick={resetForm}
              sx={{
                height: 44,
                px: 2.5,
                borderRadius: "12px",
                textTransform: "none",
                fontWeight: 700,
              }}
            >
              Cancel
            </Button>
          )}
        </Box>
      </Paper>

      <Paper
        elevation={0}
        sx={{
          mt: 3,
          p: { xs: 2, sm: 2.5 },
          borderRadius: "16px",
          border: "1px solid",
          borderColor: "divider",
          bgcolor: "background.paper",
        }}
      >
        <Box
          sx={{
            mb: 2,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 2,
          }}
        >
          <Typography variant="h6" fontWeight={700}>
            Registered Suppliers ({filteredSuppliers.length})
          </Typography>
          <TextField
            size="small"
            placeholder="Search by code, name, mobile, GST..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(0);
            }}
            sx={{
              width: { xs: "100%", sm: 300 },
              "& .MuiOutlinedInput-root": { borderRadius: "12px" },
            }}
          />
        </Box>

        <TableContainer
          sx={{
            borderRadius: "14px",
            overflow: "hidden",
            border: "1px solid",
            borderColor: "divider",
          }}
        >
          <Table>
            <TableHead>
              <TableRow
                sx={{
                  background: "linear-gradient(90deg,#1E40AF,#2563EB)",
                }}
              >
                {["SI No", "Code", "Supplier", "Mobile", "GST", "Actions"].map(
                  (h) => (
                    <TableCell
                      key={h}
                      sx={{
                        color: "#fff",
                        fontWeight: 700,
                        whiteSpace: "nowrap",
                        borderBottom: "none",
                      }}
                    >
                      {h}
                    </TableCell>
                  ),
                )}
              </TableRow>
            </TableHead>

            <TableBody>
              {filteredSuppliers
                .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                .map((row, index) => (
                  <TableRow key={row.id} hover>
                    <TableCell>{page * rowsPerPage + index + 1}</TableCell>

                    <TableCell>{row.supplierCode}</TableCell>

                    <TableCell>{row.supplierName}</TableCell>

                    <TableCell>{row.mobile}</TableCell>

                    <TableCell>{row.gstNumber}</TableCell>

                    <TableCell>
                      <IconButton onClick={() => editSupplier(row)}>
                        <EditIcon />
                      </IconButton>

                      <IconButton
                        color="error"
                        onClick={() => deleteSupplier(row.id)}
                      >
                        <DeleteIcon />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))}
            </TableBody>
          </Table>

          <TablePagination
            component="div"
            count={filteredSuppliers.length}
            page={page}
            onPageChange={handleChangePage}
            rowsPerPage={rowsPerPage}
            onRowsPerPageChange={handleChangeRowsPerPage}
            rowsPerPageOptions={[5, 10, 25, 50]}
          />
        </TableContainer>
      </Paper>
    </Box>
  );
}
