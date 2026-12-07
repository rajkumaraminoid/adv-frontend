import { api } from "./api";
export const tasksApi = {
  list: (params) => api("/tasks", { params }),
  create: (body) => api("/tasks", { method: "POST", body }),
  update: (id, body) => api(`/tasks/${id}`, { method: "PATCH", body }),
  remove: (id) => api(`/tasks/${id}`, { method: "DELETE" }),
};
