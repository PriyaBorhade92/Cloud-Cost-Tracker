import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api",
  headers: {
    "Content-Type": "application/json",
  },
});

export const fetchBudgetSummary = () => api.get("/budgets/summary");
export const updateBudgetLimit = (env, data) => api.put(`/budgets/${env}`, data);

export const fetchResources = (params) => api.get("/resources", { params });
export const createResource = (data) => api.post("/resources", data);
export const updateResource = (id, data) => api.patch(`/resources/${id}`, data);
export const deleteResource = (id) => api.delete(`/resources/${id}`);

export default api;
