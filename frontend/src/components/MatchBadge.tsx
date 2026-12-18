import type { Match } from '../lib/papers'

const styles: Record<Match, string> = {
  yes: 'border-indigo-200 bg-indigo-50 text-indigo-700',
  partly: 'border-slate-200 bg-slate-100 text-slate-700',
  no: 'border-slate-200 bg-white text-slate-500',
  unknown: 'border-dashed border-slate-300 bg-white text-slate-500',
}
const labels: Record<Match, string> = { yes: 'Matches', partly: 'Partly', no: 'Off topic', unknown: 'Not in table' }

export default function MatchBadge({ value }: { value: Match }) {
  return (
    <span
      title="The model's judgment of how well the abstract fits the question. Not verified by code."
      className={`inline-block rounded-full border px-2 py-0.5 text-xs font-medium ${styles[value]}`}
    >
      {labels[value]}
    </span>
  )
}
