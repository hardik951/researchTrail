export type Paper = { id: string; rank: number; year: number; title: string; abstract: string }
export type Quote = { text: string; paper_id: string | null }

export type AskResponse = {
  retrieved: Paper[]
  answer: string
  cited: number
  bad_cited: number
  bad_ids: string[]
  quotes: number
  bad_quotes: number
  quote_list: Quote[]
}

export type ResearchRecord = { id: string; question: string; createdAt: string; result: AskResponse }
