import { api } from "./api";
export const hearingsApi = {
  list: (params) => api("/hearings", { params }),
  reminders: () => api("/hearings/reminders"),
  create: (body) => api("/hearings", { method: "POST", body }),
  update: (id, body) => api(`/hearings/${id}`, { method: "PATCH", body }),
  remove: (id) => api(`/hearings/${id}`, { method: "DELETE" }),
};
