import { api } from "./api";
export const monitoringApi = {
  list: () => api("/monitoring"),
  runAll: () => api("/monitoring/run", { method: "POST" }),
  retry: (id) => api(`/monitoring/${id}/retry`, { method: "POST" }),
  solveCaptcha: (id, code) => api(`/monitoring/${id}/solve-captcha`, { method: "POST", body: { code } }),
  logs: (id) => api(`/monitoring/${id}/logs`),
  getSettings: () => api("/monitoring/settings"),
  setSettings: (frequency) => api("/monitoring/settings", { method: "PUT", body: { frequency } }),
};
