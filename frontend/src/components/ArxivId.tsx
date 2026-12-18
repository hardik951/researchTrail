import { useState } from 'react'
import { Check, Copy, ExternalLink } from 'lucide-react'
import { useToast } from './Toast'

export default function ArxivId({ id }: { id: string }) {
  const [copied, setCopied] = useState(false)
  const toast = useToast()

  async function copy() {
    await navigator.clipboard.writeText(id)
    setCopied(true)
    toast(`Copied ${id}`)
    setTimeout(() => setCopied(false), 1200)
  }

  return (
    <span className="inline-flex items-center gap-1 text-xs">
      <a
        href={`https://arxiv.org/abs/${id}`}
        target="_blank"
        rel="noreferrer"
        className="inline-flex items-center gap-1 rounded-md bg-indigo-50 px-1.5 py-0.5 font-medium text-accent transition-colors hover:bg-indigo-100"
      >
        arXiv:{id} <ExternalLink size={11} />
      </a>
      <button onClick={copy} aria-label="Copy arXiv ID" className="rounded p-1 text-slate-400 transition-colors hover:bg-slate-100">
        {copied ? <Check size={12} className="text-emerald-600" /> : <Copy size={12} />}
      </button>
    </span>
  )
}
