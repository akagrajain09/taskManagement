import axios from 'axios'

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000',
})

// Attach JWT token to every request
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// Auth
export const registerUser = (data) => API.post('/api/v1/auth/register', data)
export const loginUser = (data) => API.post('/api/v1/auth/login', data)
export const getMe = () => API.get('/api/v1/auth/me')

// Tasks
export const getTasks = (params) => API.get('/api/v1/tasks', { params })
export const getAllTasks = () => API.get('/api/v1/tasks/all')
export const createTask = (data) => API.post('/api/v1/tasks', data)
export const updateTask = (id, data) => API.put(`/api/v1/tasks/${id}`, data)
export const deleteTask = (id) => API.delete(`/api/v1/tasks/${id}`)

// Users (admin)
export const getAllUsers = () => API.get('/api/v1/users')
export const deleteUser = (id) => API.delete(`/api/v1/users/${id}`)
export const updateUserRole = (id, data) => API.put(`/api/v1/users/${id}`, data)

export default API
