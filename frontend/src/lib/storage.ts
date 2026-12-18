import type { ResearchRecord } from '../types'

function store(key: string, max: number) {
  const list = (): ResearchRecord[] => {
    try {
      return JSON.parse(localStorage.getItem(key) ?? '[]')
    } catch {
      return []
    }
  }
  const put = (items: ResearchRecord[]) => {
    try {
      localStorage.setItem(key, JSON.stringify(items.slice(0, max)))
      return true
    } catch {
      return false
    }
  }
  return {
    list,
    add: (r: ResearchRecord) => put([r, ...list().filter((x) => x.id !== r.id)]),
    remove: (id: string) => put(list().filter((x) => x.id !== id)),
    clear: () => localStorage.removeItem(key),
  }
}

export const history = store('rt.history', 50)
export const saved = store('rt.saved', 200)
