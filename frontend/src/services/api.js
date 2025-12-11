const API_BASE_URL = import.meta.env.VITE_API_URL || '/api'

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

export async function batchPredict(modelId, predictions) {
  const response = await fetch(`${API_BASE_URL}/predict/batch`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ model_id: modelId, predictions })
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

// Model Management APIs
export async function getModelStatus(modelId) {
  const response = await fetch(`${API_BASE_URL}/model-status/${modelId}`)
  return handleResponse(response)
}

export async function getModelInfo(modelId) {
  const response = await fetch(`${API_BASE_URL}/model-info/${modelId}`)
  return handleResponse(response)
}

export async function listAllModels() {
  const response = await fetch(`${API_BASE_URL}/models/list`)
  return handleResponse(response)
}

export async function deleteModel(modelId) {
  const response = await fetch(`${API_BASE_URL}/models/${modelId}`, {
    method: 'DELETE'
  })
  return handleResponse(response)
}

export async function compareModels(modelIds) {
  const idsString = Array.isArray(modelIds) ? modelIds.join(',') : modelIds
  const response = await fetch(`${API_BASE_URL}/models/compare?model_ids=${idsString}`)
  return handleResponse(response)
}

export async function getModelSummary(modelId) {
  const response = await fetch(`${API_BASE_URL}/models/${modelId}/summary`)
  return handleResponse(response)
}