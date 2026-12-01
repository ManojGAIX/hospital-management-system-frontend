import api from "../services/api";

const API = "/api/prescriptions";

export const getPrescriptions = () => api.get(API);

export const getPrescriptionById = (id) => api.get(`${API}/${id}`);

export const getPrescriptionsByPatient = (patientId) =>
  api.get(`${API}/patient/${patientId}`);

export const createPrescription = (data) =>
  api.post(API, data);

export const updatePrescription = (id, data) =>
  api.put(`${API}/${id}`, data);

export const deletePrescription = (id) =>
  api.delete(`${API}/${id}`);