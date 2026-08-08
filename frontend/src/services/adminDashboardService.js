import api from "./api";

const adminDashboardService = {
  getDashboard: async () => {
    const response = await api.get("/dashboard/admin");

    return response.data;
  },
};

export default adminDashboardService;
