import type { AskResponse } from '../types'
import { parseAnswer } from './parseAnswer'

export type Match = 'yes' | 'partly' | 'no' | 'unknown'
export type QuoteStatus = { text: string; status: 'verified' | 'elsewhere' | 'failed' | 'unchecked' }

export type PaperRow = {
  id: string
  rank: number
  year: number
  title: string
  abstract: string
  inTable: boolean
  method: string
  setting: string
  claim: string
  match: Match
  matchScore: number
  matchNote: string
  quotes: QuoteStatus[]
  searchText: string
}

const CITE = /\[arXiv:\d{4}\.\d{4,5}\]/g
const QUOTE = /["\u201c]([^"\u201d]{8,}?)["\u201d]/g
const SCORE: Record<Match, number> = { yes: 2, partly: 1, no: 0, unknown: -1 }
const clean = (s = '') => s.replace(CITE, '').replace(/\s+/g, ' ').trim()

export function buildRows(result: AskResponse): PaperRow[] {
  const { header, rows } = parseAnswer(result.answer)
  const find = (...keys: string[]) => header.findIndex((h) => keys.some((k) => h.toLowerCase().includes(k)))
  const iMethod = find('method')
  const iSetting = find('dataset', 'setting')
  const iClaim = find('claim', 'result')
  const iMatch = find('match')
  const lookup = new Map(result.quote_list.map((q) => [q.text, q]))

  return result.retrieved.map((p) => {
    const row = rows.find((r) => r[0]?.includes(p.id)) ?? rows.find((r) => r.join(' ').includes(p.id))
    const cell = (i: number) => clean(row?.[i])
    const matchText = cell(iMatch)
    const word = matchText.toLowerCase()
    const match: Match = !row ? 'unknown' : word.startsWith('yes') ? 'yes' : word.startsWith('partly') ? 'partly' : word.startsWith('no') ? 'no' : 'unknown'
    const matchNote = match === 'unknown' ? matchText : matchText.replace(/^(yes|partly|no)\b[\s:,\-\u2013\u2014]*/i, '')

    const texts = [...new Set([...(row ? row.join(' ') : '').matchAll(QUOTE)].map((m) => m[1]))]
    const quotes: QuoteStatus[] = texts.map((text) => {
      const q = lookup.get(text)
      const status = !q ? 'unchecked' : q.paper_id === null ? 'failed' : q.paper_id === p.id ? 'verified' : 'elsewhere'
      return { text, status }
    })

    const method = cell(iMethod)
    const setting = cell(iSetting)
    const claim = cell(iClaim)
    return {
      id: p.id, rank: p.rank, year: p.year, title: p.title, abstract: p.abstract,
      inTable: !!row, method, setting, claim, match, matchScore: SCORE[match], matchNote, quotes,
      searchText: [p.title, p.id, method, setting, claim, matchNote].join(' ').toLowerCase(),
    }
  })
}
