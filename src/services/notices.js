import { api } from "./api";
export const noticesApi = {
  list: (params) => api("/notices", { params }),
  create: (body) => api("/notices", { method: "POST", body }),
  update: (id, body) => api(`/notices/${id}`, { method: "PATCH", body }),
  markAllRead: () => api("/notices/mark-all-read", { method: "POST" }),
  remove: (id) => api(`/notices/${id}`, { method: "DELETE" }),
};
