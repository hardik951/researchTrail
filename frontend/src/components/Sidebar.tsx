import { NavLink } from 'react-router-dom'
import { BookOpen, Bookmark, History, PanelLeftClose, PanelLeftOpen, Settings, SquarePen } from 'lucide-react'
import Logo from './Logo'

const items = [
  { to: '/research', label: 'New research', icon: SquarePen },
  { to: '/history', label: 'Research history', icon: History },
  { to: '/saved', label: 'Saved research', icon: Bookmark },
  { to: '/methodology', label: 'Methodology', icon: BookOpen },
  { to: '/settings', label: 'Settings', icon: Settings },
]

type Props = { collapsed: boolean; onToggle?: () => void; onNavigate?: () => void }

export default function Sidebar({ collapsed, onToggle, onNavigate }: Props) {
  return (
    <div className="flex h-full flex-col border-r border-slate-200 bg-white">
      <div className={`flex h-14 items-center ${collapsed ? 'justify-center' : 'justify-between px-4'}`}>
        <Logo showText={!collapsed} />
        {onToggle && !collapsed && (
          <button onClick={onToggle} aria-label="Collapse sidebar" className="rounded-md p-1.5 text-slate-500 transition-colors hover:bg-slate-100">
            <PanelLeftClose size={18} />
          </button>
        )}
      </div>
      {onToggle && collapsed && (
        <button onClick={onToggle} aria-label="Expand sidebar" className="mx-auto mb-1 rounded-md p-1.5 text-slate-500 transition-colors hover:bg-slate-100">
          <PanelLeftOpen size={18} />
        </button>
      )}
      <nav className="flex flex-col gap-1 p-2">
        {items.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            onClick={onNavigate}
            title={collapsed ? label : undefined}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${collapsed ? 'justify-center' : ''} ${
                isActive ? 'bg-indigo-50 text-accent' : 'text-slate-600 hover:bg-slate-100'
              }`
            }
          >
            <Icon size={18} className="shrink-0" />
            {!collapsed && <span>{label}</span>}
          </NavLink>
        ))}
      </nav>
      {!collapsed && <p className="mt-auto p-4 text-xs leading-5 text-slate-400">Find research. Compare evidence. Verify citations.</p>}
    </div>
  )
}
