import { api } from "./api";
export const usersApi = {
  list: (params) => api("/users", { params }),
  options: () => api("/users/options"),
  create: (body) => api("/users", { method: "POST", body }),
  update: (id, body) => api(`/users/${id}`, { method: "PATCH", body }),
  approve: (id, role, clientId) => api(`/users/${id}/approve`, { method: "POST", body: { role, clientId: clientId || null } }),
  reject: (id) => api(`/users/${id}/reject`, { method: "POST" }),
  matrix: () => api("/roles/permissions"),
  updatePermission: (role, perm, enabled) => api("/roles/permissions", { method: "PUT", body: { role, perm, enabled } }),
};
