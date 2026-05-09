// src/api/api.js
import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:9090/api",
});

// Attach JWT token to every request automatically
API.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// ── Auth ──────────────────────────────────────────────────────
export const login    = (data) => API.post("/auth/login", data);
export const register = (data) => API.post("/auth/register", data);

// ── Slots ─────────────────────────────────────────────────────
export const getAllSlots = () => API.get("/slots");

// ── Bookings ──────────────────────────────────────────────────
export const bookSlot      = (data) => API.post("/bookings", data);
export const cancelBooking = (id)   => API.delete(`/bookings/${id}`);
export const getMyBookings = ()     => API.get("/bookings/my");

// ── Admin ─────────────────────────────────────────────────────
export const getAllBookings = ()       => API.get("/admin/bookings");
export const releaseSlot    = (slotId) => API.put(`/admin/slots/${slotId}/release`);