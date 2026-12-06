import api from "./api";

const upscPracticeService = {
  getSubjectPracticeCounts: async (paperCode) => {
    const response = await api.get("/upsc/practice/subject-counts", {
      params: { paperCode },
    });
    return response.data;
  },
  // ... other methods
};

export default upscPracticeService;
