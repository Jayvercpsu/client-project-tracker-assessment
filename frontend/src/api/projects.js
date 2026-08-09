import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  headers: { Accept: 'application/json' },
})

export async function getProjects(params = {}) {
  const { data } = await api.get('/projects', { params })
  return data.data
}

export async function getProject(id) {
  const { data } = await api.get(`/projects/${id}`)
  return data.data
}

export async function createProject(payload) {
  const { data } = await api.post('/projects', payload)
  return data.data
}

export async function updateProject(id, payload) {
  const { data } = await api.put(`/projects/${id}`, payload)
  return data.data
}

export async function deleteProject(id) {
  await api.delete(`/projects/${id}`)
}