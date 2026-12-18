import type { ReactNode } from 'react'
import { CircleAlert, CircleCheck, CircleX } from 'lucide-react'

export type VStatus = 'ok' | 'warn' | 'fail'

const styles: Record<VStatus, string> = {
  ok: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  warn: 'border-amber-200 bg-amber-50 text-amber-800',
  fail: 'border-red-200 bg-red-50 text-red-800',
}
const icons = { ok: CircleCheck, warn: CircleAlert, fail: CircleX }

export default function VerifyBadge({ status, children }: { status: VStatus; children: ReactNode }) {
  const Icon = icons[status]
  return (
    <div className={`flex items-start gap-2 rounded-lg border px-3 py-2 text-sm ${styles[status]}`}>
      <Icon size={16} className="mt-0.5 shrink-0" />
      <span>{children}</span>
    </div>
  )
}
