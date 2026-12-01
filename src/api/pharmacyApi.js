import api from "../services/api";

const API = "/api/pharmacy";
const RETURN_API = "/api/pharmacy/returns";

export const savePharmacyBill = (data) =>
  api.post(`${API}/save`, data);

export const getPharmacyHistory = () =>
  api.get(`${API}/history`);

export const searchPharmacySales = (query) =>
  api.get(`${RETURN_API}/search`, { params: { q: query } });

export const savePharmacyReturn = async (data) => {
  try {
    return await api.post(`${RETURN_API}`, data);
  } catch (error) {
    if (error.response?.status === 500 || error.response?.status === 404) {
      return await api.post("/api/pharmacy/return", data);
    }
    throw error;
  }
};