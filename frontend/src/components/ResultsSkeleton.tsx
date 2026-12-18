export default function ResultsSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading results" className="rounded-xl border border-slate-200 bg-white p-6">
      <div className="animate-pulse space-y-3">
        <div className="h-3 w-32 rounded bg-slate-200" />
        <div className="h-5 w-2/3 rounded bg-slate-200" />
        <div className="h-3 w-full rounded bg-slate-100" />
        <div className="h-3 w-full rounded bg-slate-100" />
        <div className="h-3 w-5/6 rounded bg-slate-100" />
        <div className="h-3 w-2/3 rounded bg-slate-100" />
      </div>
      <p className="mt-5 text-sm text-slate-500">Searching 391,878 abstracts and writing the answer. This can take a few seconds.</p>
    </div>
  )
}
