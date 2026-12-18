export type Parsed = { header: string[]; rows: string[][]; summary: string }

const cells = (line: string) =>
  line.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim())

const isRow = (l: string) => l.trim().startsWith('|')
const isSeparator = (l: string) => /^\|?[\s:|-]+\|?$/.test(l.trim()) && l.includes('-')

export function parseAnswer(answer: string): Parsed {
  const lines = answer.split('\n')
  const [head, ...body] = lines.filter(isRow).filter((l) => !isSeparator(l))
  return {
    header: head ? cells(head) : [],
    rows: body.map(cells),
    summary: lines.filter((l) => !isRow(l)).join('\n').trim(),
  }
}
