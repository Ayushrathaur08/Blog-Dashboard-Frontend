import axios from "axios";
import { useAuthStore } from "../store/auth-store";

const rawBase = process.env.NEXT_PUBLIC_API_URL;
let cleanedBase = rawBase || "http://localhost:5000";
if (rawBase && rawBase.includes("CORS_ORIGIN=")) {
  cleanedBase = rawBase.split("CORS_ORIGIN=")[0].trim();
  console.warn(
    "[v0] Detected malformed NEXT_PUBLIC_API_URL. Using cleaned value:",
    cleanedBase
  );
}

const api = axios.create({
  baseURL: cleanedBase,
  withCredentials: true,
});

// Attach token
api.interceptors.request.use((config) => {
  const { accessToken } = useAuthStore.getState();
  if (accessToken) config.headers.Authorization = `Bearer ${accessToken}`;
  return config;
});

// Refresh on 401
let refreshing = false;
let queue = [];

function onRefreshed(token) {
  queue.forEach((cb) => cb(token));
  queue = [];
}
function addToQueue(cb) {
  queue.push(cb);
}

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config;

    if (original?.url && original.url.includes("/api/auth/refresh")) {
      useAuthStore.getState().clearSession();
      return Promise.reject(error);
    }

    if (error.response?.status === 401 && !original._retry) {
      original._retry = true;
      const store = useAuthStore.getState();
      if (refreshing) {
        return new Promise((resolve) => {
          addToQueue((token) => {
            original.headers.Authorization = `Bearer ${token}`;
            resolve(api(original));
          });
        });
      }
      refreshing = true;
      try {
        const { data } = await api.post("/api/auth/refresh"); // withCredentials already true
        store.setSession({
          user: data.user ?? store.user,
          accessToken: data.accessToken,
          remember: store.remember,
        });
        onRefreshed(data.accessToken);
        original.headers.Authorization = `Bearer ${data.accessToken}`;
        return api(original);
      } catch (e) {
        useAuthStore.getState().clearSession();
        return Promise.reject(e);
      } finally {
        refreshing = false;
      }
    }
    return Promise.reject(error);
  }
);

export default api;
