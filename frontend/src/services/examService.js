import api from "./api";

export const getExams = () => api.get("/exams");
export const getAllExams = () => api.get("/exams");
export const enrollInExam = (examId) => api.post("/student/exams/enroll", { examId });
export const getEnrolledExams = () => api.get("/student/exams/enrolled");
export const setActiveExam = (examId) => api.post("/student/exams/set-active", { examId });
