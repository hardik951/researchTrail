import { RotateCw, TriangleAlert } from 'lucide-react'

export default function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div role="alert" className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-red-800">
      <TriangleAlert size={18} className="mt-0.5 shrink-0" />
      <div className="flex-1">
        <p className="text-sm font-medium">The search did not complete</p>
        <p className="mt-1 text-sm">{message}</p>
      </div>
      <button
        onClick={onRetry}
        className="inline-flex items-center gap-1.5 rounded-lg border border-red-300 bg-white px-3 py-1.5 text-sm font-medium transition hover:bg-red-100"
      >
        <RotateCw size={14} /> Retry
      </button>
    </div>
  )
}
