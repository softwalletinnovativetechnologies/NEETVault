import api from "./api";

export const submitUPSCAnswer = async (data) => {
  const response = await api.post("/upsc/answers/submit", data);
  return response.data;
};

export const getMyUPSCAnswers = async () => {
  const response = await api.get("/upsc/answers/my-answers");
  return response.data;
};

export const evaluateUPSCAnswer = async (data) => {
  const response = await api.post("/upsc/evaluations/evaluate", data);
  return response.data;
};

export const getEvaluationByAnswerId = async (answerId) => {
  const response = await api.get(`/upsc/evaluations/${answerId}`);
  return response.data;
};

export const getPendingEvaluations = async () => {
  const response = await api.get("/upsc/admin/pending");
  return response.data;
};

export const getEvaluatedAnswers = async () => {
  const response = await api.get("/upsc/admin/evaluated");
  return response.data;
};

export const requestAIFeedback = async (data) => {
  const response = await api.post("/upsc/ai/generate-feedback", data);
  return response.data;
};

export const getCurrentAffairs = async (category) => {
  const response = await api.get("/current-affairs", { params: { category } });
  return response.data;
};

export const createCurrentAffairs = async (data) => {
  const response = await api.post("/current-affairs", data);
  return response.data;
};
