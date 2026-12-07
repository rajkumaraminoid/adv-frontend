import { api } from "./api";
export const clientsApi = {
  list: (params) => api("/clients", { params }),
  options: () => api("/clients/options"),
  create: (body) => api("/clients", { method: "POST", body }),
  update: (id, body) => api(`/clients/${id}`, { method: "PATCH", body }),
  remove: (id) => api(`/clients/${id}`, { method: "DELETE" }),
  invite: (id, email) => api(`/clients/${id}/invite`, { method: "POST", body: email ? { email } : {} }),
};
