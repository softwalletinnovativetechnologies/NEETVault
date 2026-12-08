import api from "./api";

const studyPlannerService = {
  getTasks: async (params) => {
    const res = await api.get("/study-planner/tasks", { params });
    return res.data;
  },

  createTask: async (data) => {
    const res = await api.post("/study-planner/tasks", data);
    return res.data;
  },

  updateTask: async (id, data) => {
    const res = await api.patch(`/study-planner/tasks/${id}`, data);
    return res.data;
  },

  deleteTask: async (id) => {
    const res = await api.delete(`/study-planner/tasks/${id}`);
    return res.data;
  },

  rescheduleTask: async (id, data) => {
    const res = await api.post(`/study-planner/tasks/${id}/reschedule`, data);
    return res.data;
  },

  getNotes: async (params) => {
    const res = await api.get("/study-planner/notes", { params });
    return res.data;
  },

  createNote: async (data) => {
    const res = await api.post("/study-planner/notes", data);
    return res.data;
  },

  updateNote: async (id, data) => {
    const res = await api.patch(`/study-planner/notes/${id}`, data);
    return res.data;
  },

  deleteNote: async (id) => {
    const res = await api.delete(`/study-planner/notes/${id}`);
    return res.data;
  },

  getPlannerSummary: async () => {
    const res = await api.get("/study-planner/summary");
    return res.data;
  },
};

export default studyPlannerService;
