import { api } from "./api";
export const casesApi = {
  list: (params) => api("/cases", { params }),
  options: () => api("/cases/options"),
  courts: () => api("/cases/courts"),
  get: (id) => api(`/cases/${id}`),
  create: (body) => api("/cases", { method: "POST", body }),
  update: (id, body) => api(`/cases/${id}`, { method: "PATCH", body }),
  refresh: (id) => api(`/cases/${id}/refresh`, { method: "POST" }),
  refreshStatus: (id) => api(`/cases/${id}/refresh-status`),
  inspectEcourts: (id) => api(`/cases/${id}/inspect-ecourts`),
  remove: (id) => api(`/cases/${id}`, { method: "DELETE" }),
  importRows: (rows) => api("/cases/import", { method: "POST", body: { rows } }),
  history: (id) => api(`/cases/${id}/history`),
  addNote: (id, text) => api(`/cases/${id}/notes`, { method: "POST", body: { text } }),
  parties: (id) => api(`/cases/${id}/parties`),
  addParty: (id, body) => api(`/cases/${id}/parties`, { method: "POST", body }),
  removeParty: (id, partyId) => api(`/cases/${id}/parties/${partyId}`, { method: "DELETE" }),
};
