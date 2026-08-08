import api from "./api";

const practicePricingService = {
  getPacks: async (params = {}) => {
    const response = await api.get("/practice-pricing", { params });

    return response.data;
  },

  getPack: async (id) => {
    const response = await api.get(`/practice-pricing/${id}`);

    return response.data;
  },

  createPack: async (packData) => {
    const response = await api.post("/practice-pricing", packData);

    return response.data;
  },

  updatePack: async (id, packData) => {
    const response = await api.put(`/practice-pricing/${id}`, packData);

    return response.data;
  },

  activatePack: async (id) => {
    const response = await api.patch(`/practice-pricing/${id}/activate`);

    return response.data;
  },

  deactivatePack: async (id) => {
    const response = await api.patch(`/practice-pricing/${id}/deactivate`);

    return response.data;
  },

  deletePack: async (id) => {
    const response = await api.delete(`/practice-pricing/${id}`);

    return response.data;
  },
};

export default practicePricingService;
