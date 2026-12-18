import type { AskResponse } from '../types'
import type { PaperRow } from '../lib/papers'
import VerifyBadge from './VerifyBadge'

export default function VerificationPanel({ result, rows }: { result: AskResponse; rows: PaperRow[] }) {
  const missing = rows.filter((r) => !r.inTable).length
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-4">
      <h3 className="text-sm font-semibold text-navy">Citation verification</h3>
      <div className="mt-3 grid gap-3 md:grid-cols-3">
        {result.cited === 0 ? (
          <VerifyBadge status="warn">No arXiv ids were cited in the answer.</VerifyBadge>
        ) : result.bad_cited === 0 ? (
          <VerifyBadge status="ok">{result.cited} ids cited, all among the retrieved papers.</VerifyBadge>
        ) : (
          <VerifyBadge status="fail">
            {result.bad_cited} of {result.cited} cited ids were not retrieved: {result.bad_ids.join(', ')}.
          </VerifyBadge>
        )}
        {result.quotes === 0 ? (
          <VerifyBadge status="warn">The answer has no quoted text to check.</VerifyBadge>
        ) : result.bad_quotes === 0 ? (
          <VerifyBadge status="ok">{result.quotes} quotes found in the retrieved abstracts.</VerifyBadge>
        ) : (
          <VerifyBadge status="fail">{result.bad_quotes} of {result.quotes} quotes were not found in any retrieved abstract.</VerifyBadge>
        )}
        <VerifyBadge status="warn">Match labels and the summary are the model's reading. The code does not check them.</VerifyBadge>
      </div>
      {missing > 0 && rows.some((r) => r.inTable) && (
        <div className="mt-3">
          <VerifyBadge status="warn">{missing} retrieved papers have no row in the model's table.</VerifyBadge>
        </div>
      )}
    </section>
  )
}
