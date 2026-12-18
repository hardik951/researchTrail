import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Bookmark, History } from 'lucide-react'
import { history, saved } from '../lib/storage'
import type { ResearchRecord } from '../types'
import RecordCard from '../components/RecordCard'
import EmptyState from '../components/EmptyState'
import { useToast } from '../components/Toast'

const config = {
  history: {
    title: 'Research history',
    subtitle: 'Your latest 50 searches, stored in this browser only.',
    store: history,
    deleteLabel: 'Delete from history',
    removed: 'Removed from history',
    icon: <History size={22} />,
    emptyTitle: 'No research yet',
    emptyText: 'Run a search and it will appear here.',
  },
  saved: {
    title: 'Saved research',
    subtitle: 'Results you chose to keep, stored in this browser only.',
    store: saved,
    deleteLabel: 'Remove from saved',
    removed: 'Removed from saved research',
    icon: <Bookmark size={22} />,
    emptyTitle: 'Nothing saved yet',
    emptyText: 'Use the Save button on a result and it will be kept here.',
  },
}

export default function RecordsPage({ kind }: { kind: 'history' | 'saved' }) {
  const c = config[kind]
  const [items, setItems] = useState(() => c.store.list())
  const navigate = useNavigate()
  const toast = useToast()

  const open = (r: ResearchRecord) => navigate('/research', { state: { record: r } })
  const remove = (r: ResearchRecord) => {
    c.store.remove(r.id)
    setItems(c.store.list())
    toast(c.removed)
  }

  return (
    <div className="mx-auto max-w-4xl px-5 py-10 md:px-8">
      <h1 className="text-3xl font-semibold tracking-tight text-navy">{c.title}</h1>
      <p className="mt-2 text-slate-500">{c.subtitle}</p>
      <div className="mt-6 space-y-3">
        {items.length === 0 ? (
          <EmptyState
            icon={c.icon}
            title={c.emptyTitle}
            text={c.emptyText}
            action={
              <Link to="/research" className="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white transition hover:opacity-90">
                Start a search
              </Link>
            }
          />
        ) : (
          items.map((r) => <RecordCard key={r.id} record={r} onOpen={open} onDelete={remove} deleteLabel={c.deleteLabel} />)
        )}
      </div>
    </div>
  )
}
