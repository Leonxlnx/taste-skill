export interface Draft { id: string; to: string; body: string }
export interface Drafts {
  get(id: string, to: string): string
  set(id: string, to: string, body: string): void
  clear(id: string, to: string): boolean
  entries(): Draft[]
}
export function createDrafts(initial?: readonly Draft[]): Drafts
export interface Message { author: string; time: string; body: string }
export interface Thread {
  id: string; to: string; name: string; subject: string
  status?: string; messages: readonly Message[]
}
export interface Handle {
  selected(): string | undefined
  drafts(): Draft[]
  open(id: string): void
}
export interface Options {
  title: string
  threads: readonly Thread[]
  statuses?: readonly { id: string; label: string }[]
  initialId?: string
  drafts?: readonly Draft[]
  labels?: Partial<Record<'back'|'search'|'empty'|'clearSearch'|'noMatch'|'draft'|'recipient'|'recipientHint'|'status'|'copy'|'copied'|'failure',string>>
  onDraft?: (draft: Draft) => void
  onStatus?: (id: string, value: string) => void
  evidence?: (target: HTMLElement, id: string) => void | (() => void)
  copy?: (draft: Draft) => void | Promise<void>
  ready?: (api: Handle) => void
}
export function mount(root: HTMLElement, options: Options): () => void
