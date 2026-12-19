const rawBase = import.meta.env.VITE_API_BASE_URL ?? '';
export const API_BASE_URL = rawBase.replace(/\/+$/, '');

export class ApiError extends Error {
  constructor(message, status = 500) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

async function requestJson(path, init) {
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), 30_000);

  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      ...init,
      signal: controller.signal,
    });

    const contentType = response.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) {
      if (!response.ok) {
        throw new ApiError(`Server responded with status ${response.status}`, response.status);
      }
      throw new ApiError('Unexpected non-JSON response from server', response.status);
    }

    const payload = await response.json();
    if (!response.ok || !payload.success) {
      throw new ApiError(payload.message || `Request failed (${response.status})`, response.status);
    }
    return payload.data;
  } catch (err) {
    if (err instanceof ApiError) {
      throw err;
    }
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new ApiError('Request timed out. The backend may be waking up or unreachable.', 504);
    }
    throw new ApiError('Unable to reach the backend API. Verify server connectivity.', 0);
  } finally {
    window.clearTimeout(timeoutId);
  }
}

export async function checkBackendHealth() {
  try {
    const response = await fetch(`${API_BASE_URL}/actuator/health`, {
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) return 'DOWN';
    const data = await response.json();
    return data.status === 'UP' ? 'UP' : 'DOWN';
  } catch {
    return 'DOWN';
  }
}

export function analyzeLogFile(file) {
  const formData = new FormData();
  formData.append('file', file);
  return requestJson('/api/logs/analyze', {
    method: 'POST',
    body: formData,
  });
}

export function analyzeLogText(fileName, content) {
  return requestJson('/api/logs/analyze-text', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ fileName, content }),
  });
}

export function analyzeSampleLog() {
  return requestJson('/api/logs/sample');
}

export function fetchHistoryPaged({ page, size, status, search }) {
  const query = new URLSearchParams({
    page: String(page),
    size: String(size),
  });
  if (status) query.set('status', status);
  if (search) query.set('search', search);
  return requestJson(`/api/logs/history/paged?${query.toString()}`);
}

export function fetchReportById(id) {
  return requestJson(`/api/logs/history/${id}`);
}

export function deleteReportById(id) {
  return requestJson(`/api/logs/history/${id}`, {
    method: 'DELETE',
  });
}

export function fetchDashboardStats() {
  return requestJson('/api/logs/stats');
}
