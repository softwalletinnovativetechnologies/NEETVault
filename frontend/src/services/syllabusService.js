import api from "./api";

export const syllabusService = {
  // Admin CRUD for Subjects
  getSubjects: async (params) => {
    const response = await api.get("/subjects", { params });
    return response.data;
  },
  createSubject: async (data) => {
    const response = await api.post("/subjects", data);
    return response.data;
  },
  updateSubject: async (id, data) => {
    const response = await api.put(`/subjects/${id}`, data);
    return response.data;
  },
  deleteSubject: async (id) => {
    const response = await api.delete(`/subjects/${id}`);
    return response.data;
  },

  // Admin CRUD for Chapters
  getChapters: async (params) => {
    const response = await api.get("/chapters", { params });
    return response.data;
  },
  createChapter: async (data) => {
    const response = await api.post("/chapters", data);
    return response.data;
  },
  updateChapter: async (id, data) => {
    const response = await api.put(`/chapters/${id}`, data);
    return response.data;
  },
  deleteChapter: async (id) => {
    const response = await api.delete(`/chapters/${id}`);
    return response.data;
  },

  // Admin CRUD for Topics
  getTopics: async (params) => {
    const response = await api.get("/topics", { params });
    return response.data;
  },
  createTopic: async (data) => {
    const response = await api.post("/topics", data);
    return response.data;
  },
  updateTopic: async (id, data) => {
    const response = await api.put(`/topics/${id}`, data);
    return response.data;
  },
  deleteTopic: async (id) => {
    const response = await api.delete(`/topics/${id}`);
    return response.data;
  },

  // Student Syllabus & Progress
  getStudentSyllabus: async () => {
    const response = await api.get("/student/syllabus");
    return response.data;
  },
  toggleTopicProgress: async (topicId, isCompleted) => {
    const response = await api.post("/student/syllabus/progress", {
      topicId,
      isCompleted,
    });
    return response.data;
  },
};
