import { useMemo, useState } from 'react'
import type { ResearchRecord } from '../types'
import { parseAnswer } from '../lib/parseAnswer'
import { buildRows, type PaperRow } from '../lib/papers'
import { saved } from '../lib/storage'
import ResearchSummary from './ResearchSummary'
import VerificationPanel from './VerificationPanel'
import ComparisonTable from './ComparisonTable'
import EvidenceDrawer from './EvidenceDrawer'
import ArxivId from './ArxivId'
import { useToast } from './Toast'

export default function ResultsView({ record }: { record: ResearchRecord }) {
  const { question, result } = record
  const toast = useToast()
  const rows = useMemo(() => buildRows(result), [result])
  const [active, setActive] = useState<PaperRow | null>(null)
  const [isSaved, setIsSaved] = useState(() => saved.list().some((r) => r.id === record.id))
  const hasTable = rows.some((r) => r.inTable)

  function toggleSave() {
    if (isSaved) {
      saved.remove(record.id)
      setIsSaved(false)
      toast('Removed from saved research')
    } else if (saved.add(record)) {
      setIsSaved(true)
      toast('Saved. Find it under Saved research')
    } else {
      toast('Could not save: browser storage is full', 'error')
    }
  }

  return (
    <div className="space-y-6">
      <ResearchSummary
        question={question}
        summary={parseAnswer(result.answer).summary}
        paperCount={result.retrieved.length}
        isSaved={isSaved}
        onToggleSave={toggleSave}
      />
      <VerificationPanel result={result} rows={rows} />
      {hasTable ? (
        <ComparisonTable rows={rows} onOpen={setActive} />
      ) : (
        <section className="rounded-xl border border-slate-200 bg-white p-5">
          <h3 className="text-sm font-semibold text-navy">No comparison table</h3>
          <p className="mt-1 text-sm text-slate-500">The model found no relevant abstracts. These are the papers the search returned:</p>
          <ul className="mt-3 space-y-2">
            {rows.map((r) => (
              <li key={r.id} className="text-sm text-slate-700">
                {r.title} <ArxivId id={r.id} />
              </li>
            ))}
          </ul>
        </section>
      )}
      <EvidenceDrawer row={active} onClose={() => setActive(null)} />
    </div>
  )
}
