import { ArrowRight, Trash2 } from 'lucide-react'
import type { ResearchRecord } from '../types'
import { statusOf } from '../lib/status'

const tones = {
  ok: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  warn: 'border-amber-200 bg-amber-50 text-amber-800',
  fail: 'border-red-200 bg-red-50 text-red-800',
}

type Props = {
  record: ResearchRecord
  onOpen: (r: ResearchRecord) => void
  onDelete: (r: ResearchRecord) => void
  deleteLabel: string
}

export default function RecordCard({ record, onOpen, onDelete, deleteLabel }: Props) {
  const st = statusOf(record.result)
  return (
    <article className="flex items-start gap-4 rounded-xl border border-slate-200 bg-white p-4 transition-colors hover:border-slate-300">
      <div className="min-w-0 flex-1">
        <h3 className="line-clamp-2 font-medium text-navy">{record.question}</h3>
        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-slate-500">
          <span>{new Date(record.createdAt).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })}</span>
          <span>{record.result.retrieved.length} papers</span>
          <span className={`rounded-full border px-2 py-0.5 text-xs font-medium ${tones[st.tone]}`}>{st.label}</span>
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-1">
        <button
          onClick={() => onOpen(record)}
          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-sm text-slate-700 transition-colors hover:bg-slate-50"
        >
          Open <ArrowRight size={14} />
        </button>
        <button
          onClick={() => onDelete(record)}
          aria-label={deleteLabel}
          title={deleteLabel}
          className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600"
        >
          <Trash2 size={16} />
        </button>
      </div>
    </article>
  )
}
