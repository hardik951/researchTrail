import { useEffect, type ReactNode } from 'react'
import { X } from 'lucide-react'
import type { PaperRow, QuoteStatus } from '../lib/papers'
import ArxivId from './ArxivId'
import MatchBadge from './MatchBadge'
import VerifyBadge, { type VStatus } from './VerifyBadge'

const quoteView: Record<QuoteStatus['status'], { s: VStatus; label: string }> = {
  verified: { s: 'ok', label: 'Quote found in this abstract' },
  elsewhere: { s: 'warn', label: "Quote found only in a different paper's abstract" },
  failed: { s: 'fail', label: 'Quote not found in any retrieved abstract' },
  unchecked: { s: 'warn', label: 'Quote was not checked' },
}

const DASH = /[\u2010-\u2015\u2212-]/
const esc = (c: string) => c.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

function toRegex(q: string) {
  const words = q.trim().replace(/[.\u2026]+$/, '').split(/\s+/)
  const pattern = words
    .map((w) => [...w].map((c) => (DASH.test(c) ? '[\\u2010-\\u2015\\u2212-]' : esc(c))).join(''))
    .join('\\s+')
  return new RegExp(pattern, 'i')
}

function Highlighted({ text, quotes }: { text: string; quotes: string[] }) {
  const ranges: [number, number][] = []
  for (const q of quotes) {
    const m = toRegex(q).exec(text)
    if (m) ranges.push([m.index, m.index + m[0].length])
  }
  ranges.sort((a, b) => a[0] - b[0])
  const merged: [number, number][] = []
  for (const r of ranges) {
    const last = merged[merged.length - 1]
    if (last && r[0] <= last[1]) last[1] = Math.max(last[1], r[1])
    else merged.push([r[0], r[1]])
  }
  const out: ReactNode[] = []
  let pos = 0
  merged.forEach(([s, e], i) => {
    out.push(text.slice(pos, s))
    out.push(<mark key={i} className="rounded bg-emerald-100 px-0.5 text-emerald-900">{text.slice(s, e)}</mark>)
    pos = e
  })
  out.push(text.slice(pos))
  return <p className="text-sm leading-7 text-slate-700">{out}</p>
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="mt-6">
      <h3 className="mb-2 text-sm font-semibold text-navy">{title}</h3>
      {children}
    </div>
  )
}

type Props = { row: PaperRow | null; onClose: () => void }

export default function EvidenceDrawer({ row, onClose }: Props) {
  useEffect(() => {
    if (!row) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [row, onClose])

  if (!row) return null
  const verified = row.quotes.filter((q) => q.status === 'verified').map((q) => q.text)

  return (
    <div className="fixed inset-0 z-50">
      <div className="absolute inset-0 bg-black/30" onClick={onClose} />
      <aside className="slide-in absolute inset-y-0 right-0 flex w-full flex-col bg-white shadow-xl md:w-[520px]">
        <div className="flex items-start justify-between gap-3 border-b border-slate-200 p-5">
          <div className="min-w-0">
            <h2 className="text-lg font-semibold leading-snug text-navy">{row.title}</h2>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <ArxivId id={row.id} />
              <span className="text-xs text-slate-500">{row.year} &middot; rank #{row.rank}</span>
            </div>
          </div>
          <button onClick={onClose} aria-label="Close" className="rounded-md p-1.5 text-slate-500 transition-colors hover:bg-slate-100">
            <X size={18} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          <Section title="Verification">
            <div className="space-y-2">
              {row.inTable ? (
                <VerifyBadge status="ok">arXiv ID is cited in the answer table and was among the retrieved papers.</VerifyBadge>
              ) : (
                <VerifyBadge status="warn">This paper was retrieved, but the model left it out of its table.</VerifyBadge>
              )}
              {row.quotes.length === 0 && (
                <VerifyBadge status="warn">No quoted text for this paper, so there is nothing to verify.</VerifyBadge>
              )}
              {row.quotes.map((q) => (
                <div key={q.text}>
                  <VerifyBadge status={quoteView[q.status].s}>{quoteView[q.status].label}</VerifyBadge>
                  <p className="mt-1 px-1 text-sm italic text-slate-600">&ldquo;{q.text}&rdquo;</p>
                </div>
              ))}
              <VerifyBadge status="warn">Claim interpretation below is the model's reading. The code does not check it.</VerifyBadge>
            </div>
          </Section>

          <Section title="Model interpretation (not verified)">
            <dl className="space-y-3 text-sm">
              <div><dt className="text-slate-500">Match</dt><dd className="mt-1"><MatchBadge value={row.match} />{row.matchNote && <span className="ml-2 text-slate-700">{row.matchNote}</span>}</dd></div>
              <div><dt className="text-slate-500">Methodology</dt><dd className="text-slate-700">{row.method || '\u2014'}</dd></div>
              <div><dt className="text-slate-500">Dataset or setting</dt><dd className="text-slate-700">{row.setting || '\u2014'}</dd></div>
              <div><dt className="text-slate-500">Claimed result</dt><dd className="text-slate-700">{row.claim || '\u2014'}</dd></div>
            </dl>
          </Section>

          <Section title="Abstract">
            <Highlighted text={row.abstract} quotes={verified} />
            {verified.length > 0 && <p className="mt-2 text-xs text-slate-500">Highlighted text is a verified quote.</p>}
          </Section>
        </div>
      </aside>
    </div>
  )
}
