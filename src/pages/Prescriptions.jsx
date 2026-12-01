import { useEffect, useRef, useState } from "react";
import { toast } from "react-toastify";
import { sortNewestFirst } from "../utils/sortNewestFirst";
import FilterBar from "../components/FilterBar";

import {
  Typography,
  Avatar,
  Card,
  CardContent,
  TextField,
  Button,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Box,
  Chip,
  TablePagination,
  IconButton,
  Tooltip,
  Autocomplete,
  Grid,
  InputAdornment,
  Stack,
} from "@mui/material";
import api from "../services/api";
// Icons
import DeleteIcon from "@mui/icons-material/Delete";
import AddCircleIcon from "@mui/icons-material/AddCircle";
import HistoryEduIcon from "@mui/icons-material/HistoryEdu";
import SearchIcon from "@mui/icons-material/Search";
import EditIcon from "@mui/icons-material/Edit";
import SaveIcon from "@mui/icons-material/Save";
import LocalPharmacyIcon from "@mui/icons-material/LocalPharmacy";
import TipsAndUpdatesIcon from "@mui/icons-material/TipsAndUpdates";
import DialogActions from "@mui/material/DialogActions";
import CloseIcon from "@mui/icons-material/Close";

import { getPatients } from "../api/patientApi";
import { getMedicines } from "../api/medicineApi";
import { getMedicineLabel } from "../utils/medicineFormatter";

import { formatDateTime } from "../utils/dateFormatter";

import PrintIcon from "@mui/icons-material/Print";

import VisibilityIcon from "@mui/icons-material/Visibility";
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";

import PrescriptionPreview from "../components/prescription/PrescriptionPreview";
import "../styles/prescriptionPrint.css";

import Tabs from "@mui/material/Tabs";
import Tab from "@mui/material/Tab";

import {
  getPrescriptions,
  createPrescription,
  updatePrescription,
  deletePrescription,
} from "../api/prescriptionApi";

const palette = {
  ink: "#0f172a",
  muted: "#64748b",
  line: "#dbe4ee",
  page: "#f3f7fb",
  panel: "#ffffff",
  blue: "#1d4ed8",
  cyan: "#0891b2",
  green: "#047857",
  amber: "#b45309",
  red: "#b91c1c",
};

const panelSx = {
  borderRadius: 2,
  border: `1px solid ${palette.line}`,
  backgroundColor: palette.panel,
  boxShadow: "0 8px 24px rgba(15, 23, 42, 0.05)",
};

const tableHeadSx = {
  background: "linear-gradient(90deg,#1E40AF,#3B82F6)",
  "& .MuiTableCell-root": {
    color: "#fff",
    fontWeight: 900,
    whiteSpace: "nowrap",
  },
};

export default function Prescriptions() {
  const [patients, setPatients] = useState([]);
  const [medicines, setMedicines] = useState([]);

  const [patientId, setPatientId] = useState("");
  const [visitId, setVisitId] = useState("");
  const [doctorName, setDoctorName] = useState("");
  const [notes, setNotes] = useState("");
  const [patientName, setPatientName] = useState("");
  const [tabValue, setTabValue] = useState(0);
  const [patientVisits, setPatientVisits] = useState([]);
  const [prescriptions, setPrescriptions] = useState([]);

  const [search, setSearch] = useState("");
  const [historyFromDate, setHistoryFromDate] = useState("");
  const [historyToDate, setHistoryToDate] = useState("");
  const [historyDoctor, setHistoryDoctor] = useState("ALL");

  const [page, setPage] = useState(0);

  const [rowsPerPage, setRowsPerPage] = useState(10);

  const [prescriptionItems, setPrescriptionItems] = useState([]);

  const [viewOpen, setViewOpen] = useState(false);

  const [selectedPrescription, setSelectedPrescription] = useState(null);

  const [editOpen, setEditOpen] = useState(false);

  const [selectedMedicine, setSelectedMedicine] = useState(null);

  // Ref to the Medicine search input so "Enter to add" can keep focus for fast entry.
  const medicineInputRef = useRef(null);

  const [editPrescription, setEditPrescription] = useState(null);

  const [editItems, setEditItems] = useState([]);

  const [editSelectedMedicine, setEditSelectedMedicine] = useState(null);

  const handleEdit = (prescription) => {
    setEditPrescription(prescription);

    setEditItems(prescription.items ? [...prescription.items] : []);

    setEditOpen(true);
  };

  const handleEditMedicineChange = (index, field, value) => {
    const updated = [...editItems];

    updated[index][field] = value;

    setEditItems(updated);
  };

  const removeEditMedicine = (index) => {
    const updated = [...editItems];

    updated.splice(index, 1);

    setEditItems(updated);
  };

  const addMedicineToEdit = () => {
    if (!editSelectedMedicine) {
      toast.warning("Please select a medicine");
      return;
    }

    const exists = editItems.some(
      (item) => item.medicineId === editSelectedMedicine.id,
    );

    if (exists) {
      toast.warning("Medicine already added");
      return;
    }

    setEditItems([
      ...editItems,
      {
        medicineId: editSelectedMedicine.id,
        medicineName: editSelectedMedicine.medicineName,
        medicineLabel: getMedicineLabel(editSelectedMedicine),
        dosage: "1-0-1",
        days: 3,
        instructions: "After Food",
        remarks: "",
        quantity: 1,
        price: editSelectedMedicine.price || 0,
      },
    ]);

    setEditSelectedMedicine(null);

    toast.success("Medicine added successfully");
  };

  const handleView = (prescription) => {
    setSelectedPrescription(prescription);
    setViewOpen(true);
  };

  // ------------------------------------------------------------------
  // Professional A4 print preview (Master prescription template)
  // ------------------------------------------------------------------
  const [rxPreview, setRxPreview] = useState(null);

  const openRxPreview = (data) => {
    setRxPreview(data);
  };

  const closeRxPreview = () => setRxPreview(null);

  // Build preview data from the current in-progress entry form.
  const previewCurrentDraft = () => {
    const p = selectedPatient || {};
    const draftItems = prescriptionItems.map((it) => ({
      ...it,
      key: it.key || `rx-${it.medicineId}-${Date.now()}-${Math.random()}`,
    }));
    if (!draftItems.length) {
      toast.warning("Add at least one medicine before previewing.");
      return;
    }
    openRxPreview({
      patient: {
        name: patientName || p.name,
        patientCode: p.patientCode,
        id: patientId,
        age: p.age,
        gender: p.gender,
        phone: p.phone,
      },
      visitNumber: selectedVisit?.visitNumber || "",
      doctorName,
      date: new Date().toISOString(),
      items: draftItems,
      notes,
    });
  };

  // Build preview data from a saved / historical prescription.
  const previewSaved = (prescription) => {
    const p = patients.find(
      (pt) => String(pt.id) === String(prescription.patientId),
    );
    const rxItems = (prescription.items || []).map((it, i) => ({
      ...it,
      key: it.key || `hx-${prescription.id}-${i}`,
    }));
    openRxPreview({
      patient: {
        name: prescription.patientName || p?.name,
        patientCode: p?.patientCode,
        id: prescription.patientId,
        age: p?.age,
        gender: p?.gender,
        phone: p?.phone,
      },
      visitNumber: prescription.visitNumber || "",
      doctorName: prescription.doctorName,
      date: prescription.prescriptionDate,
      items: rxItems,
      notes: prescription.notes,
    });
  };

  // Dosage Options
  const dosageOptions = [
    { label: "1-0-1 (Morning & Night)", value: "1-0-1" },
    { label: "1-1-1 (Morning, Noon & Night)", value: "1-1-1" },
    { label: "1-0-0 (Morning Only)", value: "1-0-0" },
    { label: "0-0-1 (Night Only)", value: "0-0-1" },
    { label: "1-1-0 (Morning & Noon)", value: "1-1-0" },
    { label: "SOS (As Needed)", value: "SOS" },
  ];

  const calculatePrescriptionQuantity = (dosage, days) => {
    const duration = Math.max(Number(days) || 0, 0);
    const doses = String(dosage || "")
      .split(/[-+\/]/)
      .map((part) => Number(part.trim()))
      .filter((dose) => Number.isFinite(dose));
    const dailyDose =
      doses.length > 0 ? doses.reduce((sum, dose) => sum + dose, 0) : 1;

    return Math.max(Math.ceil(dailyDose * duration), 1);
  };

  const [medicineForm, setMedicineForm] = useState({
    medicineId: "",
    medicineName: "",
    dosage: "1-0-1",
    days: 3,
    instructions: "After Food",
    remarks: "",
    quantity: calculatePrescriptionQuantity("1-0-1", 3),
    price: 0,
  });

  const loadData = async () => {
    try {
      const patientRes = await getPatients();
      const medicineRes = await getMedicines();
      const prescriptionRes = await getPrescriptions();

      setPatients(sortNewestFirst(patientRes.data.data || []));
      setMedicines(sortNewestFirst(medicineRes.data || medicineRes));
      setPrescriptions(
        sortNewestFirst(prescriptionRes.data || prescriptionRes, [
          "prescriptionDate",
          "createdDate",
          "createdAt",
        ]),
      );
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    // Defer so setState calls never run synchronously inside the effect body.
    const id = setTimeout(() => {
      loadData();
    }, 0);
    return () => clearTimeout(id);
  }, []);

  const addMedicine = () => {
    if (!medicineForm.medicineId) {
      toast.warning("Please select a medicine");
      return;
    }

    // Check duplicate medicine
    const exists = prescriptionItems.some(
      (item) => item.medicineId === medicineForm.medicineId,
    );

    if (exists) {
      toast.warning("Medicine already added to prescription");
      return;
    }

    const quantity = calculatePrescriptionQuantity(
      medicineForm.dosage,
      medicineForm.days,
    );

    setPrescriptionItems([
      ...prescriptionItems,
      {
        ...medicineForm,
        quantity,
        medicineLabel: getMedicineLabel({
          dosageType: selectedMedicine?.dosageType,
          medicineName: medicineForm.medicineName,
        }),
      },
    ]);

    // Reset form
    setSelectedMedicine(null);

    setMedicineForm({
      medicineId: "",
      medicineName: "",
      dosage: "1-0-1",
      days: 3,
      instructions: "After Food",
      remarks: "",
      quantity: calculatePrescriptionQuantity("1-0-1", 3),
      price: 0,
    });

    toast.success("Medicine added successfully");

    // Keep focus on the medicine search box for fast multi-add entry.
    setTimeout(() => {
      if (medicineInputRef.current) medicineInputRef.current.focus();
    }, 0);
  };

  const handleSave = async () => {
    try {
      if (!patientId) {
        toast.warning("Select Patient");
        return;
      }

      if (!visitId) {
        toast.warning("Select Visit");
        return;
      }

      if (prescriptionItems.length === 0) {
        toast.warning("Add at least one medicine");
        return;
      }

      const payload = {
        patientId,
        patientName,
        visitId,
        doctorName,
        notes,
        items: prescriptionItems,
      };

      await createPrescription(payload);

      toast.success("Prescription saved successfully");

      setPrescriptionItems([]);
      setNotes("");
      setPatientId("");
      setPatientName("");
      setPatientVisits([]);
      setVisitId("");
      setDoctorName("");
      setSelectedMedicine(null);

      loadData();
    } catch (err) {
      console.error(err);
      toast.error("Failed to save prescription");
    }
  };

  const filteredPrescriptions = prescriptions
    .filter((p) => {
      const q = search.trim().toLowerCase();
      const matchesSearch =
        !q ||
        (p.patientName || "").toLowerCase().includes(q) ||
        (p.doctorName || "").toLowerCase().includes(q) ||
        `rx-${p.id}`.includes(q);

      const rxTime = p.prescriptionDate
        ? new Date(p.prescriptionDate).getTime()
        : null;
      const matchesFrom =
        !historyFromDate ||
        (rxTime !== null &&
          rxTime >= new Date(`${historyFromDate}T00:00:00`).getTime());
      const matchesTo =
        !historyToDate ||
        (rxTime !== null &&
          rxTime <= new Date(`${historyToDate}T23:59:59`).getTime());

      const matchesDoctor =
        historyDoctor === "ALL" || p.doctorName === historyDoctor;

      return matchesSearch && matchesFrom && matchesTo && matchesDoctor;
    })
    .sort((a, b) => b.id - a.id);

  const selectedPatient = patients.find(
    (p) => String(p.id) === String(patientId),
  );
  const selectedVisit = patientVisits.find(
    (v) => String(v.id) === String(visitId),
  );
  const canSavePrescription = Boolean(
    patientId && visitId && prescriptionItems.length,
  );
  const totalMedicineDays = prescriptionItems.reduce(
    (sum, item) => sum + Number(item.days || 0),
    0,
  );
  const selectedMedicineStock =
    selectedMedicine?.stockQuantity ?? selectedMedicine?.stock ?? 0;

  const quickPresets = [
    {
      label: "Fever",
      dosage: "1-0-1",
      days: 3,
      instructions: "After Food",
      bg: "#fee2e2",
      color: "#b91c1c",
    },
    {
      label: "Pain",
      dosage: "1-0-1",
      days: 5,
      instructions: "After Food",
      bg: "#e0f2fe",
      color: "#0369a1",
    },
    {
      label: "Antibiotic",
      dosage: "1-1-1",
      days: 5,
      instructions: "After Food",
      bg: "#ecfccb",
      color: "#4d7c0f",
    },
    {
      label: "Night",
      dosage: "0-0-1",
      days: 7,
      instructions: "At Bed Time",
      bg: "#ede9fe",
      color: "#6d28d9",
    },
  ];

  const applyQuickPreset = (preset) => {
    setMedicineForm({
      ...medicineForm,
      dosage: preset.dosage,
      days: preset.days,
      instructions: preset.instructions,
    });
  };

  // Repeat Last RX â€” copies the most recent prescription's medicines into the current
  // form so the doctor just tweaks a couple of lines instead of re-typing everything.
  const repeatLastRx = () => {
    const last = [...prescriptions].sort(
      (a, b) => Number(b.id) - Number(a.id),
    )[0];
    if (!last || !Array.isArray(last.items) || last.items.length === 0) {
      toast.info("No previous prescription available to repeat");
      return;
    }
    // Load the most recent RX medicines for review â€” items are patient-agnostic, so the
    // doctor can quickly clear or tweak any entries they don't want.
    setPrescriptionItems(last.items.map((it) => ({ ...it })));
    toast.success(`Loaded ${last.items.length} medicine(s) from last RX`);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this prescription?")) {
      return;
    }

    try {
      await deletePrescription(id);

      toast.success("Prescription deleted successfully");

      loadData();
    } catch (err) {
      console.error(err);

      toast.error("Failed to delete prescription");
    }
  };

  const handleUpdatePrescription = async () => {
    try {
      const payload = {
        ...editPrescription,

        items: editItems,
      };

      await updatePrescription(editPrescription.id, payload);

      toast.success("Prescription updated successfully");

      setEditOpen(false);

      loadData();
    } catch (err) {
      console.error(err);

      toast.error("Failed to update prescription");
    }
  };

  return (
    <Box
      sx={{
        p: { xs: 1.5, md: 3 },
        backgroundColor: palette.page,
        minHeight: "100vh",
      }}
    >
      <Paper elevation={0} sx={{ ...panelSx, p: { xs: 2, md: 2.5 }, mb: 2.5 }}>
        <Stack
          direction={{ xs: "column", md: "row" }}
          justifyContent="space-between"
          alignItems={{ xs: "stretch", md: "center" }}
          spacing={2}
        >
          <Tabs
            value={tabValue}
            onChange={(e, v) => setTabValue(v)}
            sx={{
              minHeight: 42,
              "& .MuiTab-root": {
                textTransform: "none",
                fontWeight: 900,
                minHeight: 42,
              },
            }}
          >
            <Tab label="Add Prescription" />
            <Tab label="Prescription History" />
          </Tabs>
        </Stack>
      </Paper>

      {tabValue === 0 && (
        <Stack spacing={2.25}>
          <Paper
            elevation={0}
            sx={{
              ...panelSx,
              p: { xs: 2, md: 2.5 },
              borderRadius: "16px",
            }}
          >
            <Grid container spacing={2} alignItems="flex-start">
              <Grid size={{ xs: 12, md: 4 }}>
                <Autocomplete
                  size="small"
                  options={patients}
                  getOptionLabel={(option) =>
                    `${option.patientCode || ""} - ${option.name || ""}`
                  }
                  value={
                    patients.find(
                      (p) => String(p.id) === String(patientId),
                    ) || null
                  }
                  onChange={async (event, value) => {
                    if (!value) {
                      setPatientId("");
                      setPatientName("");
                      setPatientVisits([]);
                      setVisitId("");
                      setDoctorName("");
                      return;
                    }
                    setPatientId(value.id);
                    setPatientName(value.name);
                    const res = await api.get(
                      `/api/visits/active/${value.id}`,
                    );
                    const activeVisits = res.data || [];
                    setPatientVisits(activeVisits);
                    // Auto-select the current active visit and its doctor so the
                    // doctor doesn't have to pick them manually.
                    if (activeVisits.length > 0) {
                      setVisitId(activeVisits[0].id);
                      setDoctorName(activeVisits[0].doctorName || "");
                    }
                  }}
                  sx={{ "& .MuiOutlinedInput-root": { borderRadius: "10px" } }}
                  renderInput={(params) => (
                    <TextField {...params} label="Patient" fullWidth />
                  )}
                />
              </Grid>

              <Grid size={{ xs: 12, md: 4 }}>
                <Autocomplete
                  size="small"
                  options={patientVisits}
                  getOptionLabel={(option) => option.visitNumber || ""}
                  value={
                    patientVisits.find(
                      (v) => String(v.id) === String(visitId),
                    ) || null
                  }
                  onChange={(e, visit) => {
                    if (!visit) {
                      setVisitId("");
                      setDoctorName("");
                      return;
                    }
                    setVisitId(visit.id);
                    setDoctorName(visit.doctorName || "");
                  }}
                  sx={{ "& .MuiOutlinedInput-root": { borderRadius: "10px" } }}
                  renderInput={(params) => (
                    <TextField {...params} label="Visit" fullWidth />
                  )}
                />
              </Grid>

              <Grid size={{ xs: 12, md: 4 }}>
                <TextField
                  size="small"
                  fullWidth
                  label="Doctor"
                  value={doctorName}
                  sx={{ "& .MuiOutlinedInput-root": { borderRadius: "10px" } }}
                  InputProps={{ readOnly: true }}
                />
              </Grid>
            </Grid>

            <Stack
              direction="row"
              spacing={1}
              flexWrap="wrap"
              useFlexGap
              alignItems="center"
              sx={{
                mt: 1.75,
                pt: 1.5,
                borderTop: "1px solid #f1f5f9",
              }}
            >
              <Chip
                size="small"
                label={selectedPatient?.patientCode || "No PRN"}
                sx={{ fontWeight: 700, borderRadius: "8px" }}
              />
              <Chip
                size="small"
                label={selectedPatient?.phone || "No phone"}
                variant="outlined"
                sx={{ fontWeight: 700, borderRadius: "8px" }}
              />
              <Chip
                size="small"
                label={
                  selectedVisit
                    ? `Visit: ${selectedVisit.visitNumber || "-"}`
                    : "Choose patient to load active visits"
                }
                variant="outlined"
                sx={{ fontWeight: 600, borderRadius: "8px" }}
              />
              <Box sx={{ flex: 1 }} />
              <Chip
                color={patientId ? "success" : "default"}
                size="small"
                label={patientId ? "Patient selected" : "Patient pending"}
                sx={{ fontWeight: 700, borderRadius: "8px" }}
              />
              <Chip
                color={visitId ? "success" : "default"}
                size="small"
                label={visitId ? "Visit selected" : "Visit pending"}
                sx={{ fontWeight: 700, borderRadius: "8px" }}
              />
              <Chip
                color={prescriptionItems.length ? "success" : "default"}
                size="small"
                label={`${prescriptionItems.length} medicines`}
                sx={{ fontWeight: 700, borderRadius: "8px" }}
              />
            </Stack>
          </Paper>

          <Paper
            elevation={0}
            sx={{
              ...panelSx,
              p: { xs: 2, md: 2.5 },
              borderRadius: "16px",
            }}
          >
            <Stack
              direction={{ xs: "column", md: "row" }}
              justifyContent="space-between"
              alignItems={{ xs: "flex-start", md: "center" }}
              spacing={1.5}
              sx={{ mb: 2 }}
            >
              <Typography
                variant="h6"
                sx={{ color: palette.ink, fontWeight: 700 }}
              >
                Add Medicine
              </Typography>
              <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                <Button
                  size="small"
                  variant="outlined"
                  startIcon={<HistoryEduIcon sx={{ fontSize: 16 }} />}
                  onClick={repeatLastRx}
                  sx={{
                    fontWeight: 700,
                    textTransform: "none",
                    borderRadius: "10px",
                    color: palette.blue,
                    borderColor: palette.blue,
                    minHeight: 32,
                  }}
                >
                  Repeat Last Rx
                </Button>
                {quickPresets.map((preset) => (
                  <Chip
                    key={preset.label}
                    icon={<TipsAndUpdatesIcon sx={{ fontSize: 16 }} />}
                    label={preset.label}
                    onClick={() => applyQuickPreset(preset)}
                    sx={{
                      fontWeight: 700,
                      borderRadius: "10px",
                      bgcolor: preset.bg,
                      color: preset.color,
                      border: `1px solid ${preset.color}22`,
                    }}
                  />
                ))}
              </Stack>
            </Stack>

            <Grid container spacing={1.5} alignItems="flex-start">
              <Grid size={{ xs: 12, md: 5 }}>
                <Autocomplete
                  size="small"
                  value={selectedMedicine}
                  options={medicines}
                  getOptionLabel={(option) => getMedicineLabel(option) || ""}
                  onChange={(e, value) => {
                    setSelectedMedicine(value);
                    if (!value) {
                      setMedicineForm({
                        ...medicineForm,
                        medicineId: "",
                        medicineName: "",
                        price: 0,
                      });
                      return;
                    }
                    setMedicineForm({
                      ...medicineForm,
                      medicineId: value.id,
                      medicineName: value.medicineName,
                      price: value.price,
                    });
                  }}
                  renderOption={(props, option) => (
                    <li {...props}>
                      {getMedicineLabel(option)}{" "}
                      <strong>(Stock: {option.stockQuantity || 0})</strong>
                    </li>
                  )}
                  sx={{ "& .MuiOutlinedInput-root": { borderRadius: "10px" } }}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      label="Medicine"
                      inputRef={medicineInputRef}
                      onKeyDown={(e) => {
                        // Fast entry: pressing Enter adds the current selection and
                        // keeps the cursor in the search box for the next medicine.
                        if (e.key === "Enter") {
                          e.preventDefault();
                          addMedicine();
                        }
                      }}
                      helperText={
                        selectedMedicine
                          ? `Available stock: ${selectedMedicineStock}`
                          : "Select medicine from stock"
                      }
                    />
                  )}
                />
              </Grid>

              <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                <FormControl fullWidth size="small">
                  <InputLabel>Dosage</InputLabel>
                  <Select
                    value={medicineForm.dosage}
                    label="Dosage"
                    sx={{ borderRadius: "10px" }}
                    onChange={(e) =>
                      setMedicineForm({
                        ...medicineForm,
                        dosage: e.target.value,
                        quantity: calculatePrescriptionQuantity(
                          e.target.value,
                          medicineForm.days,
                        ),
                      })
                    }
                  >
                    {dosageOptions.map((opt) => (
                      <MenuItem key={opt.value} value={opt.value}>
                        {opt.label}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>

              <Grid size={{ xs: 6, sm: 3, md: 2 }}>
                <TextField
                  size="small"
                  fullWidth
                  type="number"
                  label="Days"
                  value={medicineForm.days}
                  sx={{ "& .MuiOutlinedInput-root": { borderRadius: "10px" } }}
                  onChange={(e) =>
                    setMedicineForm({
                      ...medicineForm,
                      days: e.target.value,
                      quantity: calculatePrescriptionQuantity(
                        medicineForm.dosage,
                        e.target.value,
                      ),
                    })
                  }
                />
              </Grid>

              <Grid size={{ xs: 6, sm: 3, md: 2 }}>
                <TextField
                  size="small"
                  fullWidth
                  label="Qty"
                  value={calculatePrescriptionQuantity(
                    medicineForm.dosage,
                    medicineForm.days,
                  )}
                  sx={{ "& .MuiOutlinedInput-root": { borderRadius: "10px" } }}
                  slotProps={{ input: { readOnly: true } }}
                  helperText="Auto"
                />
              </Grid>

              <Grid size={{ xs: 12, sm: 4, md: 3 }}>
                <FormControl fullWidth size="small">
                  <InputLabel>Instructions</InputLabel>
                  <Select
                    value={medicineForm.instructions}
                    label="Instructions"
                    sx={{ borderRadius: "10px" }}
                    onChange={(e) =>
                      setMedicineForm({
                        ...medicineForm,
                        instructions: e.target.value,
                      })
                    }
                  >
                    <MenuItem value="Before Food">Before Food</MenuItem>
                    <MenuItem value="After Food">After Food</MenuItem>
                    <MenuItem value="Before Breakfast">
                      Before Breakfast
                    </MenuItem>
                    <MenuItem value="After Breakfast">After Breakfast</MenuItem>
                    <MenuItem value="At Bed Time">At Bed Time</MenuItem>
                  </Select>
                </FormControl>
              </Grid>

              <Grid size={{ xs: 12, sm: 5, md: 7 }}>
                <TextField
                  size="small"
                  fullWidth
                  label="Remarks"
                  value={medicineForm.remarks}
                  sx={{ "& .MuiOutlinedInput-root": { borderRadius: "10px" } }}
                  onChange={(e) =>
                    setMedicineForm({
                      ...medicineForm,
                      remarks: e.target.value,
                    })
                  }
                />
              </Grid>

              <Grid size={{ xs: 12, sm: 3, md: 2 }}>
                <Button
                  fullWidth
                  variant="contained"
                  startIcon={<AddCircleIcon />}
                  onClick={addMedicine}
                  sx={{
                    height: 40,
                    borderRadius: "10px",
                    textTransform: "none",
                    fontWeight: 700,
                    bgcolor: palette.blue,
                  }}
                >
                  Add
                </Button>
              </Grid>
            </Grid>
          </Paper>

          <Grid container spacing={2}>
            <Grid size={{ xs: 12, lg: 8 }}>
              <Paper elevation={0} sx={{ ...panelSx, overflow: "hidden" }}>
                <Box sx={{ p: 2, borderBottom: `1px solid ${palette.line}` }}>
                  <Typography
                    variant="h6"
                    sx={{ color: palette.ink, fontWeight: 950 }}
                  >
                    Prescription Medicines
                  </Typography>
                  <Typography
                    variant="body2"
                    sx={{ color: palette.muted, fontWeight: 750 }}
                  >
                    {prescriptionItems.length
                      ? `${prescriptionItems.length} medicines added`
                      : "No medicines added yet"}
                  </Typography>
                </Box>
                <TableContainer sx={{ borderRadius: 2, overflow: "hidden" }}>
                  <Table>
                    <TableHead sx={tableHeadSx}>
                      <TableRow>
                        <TableCell>Medicine</TableCell>
                        <TableCell>Dosage</TableCell>
                        <TableCell>Days</TableCell>
                        <TableCell>Instructions</TableCell>
                        <TableCell>Remarks</TableCell>
                        <TableCell align="center">Action</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {prescriptionItems.map((item, index) => (
                        <TableRow key={`${item.medicineId}-${index}`} hover>
                          <TableCell sx={{ fontWeight: 850 }}>
                            {item.medicineLabel || item.medicineName}
                          </TableCell>
                          <TableCell>
                            <Chip
                              size="small"
                              label={item.dosage || "-"}
                              sx={{ fontWeight: 850 }}
                            />
                          </TableCell>
                          <TableCell>{item.days || "-"}</TableCell>
                          <TableCell>{item.instructions || "-"}</TableCell>
                          <TableCell>{item.remarks || "-"}</TableCell>
                          <TableCell align="center">
                            <Tooltip title="Remove medicine">
                              <IconButton
                                color="error"
                                onClick={() =>
                                  setPrescriptionItems(
                                    prescriptionItems.filter(
                                      (_, i) => i !== index,
                                    ),
                                  )
                                }
                              >
                                <DeleteIcon />
                              </IconButton>
                            </Tooltip>
                          </TableCell>
                        </TableRow>
                      ))}
                      {!prescriptionItems.length && (
                        <TableRow>
                          <TableCell
                            colSpan={6}
                            align="center"
                            sx={{
                              py: 4,
                              color: palette.muted,
                              fontWeight: 800,
                            }}
                          >
                            Select a medicine and click Add to build the
                            prescription.
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </TableContainer>
              </Paper>
            </Grid>

            <Grid size={{ xs: 12, lg: 4 }}>
              <Paper
                elevation={0}
                sx={{
                  ...panelSx,
                  p: 0,
                  height: "100%",
                  border: `1px solid ${palette.blue}`,
                  bgcolor: "rgba(37, 99, 235, 0.06)",
                  boxShadow: "0 24px 48px rgba(37, 99, 235, 0.08)",
                }}
              >
                <Box
                  sx={{
                    p: 2,
                    background: "linear-gradient(135deg, #0f172a, #2563eb)",
                    borderRadius: "16px 16px 0 0",
                  }}
                >
                  <Stack direction="row" spacing={1} alignItems="center">
                    <Avatar
                      sx={{ bgcolor: "rgba(255,255,255,0.18)", color: "#fff" }}
                    >
                      <LocalPharmacyIcon />
                    </Avatar>
                    <Box>
                      <Typography
                        variant="h6"
                        sx={{ color: "#fff", fontWeight: 950 }}
                      >
                        Prescription Summary
                      </Typography>
                      <Typography
                        variant="body2"
                        sx={{
                          color: "rgba(255,255,255,0.85)",
                          fontWeight: 750,
                        }}
                      >
                        Review before saving
                      </Typography>
                    </Box>
                  </Stack>
                </Box>
                <Box sx={{ p: 2 }}>
                  <Stack spacing={1.5} sx={{ mb: 2 }}>
                    {[
                      {
                        label: "Patient",
                        value: patientName || "Not selected",
                      },
                      {
                        label: "Visit",
                        value: selectedVisit?.visitNumber || "Not selected",
                      },
                      { label: "Medicines", value: prescriptionItems.length },
                      { label: "Total Days", value: totalMedicineDays },
                    ].map((row) => (
                      <Stack
                        key={row.label}
                        direction="row"
                        justifyContent="space-between"
                        alignItems="center"
                        sx={{
                          p: 1,
                          borderRadius: 2,
                          bgcolor: "#f8fafc",
                          border: `1px solid ${palette.line}`,
                        }}
                      >
                        <Typography
                          sx={{ color: palette.muted, fontWeight: 800 }}
                        >
                          {row.label}
                        </Typography>
                        <Typography
                          sx={{
                            fontWeight: 950,
                            color: palette.ink,
                            textAlign: "right",
                            minWidth: 96,
                          }}
                        >
                          {row.value}
                        </Typography>
                      </Stack>
                    ))}
                  </Stack>
                  <TextField
                    fullWidth
                    multiline
                    rows={4}
                    label="Doctor Notes"
                    value={notes}
                    sx={{
                      mb: 2,
                      "& .MuiOutlinedInput-root": { borderRadius: 2 },
                    }}
                    onChange={(e) => setNotes(e.target.value)}
                  />
                  <Stack direction="row" spacing={1}>
                    <Button
                      fullWidth
                      variant="outlined"
                      startIcon={<PrintIcon />}
                      onClick={previewCurrentDraft}
                      disabled={!canSavePrescription}
                      sx={{
                        minHeight: 46,
                        borderRadius: 2,
                        textTransform: "none",
                        fontWeight: 950,
                        borderColor: palette.blue,
                        color: palette.blue,
                      }}
                    >
                      Preview Prescription
                    </Button>
                    <Button
                      fullWidth
                      variant="contained"
                      startIcon={<SaveIcon />}
                      onClick={handleSave}
                      disabled={!canSavePrescription}
                      sx={{
                        minHeight: 46,
                        borderRadius: 2,
                        textTransform: "none",
                        fontWeight: 950,
                        bgcolor: palette.green,
                      }}
                    >
                      Save Prescription
                    </Button>
                  </Stack>
                </Box>
              </Paper>
            </Grid>
          </Grid>
        </Stack>
      )}

      {tabValue === 1 && (
        <Paper elevation={0} sx={{ ...panelSx, p: 2 }}>
          <Box sx={{ mb: 2 }}>
            <Typography
              variant="h6"
              sx={{ color: palette.ink, fontWeight: 700 }}
            >
              Prescription History
            </Typography>
            <Typography
              variant="body2"
              sx={{ color: palette.muted, fontWeight: 500 }}
            >
              Search previous prescriptions and print copies.
            </Typography>
          </Box>

          <FilterBar
            fromDate={historyFromDate}
            onFromDateChange={(val) => {
              setHistoryFromDate(val);
              setPage(0);
            }}
            toDate={historyToDate}
            onToDateChange={(val) => {
              setHistoryToDate(val);
              setPage(0);
            }}
            selects={[
              {
                label: "DOCTOR",
                value: historyDoctor,
                onChange: (val) => {
                  setHistoryDoctor(val);
                  setPage(0);
                },
                minWidth: 210,
                options: [
                  { value: "ALL", label: "All Doctors" },
                  ...[
                    ...new Set(
                      prescriptions.map((p) => p.doctorName).filter(Boolean),
                    ),
                  ].map((doc) => ({ value: doc, label: doc })),
                ],
              },
            ]}
            searchValue={search}
            onSearchChange={(val) => {
              setSearch(val);
              setPage(0);
            }}
            searchPlaceholder="Search Patient / Doctor / RX ID..."
            onReset={() => {
              setSearch("");
              setHistoryFromDate("");
              setHistoryToDate("");
              setHistoryDoctor("ALL");
              setPage(0);
              loadData();
            }}
            onSearch={() => setPage(0)}
          />
          <TableContainer
            component={Paper}
            elevation={0}
            sx={{
              borderRadius: "14px",
              border: `1px solid ${palette.line}`,
              overflowX: "auto",
            }}
          >
            <Table size="small">
              <TableHead sx={tableHeadSx}>
                <TableRow>
                  <TableCell sx={{ whiteSpace: "nowrap" }}>ID</TableCell>
                  <TableCell>Patient</TableCell>
                  <TableCell>Doctor</TableCell>
                  <TableCell>Date</TableCell>
                  <TableCell align="center">Medicines</TableCell>
                  <TableCell align="center">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredPrescriptions
                  .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                  .map((p) => (
                    <TableRow key={p.id} hover>
                      <TableCell sx={{ fontWeight: 700, whiteSpace: "nowrap" }}>
                        RX-{p.id}
                      </TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>
                        {p.patientName}
                      </TableCell>
                      <TableCell>{p.doctorName}</TableCell>
                      <TableCell sx={{ whiteSpace: "nowrap" }}>
                        {formatDateTime(p.prescriptionDate)}
                      </TableCell>
                      <TableCell align="center">
                        <Chip
                          size="small"
                          label={p.items?.length || 0}
                          sx={{ fontWeight: 700 }}
                        />
                      </TableCell>
                      <TableCell align="center" sx={{ whiteSpace: "nowrap" }}>
                        <Stack
                          direction="row"
                          spacing={0.5}
                          justifyContent="center"
                          alignItems="center"
                        >
                          <Tooltip title="View">
                            <IconButton
                              size="small"
                              color="info"
                              onClick={() => handleView(p)}
                            >
                              <VisibilityIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Print / Reprint">
                            <IconButton
                              size="small"
                              color="primary"
                              onClick={() => previewSaved(p)}
                            >
                              <PrintIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Edit">
                            <IconButton
                              size="small"
                              color="warning"
                              onClick={() => handleEdit(p)}
                            >
                              <EditIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Delete">
                            <IconButton
                              size="small"
                              color="error"
                              onClick={() => handleDelete(p.id)}
                            >
                              <DeleteIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        </Stack>
                      </TableCell>
                    </TableRow>
                  ))}
                {!filteredPrescriptions.length && (
                  <TableRow>
                    <TableCell
                      colSpan={6}
                      align="center"
                      sx={{ py: 4, color: palette.muted, fontWeight: 800 }}
                    >
                      No prescriptions found.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
            <TablePagination
              component="div"
              count={filteredPrescriptions.length}
              page={page}
              rowsPerPage={rowsPerPage}
              onPageChange={(e, newPage) => setPage(newPage)}
              onRowsPerPageChange={(e) => {
                setRowsPerPage(parseInt(e.target.value, 10));
                setPage(0);
              }}
            />
          </TableContainer>
        </Paper>
      )}
      <Dialog
        open={viewOpen}
        onClose={() => setViewOpen(false)}
        maxWidth="md"
        fullWidth
        PaperProps={{
          sx: { borderRadius: "18px", overflow: "hidden" },
        }}
      >
        <DialogTitle
          sx={{
            px: 3,
            py: 2.25,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 1.5,
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.25 }}>
            <Box
              sx={{
                width: 38,
                height: 38,
                borderRadius: "10px",
                display: "grid",
                placeItems: "center",
                bgcolor: "#eff6ff",
                color: "#1d4ed8",
              }}
            >
              <LocalPharmacyIcon fontSize="small" />
            </Box>
            <Box>
              <Typography variant="h6" sx={{ fontWeight: 700, lineHeight: 1.2 }}>
                Prescription Details
              </Typography>
              {selectedPrescription?.id && (
                <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                  RX-{selectedPrescription.id}
                </Typography>
              )}
            </Box>
          </Box>
          <IconButton
            onClick={() => {
              setViewOpen(false);
              setSelectedPrescription(null);
            }}
            size="small"
          >
            <CloseIcon />
          </IconButton>
        </DialogTitle>

        <DialogContent dividers sx={{ p: { xs: 2, sm: 3 } }}>
          <Stack spacing={2.25}>
            <Paper
              variant="outlined"
              sx={{
                p: 2,
                borderRadius: "14px",
                display: "grid",
                gridTemplateColumns: {
                  xs: "1fr",
                  sm: "repeat(3, minmax(0, 1fr))",
                },
                gap: 2,
              }}
            >
              <Box>
                <Typography
                  variant="caption"
                  color="text.secondary"
                  sx={{ fontWeight: 700, letterSpacing: "0.04em", display: "block" }}
                >
                  PATIENT
                </Typography>
                <Typography variant="body2" sx={{ fontWeight: 700, mt: 0.35 }}>
                  {selectedPrescription?.patientName || "-"}
                </Typography>
              </Box>
              <Box>
                <Typography
                  variant="caption"
                  color="text.secondary"
                  sx={{ fontWeight: 700, letterSpacing: "0.04em", display: "block" }}
                >
                  DOCTOR
                </Typography>
                <Typography variant="body2" sx={{ fontWeight: 600, mt: 0.35 }}>
                  {selectedPrescription?.doctorName || "-"}
                </Typography>
              </Box>
              <Box>
                <Typography
                  variant="caption"
                  color="text.secondary"
                  sx={{ fontWeight: 700, letterSpacing: "0.04em", display: "block" }}
                >
                  DATE
                </Typography>
                <Typography variant="body2" sx={{ fontWeight: 600, mt: 0.35 }}>
                  {selectedPrescription?.prescriptionDate
                    ? formatDateTime(selectedPrescription.prescriptionDate)
                    : "-"}
                </Typography>
              </Box>
            </Paper>

            <TableContainer
              component={Paper}
              variant="outlined"
              sx={{ borderRadius: "14px", overflow: "hidden" }}
            >
              <Table size="small">
                <TableHead
                  sx={{
                    "& .MuiTableCell-head": {
                      color: "#fff",
                      fontWeight: 700,
                      fontSize: 12.5,
                      background:
                        "linear-gradient(90deg, #1E40AF, #3B82F6) !important",
                    },
                  }}
                >
                  <TableRow>
                    <TableCell>Medicine</TableCell>
                    <TableCell>Dosage</TableCell>
                    <TableCell align="center">Days</TableCell>
                    <TableCell>Instructions</TableCell>
                    <TableCell>Remarks</TableCell>
                  </TableRow>
                </TableHead>

                <TableBody>
                  {selectedPrescription?.items?.map((item, index) => (
                    <TableRow key={index} hover>
                      <TableCell sx={{ fontWeight: 600 }}>
                        {item.medicineLabel || item.medicineName}
                      </TableCell>
                      <TableCell>{item.dosage}</TableCell>
                      <TableCell align="center">{item.days}</TableCell>
                      <TableCell>{item.instructions}</TableCell>
                      <TableCell>{item.remarks || "-"}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Stack>
        </DialogContent>

        <DialogActions sx={{ px: 3, py: 2, gap: 1 }}>
          <Button
            onClick={() => {
              setViewOpen(false);
              setSelectedPrescription(null);
            }}
            sx={{ borderRadius: "10px", textTransform: "none", fontWeight: 600 }}
          >
            Close
          </Button>
          {selectedPrescription && (
            <Button
              variant="contained"
              startIcon={<PrintIcon />}
              onClick={() => {
                setViewOpen(false);
                previewSaved(selectedPrescription);
              }}
              sx={{ borderRadius: "10px", textTransform: "none", fontWeight: 700 }}
            >
              Print Prescription
            </Button>
          )}
        </DialogActions>
      </Dialog>

      <Dialog
        open={editOpen}
        onClose={() => setEditOpen(false)}
        maxWidth="lg"
        fullWidth
        PaperProps={{
          sx: { borderRadius: "20px", p: 1 },
        }}
      >
        <DialogTitle
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          Edit Prescription
          <IconButton
            onClick={() => {
              setEditOpen(false);
              setEditPrescription(null);
              setEditItems([]);
              setEditSelectedMedicine(null);
            }}
            size="small"
          >
            <CloseIcon />
          </IconButton>
        </DialogTitle>

        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid size={{ xs: 12, md: 4 }}>
              <TextField
                fullWidth
                label="Patient"
                value={editPrescription?.patientName || ""}
                InputProps={{
                  readOnly: true,
                }}
              />
            </Grid>

            <Grid size={{ xs: 12, md: 4 }}>
              <TextField
                fullWidth
                label="Visit"
                value={editPrescription?.visitNumber || ""}
                InputProps={{
                  readOnly: true,
                }}
              />
            </Grid>

            <Grid size={{ xs: 12, md: 4 }}>
              <TextField
                fullWidth
                label="Doctor"
                value={editPrescription?.doctorName || ""}
                InputProps={{
                  readOnly: true,
                }}
              />
            </Grid>
          </Grid>

          {/* ADD MEDICINE SECTION */}

          <Paper
            sx={{
              p: 2,
              mt: 3,
              mb: 2,
              borderRadius: "12px",
              border: "1px solid #e2e8f0",
            }}
          >
            <Typography variant="subtitle1" fontWeight="bold" gutterBottom>
              Add Medicine
            </Typography>

            <Grid container spacing={2}>
              <Grid size={{ xs: 12, md: 8 }}>
                <FormControl sx={{ flex: 1, minWidth: "280px" }}>
                  <Autocomplete
                    options={medicines}
                    getOptionLabel={(option) => getMedicineLabel(option) || ""}
                    value={editSelectedMedicine}
                    onChange={(e, value) => setEditSelectedMedicine(value)}
                    sx={{
                      "& .MuiOutlinedInput-root": { borderRadius: "12px" },
                    }}
                    renderOption={(props, option) => (
                      <li {...props}>{getMedicineLabel(option)}</li>
                    )}
                    renderInput={(params) => (
                      <TextField {...params} label="Medicine" />
                    )}
                  />
                </FormControl>
              </Grid>

              <Grid size={{ xs: 12, md: 4 }}>
                <Button
                  fullWidth
                  variant="contained"
                  onClick={addMedicineToEdit}
                  sx={{ height: 56, borderRadius: "12px" }}
                >
                  Add Medicine
                </Button>
              </Grid>
            </Grid>
          </Paper>

          <TableContainer
            component={Paper}
            sx={{ mt: 3, borderRadius: "12px", border: "1px solid #e0e6ed" }}
          >
            <Table>
              <TableHead
                sx={{
                  "& .MuiTableCell-head": {
                    color: "#fff",
                    fontWeight: 700,
                    fontSize: "0.95rem",
                    background:
                      "linear-gradient(90deg, #1E40AF, #3B82F6) !important",
                  },
                }}
              >
                <TableRow>
                  <TableCell>Medicine</TableCell>

                  <TableCell>Dosage</TableCell>

                  <TableCell>Days</TableCell>

                  <TableCell>Instructions</TableCell>

                  <TableCell>Remarks</TableCell>

                  <TableCell>Action</TableCell>
                </TableRow>
              </TableHead>

              <TableBody>
                {editItems.map((item, index) => (
                  <TableRow key={index}>
                    <TableCell>
                      {item.medicineLabel || item.medicineName}
                    </TableCell>

                    <TableCell>
                      <TextField
                        size="small"
                        value={item.dosage}
                        sx={{
                          "& .MuiOutlinedInput-root": { borderRadius: "12px" },
                        }}
                        onChange={(e) =>
                          handleEditMedicineChange(
                            index,
                            "dosage",
                            e.target.value,
                          )
                        }
                      />
                    </TableCell>

                    <TableCell>
                      <TextField
                        size="small"
                        type="number"
                        value={item.days}
                        sx={{
                          "& .MuiOutlinedInput-root": { borderRadius: "12px" },
                        }}
                        onChange={(e) =>
                          handleEditMedicineChange(
                            index,
                            "days",
                            e.target.value,
                          )
                        }
                      />
                    </TableCell>

                    <TableCell>
                      <TextField
                        size="small"
                        value={item.instructions}
                        sx={{
                          "& .MuiOutlinedInput-root": { borderRadius: "12px" },
                        }}
                        onChange={(e) =>
                          handleEditMedicineChange(
                            index,
                            "instructions",
                            e.target.value,
                          )
                        }
                      />
                    </TableCell>

                    <TableCell>
                      <TextField
                        size="small"
                        value={item.remarks}
                        sx={{
                          "& .MuiOutlinedInput-root": { borderRadius: "12px" },
                        }}
                        onChange={(e) =>
                          handleEditMedicineChange(
                            index,
                            "remarks",
                            e.target.value,
                          )
                        }
                      />
                    </TableCell>

                    <TableCell>
                      <IconButton
                        color="error"
                        onClick={() => removeEditMedicine(index)}
                      >
                        <DeleteIcon />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </DialogContent>
        <DialogActions
          sx={{
            px: 3,
            pb: 2,
            justifyContent: "space-between",
          }}
        >
          <Button
            color="error"
            variant="outlined"
            onClick={() => setEditOpen(false)}
          >
            Cancel
          </Button>

          <Button
            variant="contained"
            color="primary"
            onClick={handleUpdatePrescription}
          >
            Update Prescription
          </Button>
        </DialogActions>
      </Dialog>

      {/* A4 print preview (Master prescription template) */}
      <PrescriptionPreview
        open={Boolean(rxPreview)}
        onClose={closeRxPreview}
        data={rxPreview}
      />
    </Box>
  );
}
