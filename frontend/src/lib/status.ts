import type { AskResponse } from '../types'
import { parseAnswer } from './parseAnswer'

export function statusOf(r: AskResponse): { label: string; tone: 'ok' | 'warn' | 'fail' } {
  if (parseAnswer(r.answer).rows.length === 0) return { label: 'No relevant papers', tone: 'warn' }
  if (r.bad_cited > 0 || r.bad_quotes > 0) return { label: 'Checks failed', tone: 'fail' }
  return { label: 'Checks passed', tone: 'ok' }
}
