import React, { useEffect, useMemo, useState } from "react";

import { Box, TablePagination } from "@mui/material";

import PatientSearch from "./PatientSearch";
import PatientTable from "./PatientTable";
import DeletePatientDialog from "./DeletePatientDialog";

export default function PatientDirectory({
  patients = [],
  onEdit,
  onDelete,
  onView,
}) {
  const [filters, setFilters] = useState({
    search: "",
    gender: "",
    fromDate: "",
    toDate: "",
  });

  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [deletePatient, setDeletePatient] = useState(null);

  const handleClear = () => {
    setFilters({
      search: "",
      gender: "",
      fromDate: "",
      toDate: "",
    });
  };

  useEffect(() => {
    setPage(0);
  }, [filters]);

  const filteredPatients = useMemo(() => {
    const filtered = patients.filter((patient) => {
      const search = filters.search.toLowerCase();

      const matchesSearch =
        !search ||
        patient.name?.toLowerCase().includes(search) ||
        patient.phone?.includes(search) ||
        patient.patientCode?.toLowerCase().includes(search) ||
        patient.city?.toLowerCase().includes(search) ||
        String(patient.id).includes(search);

      const matchesGender =
        !filters.gender || patient.gender === filters.gender;

      const rawDate =
        patient.createdAt ||
        patient.created_at ||
        patient.registeredAt ||
        patient.registered_at ||
        patient.date;
      const regTime = rawDate ? new Date(rawDate).getTime() : null;
      const matchesFrom =
        !filters.fromDate ||
        (regTime !== null &&
          regTime >= new Date(`${filters.fromDate}T00:00:00`).getTime());
      const matchesTo =
        !filters.toDate ||
        (regTime !== null &&
          regTime <= new Date(`${filters.toDate}T23:59:59`).getTime());

      return matchesSearch && matchesGender && matchesFrom && matchesTo;
    });

    return filtered.slice().sort((a, b) => {
      const getDate = (item) =>
        new Date(
          item.createdAt ||
            item.created_at ||
            item.registeredAt ||
            item.registered_at ||
            item.date ||
            0,
        ).getTime() || 0;

      const dateDiff = getDate(b) - getDate(a);
      if (dateDiff !== 0) return dateDiff;
      return Number(b.id || 0) - Number(a.id || 0);
    });
  }, [patients, filters]);

  const paginatedPatients = useMemo(() => {
    const start = page * rowsPerPage;
    return filteredPatients.slice(start, start + rowsPerPage);
  }, [filteredPatients, page, rowsPerPage]);

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  return (
    <Box>
      <PatientSearch
        filters={filters}
        setFilters={setFilters}
        onClear={handleClear}
      />

      <PatientTable
        patients={paginatedPatients}
        startIndex={page * rowsPerPage}
        onEdit={onEdit}
        onView={onView}
        onDelete={(patient) => setDeletePatient(patient)}
      />

      <Box sx={{ mt: 2 }}>
        <TablePagination
          component="div"
          count={filteredPatients.length}
          page={page}
          onPageChange={handleChangePage}
          rowsPerPage={rowsPerPage}
          onRowsPerPageChange={handleChangeRowsPerPage}
          rowsPerPageOptions={[5, 10, 25]}
          labelRowsPerPage="Rows per page"
          labelDisplayedRows={({ from, to, count }) =>
            `${from}-${to} of ${count}`
          }
        />
      </Box>

      <DeletePatientDialog
        open={Boolean(deletePatient)}
        patient={deletePatient}
        onClose={() => setDeletePatient(null)}
        onConfirm={() => {
          onDelete(deletePatient);
          setDeletePatient(null);
        }}
      />
    </Box>
  );
}
