import axios from "axios";

const BASE_URL = import.meta.env.VITE_API_BASE_URL || "https://ai-powered-aptitude-learning-app.onrender.com/";

const client = axios.create({ baseURL: BASE_URL });

// Attach the JWT (if present) to every request.
client.interceptors.request.use((config) => {
  const token = localStorage.getItem("vertex_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Normalize errors so callers can just read `error.message`.
client.interceptors.response.use(
  (res) => res,
  (err) => {
    const status = err?.response?.status;
    let data = err?.response?.data;

    // express-rate-limit sometimes sends its message as raw text rather than JSON,
    // so `data` can be a string here instead of an object.
    if (typeof data === "string") {
      try {
        data = JSON.parse(data);
      } catch {
        // leave as string
      }
    }

    let message =
      (data && typeof data === "object" && (data.message || data.error)) ||
      (typeof data === "string" && data) ||
      (Array.isArray(data?.details) && data.details.join("; ")) ||
      data?.details ||
      err.message ||
      "Something went wrong";

    if (status === 429 && (!data || (!data.message && !data.error))) {
      // No usable body from the server — fall back to a message that matches
      // which limiter is more likely to have fired for this request.
      const isAiRoute = /\/ai\//.test(err?.config?.url || "");
      message = isAiRoute
        ? "You've hit the AI generation limit for this hour. Please try again later."
        : "Too many requests right now. Please wait a few minutes and try again.";
    }

    return Promise.reject({ ...err, message });
  }
);

export default client;

/* ---------------- Auth ---------------- */
export const authApi = {
  signup: (payload) => client.post("/auth/signup", payload).then((r) => r.data),
  login: (payload) => client.post("/auth/login", payload).then((r) => r.data),
  forgotPassword: (email) => client.post("/auth/forgot-password", { email }).then((r) => r.data),
  resetPassword: (payload) => client.post("/auth/reset-password", payload).then((r) => r.data),
};

/* ---------------- Users ---------------- */
export const userApi = {
  me: () => client.get("/users/me").then((r) => r.data),
  updateOnboarding: (payload) => client.patch("/users/onboarding", payload).then((r) => r.data),
  updateProfile: (payload) => client.patch("/users/me", payload).then((r) => r.data),
  changePassword: (payload) => client.patch("/users/me/password", payload).then((r) => r.data),
  list: (role) => client.get("/users", { params: role ? { role } : {} }).then((r) => r.data),
  promote: (id) => client.patch(`/users/${id}/promote`).then((r) => r.data),
  demote: (id) => client.patch(`/users/${id}/demote`).then((r) => r.data),
};

/* ---------------- Topics & Subtopics ---------------- */
export const topicApi = {
  list: () => client.get("/topics").then((r) => r.data),
  create: (payload) => client.post("/topics", payload).then((r) => r.data),
  update: (topicId, payload) => client.patch(`/topics/${topicId}`, payload).then((r) => r.data),
  remove: (topicId) => client.delete(`/topics/${topicId}`).then((r) => r.data),
  listSubtopics: (topicId) => client.get(`/topics/${topicId}/subtopics`).then((r) => r.data),
  createSubtopic: (topicId, payload) =>
    client.post(`/topics/${topicId}/subtopics`, payload).then((r) => r.data),
  updateSubtopic: (topicId, subtopicId, payload) =>
    client.patch(`/topics/${topicId}/subtopics/${subtopicId}`, payload).then((r) => r.data),
  removeSubtopic: (topicId, subtopicId) =>
    client.delete(`/topics/${topicId}/subtopics/${subtopicId}`).then((r) => r.data),
};

/* ---------------- Questions ---------------- */
export const questionApi = {
  listApproved: () => client.get("/questions").then((r) => r.data),
  listDrafts: () => client.get("/questions/drafts").then((r) => r.data),
  approve: (id) => client.patch(`/questions/${id}/approve`).then((r) => r.data),
  reject: (id) => client.patch(`/questions/${id}/reject`).then((r) => r.data),
  remove: (id) => client.delete(`/questions/${id}`).then((r) => r.data),
};

/* ---------------- AI ---------------- */
export const aiApi = {
  generateQuestion: (payload) => client.post("/ai/generate-question", payload).then((r) => r.data),
  evaluateAnswer: (payload) => client.post("/ai/evaluate-answer", payload).then((r) => r.data),
};

/* ---------------- Attempts ---------------- */
export const attemptApi = {
  submit: (payload) => client.post("/attempts", payload).then((r) => r.data),
  history: (limit) => client.get("/attempts/history", { params: limit ? { limit } : {} }).then((r) => r.data),
};

/* ---------------- Recommendations ---------------- */
export const recommendationApi = {
  next: () => client.get("/recommendations/next").then((r) => r.data),
  studyPlan: () => client.get("/recommendations/study-plan").then((r) => r.data),
};

/* ---------------- Analytics ---------------- */
export const analyticsApi = {
  accuracy: () => client.get("/analytics/student/accuracy").then((r) => r.data),
  topics: () => client.get("/analytics/student/topics").then((r) => r.data),
  weakSubtopics: () => client.get("/analytics/student/weak-subtopics").then((r) => r.data),
  time: () => client.get("/analytics/student/time").then((r) => r.data),
  progress: () => client.get("/analytics/student/progress").then((r) => r.data),
  insights: () => client.get("/analytics/student/insights").then((r) => r.data),
  leaderboard: () => client.get("/analytics/leaderboard").then((r) => r.data),
  adminOverview: () => client.get("/analytics/admin/overview").then((r) => r.data),
  adminStudents: () => client.get("/analytics/admin/students").then((r) => r.data),
  adminTopics: () => client.get("/analytics/admin/topics").then((r) => r.data),
  adminQuestions: () => client.get("/analytics/admin/questions").then((r) => r.data),
};

/* ---------------- Admin (AI audit logs) ---------------- */
export const adminApi = {
  aiLogs: (params) => client.get("/admin/ai-logs", { params }).then((r) => r.data),
};
