import { useState } from 'react'
import { API } from '../lib/api'
import { history, saved } from '../lib/storage'
import { useToast } from '../components/Toast'

type Key = 'history' | 'saved'
const stores = { history, saved }
const labels: Record<Key, { name: string; done: string }> = {
  history: { name: 'Research history', done: 'History cleared' },
  saved: { name: 'Saved research', done: 'Saved research cleared' },
}

export default function SettingsPage() {
  const toast = useToast()
  const [counts, setCounts] = useState({ history: history.list().length, saved: saved.list().length })
  const [confirm, setConfirm] = useState<Key | null>(null)

  function clear(k: Key) {
    if (confirm !== k) {
      setConfirm(k)
      return
    }
    stores[k].clear()
    setCounts((c) => ({ ...c, [k]: 0 }))
    setConfirm(null)
    toast(labels[k].done)
  }

  return (
    <div className="mx-auto max-w-4xl px-5 py-10 md:px-8">
      <h1 className="text-3xl font-semibold tracking-tight text-navy">Settings</h1>

      <section className="mt-6 rounded-xl border border-slate-200 bg-white p-5">
        <h2 className="font-semibold text-navy">API address</h2>
        <p className="mt-1 text-sm text-slate-500">
          The frontend sends questions to this address. To change it, set <code>VITE_API_URL</code> and restart the dev server.
        </p>
        <code className="mt-3 inline-block rounded-md bg-slate-100 px-2 py-1 text-sm text-slate-700">{API}</code>
        <p className="mt-3 text-sm text-slate-500">
          Each question and the 8 retrieved abstracts are sent to Groq to write the answer.
        </p>
      </section>

      <section className="mt-4 rounded-xl border border-slate-200 bg-white p-5">
        <h2 className="font-semibold text-navy">Stored in this browser</h2>
        <div className="mt-3 divide-y divide-slate-100">
          {(Object.keys(labels) as Key[]).map((k) => (
            <div key={k} className="flex items-center justify-between py-3">
              <div>
                <p className="text-sm font-medium text-slate-800">{labels[k].name}</p>
                <p className="text-sm text-slate-500">{counts[k]} {counts[k] === 1 ? 'entry' : 'entries'}</p>
              </div>
              <button
                onClick={() => clear(k)}
                onBlur={() => setConfirm(null)}
                disabled={counts[k] === 0}
                className={`rounded-lg border px-3 py-1.5 text-sm transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
                  confirm === k ? 'border-red-300 bg-red-50 text-red-700' : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                {confirm === k ? 'Click again to confirm' : 'Clear'}
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
