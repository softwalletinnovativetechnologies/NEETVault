import api from "./api";

export const getMockTests = () => api.get("/mock-tests");
export const createMockTest = (data) => api.post("/mock-tests/create", data);
export const updateMockTest = (mockTestId, data) => api.put(`/mock-tests/${mockTestId}`, data);
export const deleteMockTest = (mockTestId) => api.delete(`/mock-tests/${mockTestId}`);
export const startMockTest = (mockTestId, retake = false) => api.post(`/mock-tests/${mockTestId}/start${retake ? '?retake=true' : ''}`);
export const submitMockTest = (mockTestId, data) => api.post(`/mock-tests/${mockTestId}/submit`, data);
