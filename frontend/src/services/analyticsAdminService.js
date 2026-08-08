import api from "./api";

const analyticsAdminService = {
  getAnalytics: async (days = 30) => {
    const response = await api.get("/analytics/admin", {
      params: { days },
    });

    return response.data;
  },

  getOverview: async () => {
    const response = await api.get("/analytics/admin/overview");

    return response.data;
  },
};

export default analyticsAdminService;
