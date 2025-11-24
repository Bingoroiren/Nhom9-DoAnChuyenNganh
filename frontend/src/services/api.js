const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api'

class ApiError extends Error {
  constructor(message, status) {
    super(message)
    this.status = status
    this.name = 'ApiError'
  }
}

async function handleResponse(response) {
  if (!response.ok) {
    const error = await response.json().catch(() => ({ detail: 'Unknown error' }))
    throw new ApiError(error.detail || 'Request failed', response.status)
  }
  return response.json()
}

// Chat API
export async function sendChatMessage(message, history = []) {
  const response = await fetch(`${API_BASE_URL}/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message, history })
  })
  return handleResponse(response)
}

// Training API
export async function trainModel(file) {
  const formData = new FormData()
  formData.append('file', file)
  
  const response = await fetch(`${API_BASE_URL}/train`, {
    method: 'POST',
    body: formData
  })
  return handleResponse(response)
}

// Prediction API
export async function predict(data) {
  const response = await fetch(`${API_BASE_URL}/predict`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  })
  return handleResponse(response)
}

export async function getTopProducts(days = 7) {
  const response = await fetch(`${API_BASE_URL}/predict/top-products?days=${days}`, {
    method: 'POST'
  })
  return handleResponse(response)
}

// Upload API
export async function uploadFile(file) {
  const formData = new FormData()
  formData.append('file', file)
  
  const response = await fetch(`${API_BASE_URL}/upload`, {
    method: 'POST',
    body: formData
  })
  return handleResponse(response)
}

// Model status
export async function getModelStatus() {
  const response = await fetch(`${API_BASE_URL}/model-status`)
  return handleResponse(response)
}