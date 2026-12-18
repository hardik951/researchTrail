import type { AskResponse } from '../types'

export const API = import.meta.env.VITE_API_URL ?? 'http://127.0.0.1:8000'

export class ApiError extends Error {}

export async function ask(question: string): Promise<AskResponse> {
  let r: Response
  try {
    r = await fetch(`${API}/ask`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question }),
    })
  } catch {
    throw new ApiError('Cannot reach the API. Is uvicorn running on port 8000?')
  }
  const d = await r.json().catch(() => ({}))
  if (!r.ok) throw new ApiError(typeof d.detail === 'string' ? d.detail : 'The question must be 3 to 500 characters.')
  return d as AskResponse
}
