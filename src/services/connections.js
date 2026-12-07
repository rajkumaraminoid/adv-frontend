import { api } from "./api";
export const connectionsApi = {
  list: () => api("/connections"),
  disconnect: (id) => api(`/connections/${id}/disconnect`, { method: "POST" }),
  getSettings: (id) => api(`/connections/${id}/settings`),
  saveSettings: (id, values) => api(`/connections/${id}/settings`, { method: "PUT", body: { values } }),
  testAndEnable: (id) => api(`/connections/${id}/test-and-enable`, { method: "POST" }),
  sendTestEmail: (id) => api(`/connections/${id}/send-test-email`, { method: "POST" }),
};
