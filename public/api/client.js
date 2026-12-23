const API_BASE_URL = "/api/v1/tasks";

async function sendRequest(url, options = {}) {
  const response = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  // 204 No Content no trae cuerpo JSON
  if (response.status === 204) {
    return null;
  }

  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    const error = new Error(payload.error || `Error HTTP ${response.status}`);
    error.status = response.status;
    throw error;
  }

  return payload;
}

export async function getTasks() {
  return sendRequest(API_BASE_URL, { method: 'GET' });
}

export async function createTask(taskData) {
  return sendRequest(API_BASE_URL, {
    method: 'POST',
    body: JSON.stringify(taskData),
  });
}

export async function updateTask(id, taskData) {
  return sendRequest(`${API_BASE_URL}/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify(taskData),
  });
}

export async function removeTask(id) {
  return sendRequest(`${API_BASE_URL}/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}
