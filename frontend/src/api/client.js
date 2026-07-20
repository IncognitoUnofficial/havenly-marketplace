function getCookie(name) {
  const match = document.cookie.match(new RegExp('(^| )' + name + '=([^;]+)'))
  return match ? decodeURIComponent(match[2]) : null
}

export class ApiError extends Error {
  constructor(status, data) {
    super((data && (data.detail || data.non_field_errors?.[0])) || `Request failed (${status})`)
    this.status = status
    this.data = data
  }
}

async function request(path, { method = 'GET', body, isForm = false } = {}) {
  const headers = {}
  if (!isForm) headers['Content-Type'] = 'application/json'
  if (method !== 'GET') {
    const csrftoken = getCookie('csrftoken')
    if (csrftoken) headers['X-CSRFToken'] = csrftoken
  }

  const res = await fetch(`/api${path}`, {
    method,
    headers,
    credentials: 'include',
    body: body == null ? undefined : isForm ? body : JSON.stringify(body),
  })

  if (res.status === 204) return null

  const contentType = res.headers.get('content-type') || ''
  const data = contentType.includes('application/json') ? await res.json() : null

  if (!res.ok) throw new ApiError(res.status, data)
  return data
}

export const api = {
  get: (path) => request(path),
  post: (path, body, opts) => request(path, { method: 'POST', body, ...opts }),
  patch: (path, body) => request(path, { method: 'PATCH', body }),
  delete: (path) => request(path, { method: 'DELETE' }),
}

// Ensures a csrftoken cookie exists before the first unsafe request — Django
// only sets it when something calls get_token(), which /api/auth/csrf does.
export async function ensureCsrfCookie() {
  if (!getCookie('csrftoken')) {
    await fetch('/api/auth/csrf', { credentials: 'include' })
  }
}
