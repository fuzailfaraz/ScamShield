import { mockPredict } from './mock'
import { ApiError } from './errors'

const API = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '')
export const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true'

export { ApiError }

async function call(path, body, ms = 15000) {
  if (!navigator.onLine) throw new ApiError('offline')
  const ctl = new AbortController()
  const timer = setTimeout(() => ctl.abort(), ms)
  try {
    const res = await fetch(`${API}${path}`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: ctl.signal,
    })
    if (res.status === 429) throw new ApiError('rate')
    if (res.status === 422) throw new ApiError('invalid')
    if (!res.ok) throw new ApiError('server')
    return await res.json()
  } catch (e) {
    if (e instanceof ApiError) throw e
    if (e.name === 'AbortError') throw new ApiError('timeout')
    throw new ApiError(navigator.onLine ? 'server' : 'offline')
  } finally { clearTimeout(timer) }
}

export const predict = (text, ui_lang) => (USE_MOCK ? mockPredict(text, ui_lang) : call('/predict', { text, ui_lang }))
export const canReport = () => (USE_MOCK ? Promise.resolve(true)
  : fetch(`${API}/health`).then((r) => r.json()).then((j) => !!j.reporting).catch(() => false))
export const report = (text) => (USE_MOCK ? new Promise((r) => setTimeout(r, 400)) : call('/report', { text }))
