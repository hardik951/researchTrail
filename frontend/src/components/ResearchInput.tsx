import { Loader2, Search } from 'lucide-react'
import { EXAMPLES } from '../lib/examples'

type Props = {
  value: string
  onChange: (v: string) => void
  onSubmit: () => void
  onPick: (q: string) => void
  busy: boolean
}

export default function ResearchInput({ value, onChange, onSubmit, onPick, busy }: Props) {
  const disabled = busy || value.trim().length < 3
  return (
    <div className="mt-6">
      <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-sm transition focus-within:border-accent focus-within:ring-4 focus-within:ring-indigo-100">
        <textarea
          value={value}
          rows={3}
          maxLength={500}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault()
              if (!disabled) onSubmit()
            }
          }}
          placeholder="e.g. How do agents explore with sparse rewards?"
          className="w-full resize-none bg-transparent p-1 text-base text-slate-800 placeholder:text-slate-400 focus:outline-none"
        />
        <div className="flex items-center justify-between pt-2">
          <span className="text-xs text-slate-400">Enter to search. Shift+Enter for a new line.</span>
          <button
            onClick={onSubmit}
            disabled={disabled}
            className="inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {busy ? <Loader2 size={16} className="animate-spin" /> : <Search size={16} />}
            {busy ? 'Searching' : 'Search'}
          </button>
        </div>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {EXAMPLES.map((x) => (
          <button
            key={x}
            disabled={busy}
            onClick={() => onPick(x)}
            className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-left text-sm text-slate-600 transition hover:border-accent hover:text-accent disabled:opacity-50"
          >
            {x}
          </button>
        ))}
      </div>
    </div>
  )
}
