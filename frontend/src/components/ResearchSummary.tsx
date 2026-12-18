import { useState } from 'react'
import Markdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { Bookmark, BookmarkCheck, Check, Copy } from 'lucide-react'
import { linkIds } from '../lib/format'
import { useToast } from './Toast'

type Props = { question: string; summary: string; paperCount: number; isSaved: boolean; onToggleSave: () => void }

const btn = 'inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-sm text-slate-600 transition-colors hover:bg-slate-50'

export default function ResearchSummary({ question, summary, paperCount, isSaved, onToggleSave }: Props) {
  const [copied, setCopied] = useState(false)
  const toast = useToast()

  async function copy() {
    await navigator.clipboard.writeText(summary)
    setCopied(true)
    toast('Summary copied')
    setTimeout(() => setCopied(false), 1500)
  }

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-sm font-medium text-slate-500">Research overview</p>
          <h2 className="mt-1 text-lg font-semibold text-navy">{question}</h2>
          <p className="mt-1 text-sm text-slate-500">{paperCount} papers retrieved</p>
        </div>
        <div className="flex shrink-0 gap-2">
          <button onClick={onToggleSave} className={btn}>
            {isSaved ? <BookmarkCheck size={14} className="text-accent" /> : <Bookmark size={14} />}
            {isSaved ? 'Saved' : 'Save'}
          </button>
          <button onClick={copy} className={btn}>
            {copied ? <Check size={14} className="text-emerald-600" /> : <Copy size={14} />}
            {copied ? 'Copied' : 'Copy summary'}
          </button>
        </div>
      </div>
      <div className="prose-rt mt-5 text-[15px] text-slate-700">
        <Markdown
          remarkPlugins={[remarkGfm]}
          components={{ a: ({ node: _node, ...p }) => <a {...p} target="_blank" rel="noreferrer" /> }}
        >
          {linkIds(summary || 'No summary was returned.')}
        </Markdown>
      </div>
    </section>
  )
}
