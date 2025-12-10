import axios from "axios";

const API_BASE = "http://localhost:4000/api";

export const api = axios.create({
  baseURL: API_BASE
});

export const setAuthToken = (token) => {
  if (token) {
    api.defaults.headers.common.Authorization = `Bearer ${token}`;
  } else {
    delete api.defaults.headers.common.Authorization;
  }
};

export const loginRequest = (email, password) =>
  api.post("/auth/login", { email, password });

export const fetchProducts = (params) =>
  api.get("/products", { params });

export const fetchProduct = (id) =>
  api.get(`/products/${id}`);

export const createProduct = (data) =>
  api.post("/products", data);

export const updateProduct = (id, data) =>
  api.put(`/products/${id}`, data);

export const deleteProduct = (id) =>
  api.delete(`/products/${id}`);

export const applyBulkDiscount = (productIds, discountPercent) =>
  api.post("/products/bulk-discount", { productIds, discountPercent });
