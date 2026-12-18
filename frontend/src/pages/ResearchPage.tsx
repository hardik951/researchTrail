import { useState } from 'react'
import { useLocation } from 'react-router-dom'
import { ApiError, ask } from '../lib/api'
import { history } from '../lib/storage'
import type { ResearchRecord } from '../types'
import ResearchInput from '../components/ResearchInput'
import ResultsSkeleton from '../components/ResultsSkeleton'
import ErrorState from '../components/ErrorState'
import ResultsView from '../components/ResultsView'

type State =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'done'; record: ResearchRecord }

function Workspace({ initial }: { initial?: ResearchRecord }) {
  const [q, setQ] = useState(initial?.question ?? '')
  const [state, setState] = useState<State>(initial ? { status: 'done', record: initial } : { status: 'idle' })

  async function run(text: string) {
    const question = text.trim()
    if (question.length < 3 || state.status === 'loading') return
    setQ(question)
    setState({ status: 'loading' })
    try {
      const result = await ask(question)
      const record: ResearchRecord = { id: crypto.randomUUID(), question, createdAt: new Date().toISOString(), result }
      history.add(record)
      setState({ status: 'done', record })
    } catch (e) {
      setState({ status: 'error', message: e instanceof ApiError ? e.message : 'Something went wrong.' })
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-5 py-10 md:px-8">
      <div className="max-w-4xl">
        <h1 className="text-3xl font-semibold tracking-tight text-navy">What are you researching?</h1>
        <p className="mt-2 text-slate-500">
          Ask a question. ResearchTrail searches 391,878 arXiv abstracts and answers only from them, with every paper linked.
        </p>
        <ResearchInput value={q} onChange={setQ} onSubmit={() => run(q)} onPick={run} busy={state.status === 'loading'} />
      </div>
      <div className="mt-10">
        {state.status === 'loading' && <ResultsSkeleton />}
        {state.status === 'error' && <ErrorState message={state.message} onRetry={() => run(q)} />}
        {state.status === 'done' && <ResultsView key={state.record.id} record={state.record} />}
      </div>
    </div>
  )
}

export default function ResearchPage() {
  const loc = useLocation()
  const initial = (loc.state as { record?: ResearchRecord } | null)?.record
  return <Workspace key={loc.key} initial={initial} />
}
