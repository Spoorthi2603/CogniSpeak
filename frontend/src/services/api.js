import axios from "axios"

const BASE_URL = `http://${window.location.hostname}:8000`

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
  headers: { "Content-Type": "application/json" },
})

api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const message = error.response?.data?.detail || error.message || "An error occurred"
    console.error("[CogniSpeak API Error]", message)
    return Promise.reject(new Error(message))
  }
)

export const startSession = (userName) => api.post("/api/session/start", { user_name: userName })
export const endSession = (sessionId) => api.post(`/api/session/end/${sessionId}`)
export const getReport = (sessionId) => api.get(`/api/session/${sessionId}`)
export const getHistory = (userName) => api.get(`/api/history/${userName}`)
export const getProgress = (userName) => api.get(`/api/history/progress/${userName}`)
export const deleteSession = (sessionId) => api.delete(`/api/history/session/${sessionId}`)

// Tasks API
export const getDailyTasks = (userName) => api.get(`/api/tasks/daily/${userName}`)
export const completeTask = (userName, taskId, xpEarned) =>
  api.post("/api/tasks/complete", { user_name: userName, task_id: taskId, xp_earned: xpEarned })
export const getStreak = (userName) => api.get(`/api/tasks/streak/${userName}`)

export default api

