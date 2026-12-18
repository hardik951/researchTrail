import { createContext, useCallback, useContext, useState, type ReactNode } from 'react'
import { CircleAlert, CircleCheck } from 'lucide-react'

type Tone = 'ok' | 'error'
type Item = { id: number; message: string; tone: Tone }

const Ctx = createContext<(message: string, tone?: Tone) => void>(() => {})
export const useToast = () => useContext(Ctx)

let counter = 0

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<Item[]>([])

  const toast = useCallback((message: string, tone: Tone = 'ok') => {
    const id = ++counter
    setItems((s) => [...s, { id, message, tone }])
    setTimeout(() => setItems((s) => s.filter((i) => i.id !== id)), 2500)
  }, [])

  return (
    <Ctx.Provider value={toast}>
      {children}
      <div className="pointer-events-none fixed bottom-4 right-4 z-[60] flex flex-col gap-2" role="status" aria-live="polite">
        {items.map((i) => (
          <div key={i.id} className="slide-in pointer-events-auto flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 shadow-lg">
            {i.tone === 'ok' ? <CircleCheck size={16} className="text-emerald-600" /> : <CircleAlert size={16} className="text-red-600" />}
            {i.message}
          </div>
        ))}
      </div>
    </Ctx.Provider>
  )
}
