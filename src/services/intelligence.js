import { api } from "./api";
export const intelligenceApi = {
  judges: (params) => api("/intelligence/judges", { params }),
  courtStats: () => api("/intelligence/court-stats"),
  causeList: (params) => api("/intelligence/cause-list", { params }),
};
