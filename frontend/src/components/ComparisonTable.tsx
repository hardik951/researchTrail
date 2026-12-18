import { useMemo, useState } from 'react'
import {
  createColumnHelper, flexRender, getCoreRowModel, getFilteredRowModel, getSortedRowModel,
  useReactTable, type SortingState,
} from '@tanstack/react-table'
import { ArrowDown, ArrowUp, ArrowUpDown, ChevronDown, ChevronRight, Search } from 'lucide-react'
import type { PaperRow } from '../lib/papers'
import MatchBadge from './MatchBadge'
import ArxivId from './ArxivId'

const col = createColumnHelper<PaperRow>()
const widths: Record<string, string> = {
  rank: 'w-16', title: 'w-80', year: 'w-20', method: 'w-56', setting: 'w-56', claim: 'w-64', matchScore: 'w-44',
}

function Text({ v, open }: { v: string; open: boolean }) {
  return v ? (
    <p className={`text-sm leading-6 text-slate-700 ${open ? '' : 'line-clamp-3'}`}>{v}</p>
  ) : (
    <span className="text-slate-300">&mdash;</span>
  )
}

type Props = { rows: PaperRow[]; onOpen: (row: PaperRow) => void }

export default function ComparisonTable({ rows, onOpen }: Props) {
  const [sorting, setSorting] = useState<SortingState>([{ id: 'rank', desc: false }])
  const [filter, setFilter] = useState('')
  const [open, setOpen] = useState<Set<string>>(new Set())

  const toggle = (id: string) =>
    setOpen((s) => {
      const n = new Set(s)
      if (n.has(id)) n.delete(id)
      else n.add(id)
      return n
    })

  const columns = useMemo(
    () => [
      col.accessor('rank', { header: 'Rank', cell: (i) => <span className="text-slate-400">#{i.getValue()}</span> }),
      col.accessor('title', {
        header: 'Paper',
        enableSorting: false,
        cell: (i) => {
          const r = i.row.original
          const isOpen = open.has(r.id)
          return (
            <div className="flex items-start gap-2">
              <button
                onClick={() => toggle(r.id)}
                aria-label={isOpen ? 'Collapse details' : 'Expand details'}
                className="mt-0.5 rounded p-0.5 text-slate-400 transition-colors hover:bg-slate-100"
              >
                {isOpen ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
              </button>
              <div className="min-w-0">
                <button onClick={() => onOpen(r)} className="text-left font-medium text-navy transition-colors hover:text-accent">
                  {r.title}
                </button>
                <div className="mt-1"><ArxivId id={r.id} /></div>
                {isOpen && (
                  <button onClick={() => onOpen(r)} className="mt-2 text-sm text-accent hover:underline">
                    Open evidence
                  </button>
                )}
              </div>
            </div>
          )
        },
      }),
      col.accessor('year', { header: 'Year', cell: (i) => <span className="text-sm text-slate-600">{i.getValue()}</span> }),
      col.accessor('method', {
        header: 'Methodology', enableSorting: false,
        cell: (i) => <Text v={i.getValue()} open={open.has(i.row.original.id)} />,
      }),
      col.accessor('setting', {
        header: 'Dataset or setting', enableSorting: false,
        cell: (i) => <Text v={i.getValue()} open={open.has(i.row.original.id)} />,
      }),
      col.accessor('claim', {
        header: 'Claimed result', enableSorting: false,
        cell: (i) => <Text v={i.getValue()} open={open.has(i.row.original.id)} />,
      }),
      col.accessor('matchScore', {
        header: 'Match',
        sortDescFirst: true,
        cell: (i) => {
          const r = i.row.original
          return (
            <div>
              <MatchBadge value={r.match} />
              {r.matchNote && (
                <p className={`mt-1 text-xs leading-5 text-slate-500 ${open.has(r.id) ? '' : 'line-clamp-2'}`}>{r.matchNote}</p>
              )}
            </div>
          )
        },
      }),
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [open, onOpen],
  )

  const table = useReactTable({
    data: rows,
    columns,
    state: { sorting, globalFilter: filter },
    onSortingChange: setSorting,
    onGlobalFilterChange: setFilter,
    globalFilterFn: (row, _columnId, value: string) => row.original.searchText.includes(value.toLowerCase()),
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
  })

  const shown = table.getRowModel().rows

  return (
    <section>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-semibold text-navy">Paper comparison</h3>
          <p className="text-sm text-slate-500">{shown.length} of {rows.length} papers</p>
        </div>
        <label className="relative">
          <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder="Search within results"
            className="w-64 rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm transition focus:border-accent focus:outline-none focus:ring-4 focus:ring-indigo-100"
          />
        </label>
      </div>

      <div className="max-h-[70vh] overflow-auto rounded-xl border border-slate-200 bg-white">
        <table className="w-full min-w-[1300px] table-fixed border-collapse text-left">
          <thead className="sticky top-0 z-10 bg-slate-50">
            {table.getHeaderGroups().map((hg) => (
              <tr key={hg.id}>
                {hg.headers.map((h) => (
                  <th key={h.id} className={`border-b border-slate-200 px-3 py-2.5 text-xs font-medium text-slate-500 ${widths[h.column.id] ?? ''}`}>
                    {h.column.getCanSort() ? (
                      <button onClick={h.column.getToggleSortingHandler()} className="inline-flex items-center gap-1 transition-colors hover:text-navy">
                        {flexRender(h.column.columnDef.header, h.getContext())}
                        {h.column.getIsSorted() === 'asc' ? <ArrowUp size={12} /> : h.column.getIsSorted() === 'desc' ? <ArrowDown size={12} /> : <ArrowUpDown size={12} className="opacity-40" />}
                      </button>
                    ) : (
                      flexRender(h.column.columnDef.header, h.getContext())
                    )}
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody>
            {shown.map((row) => (
              <tr key={row.id} className="border-t border-slate-100 align-top transition-colors hover:bg-slate-50/70">
                {row.getVisibleCells().map((cell) => (
                  <td key={cell.id} className="px-3 py-3 text-sm">
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </td>
                ))}
              </tr>
            ))}
            {shown.length === 0 && (
              <tr>
                <td colSpan={7} className="px-3 py-10 text-center text-sm text-slate-500">No papers match your search.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  )
}
