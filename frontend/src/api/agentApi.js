import axios from 'axios';

// --- PRODUCTION-READY API CONFIG ---
const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000';

export const startLearning = async (data) => {
  const response = await axios.post(`${API_BASE}/start-learning`, data);
  return response.data;
};

export const explainTopic = async (module_id, topic) => {
  const response = await axios.post(`${API_BASE}/explain-topic`, {
    module_id,
    topic
  });
  return response.data;
};

export const solveDoubt = async (module_id, question) => {
  const response = await axios.post(`${API_BASE}/ask-doubt`, {
    module_id,
    question
  });
  return response.data;
};

export const generateQuiz = async (module_id, num_questions = 5) => {
  const response = await axios.post(`${API_BASE}/generate-quiz`, {
    module_id,
    num_questions
  });
  return response.data;
};

export const getTopicBrief = async (topic) => {
  const response = await axios.post(`${API_BASE}/get-topic-brief`, { topic });
  return response.data;
};