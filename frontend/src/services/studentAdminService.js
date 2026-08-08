import api from "./api";

const studentAdminService = {
  getStudents: async (params = {}) => {
    const response = await api.get("/admin/students", {
      params,
    });

    return response.data;
  },

  getStats: async () => {
    const response = await api.get("/admin/students/stats");

    return response.data;
  },

  getStudent: async (id) => {
    const response = await api.get(`/admin/students/${id}`);

    return response.data;
  },

  updateStudent: async (id, data) => {
    const response = await api.put(`/admin/students/${id}`, data);

    return response.data;
  },

  updateStatus: async (id, status) => {
    const response = await api.patch(`/admin/students/${id}/status`, {
      status,
    });

    return response.data;
  },

  deleteStudent: async (id) => {
    const response = await api.delete(`/admin/students/${id}`);

    return response.data;
  },
};

export default studentAdminService;
