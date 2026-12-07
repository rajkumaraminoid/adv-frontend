import { api } from "./api";
export const watchApi = {
  list: () => api("/watch"),
  add: (caseId) => api("/watch", { method: "POST", body: { caseId } }),
  setStatus: (id, status) => api(`/watch/${id}`, { method: "PATCH", body: { status } }),
  remove: (id) => api(`/watch/${id}`, { method: "DELETE" }),
  updates: (id) => api(`/watch/${id}/updates`),
  addUpdate: (id, text) => api(`/watch/${id}/updates`, { method: "POST", body: { text } }),
};
