import { api } from "./api";
export const authApi = {
  login: (email, password) => api("/auth/login", { method: "POST", body: { email, password } }),
  register: (name, email, password) => api("/auth/register", { method: "POST", body: { name, email, password } }),
  logout: () => api("/auth/logout", { method: "POST" }),
  me: () => api("/auth/me"),
  changePassword: (currentPassword, newPassword) =>
    api("/auth/change-password", { method: "POST", body: { currentPassword, newPassword } }),
  forgotPassword: (email) =>
    api("/auth/forgot-password", { method: "POST", body: { email } }),
  resetPassword: (token, newPassword) =>
    api("/auth/reset-password", { method: "POST", body: { token, newPassword } }),
  getInvite: (token) => api(`/auth/invite/${encodeURIComponent(token)}`),
  acceptInvite: (token, password) =>
    api("/auth/accept-invite", { method: "POST", body: { token, password } }),
};
