export interface RecordKey { readonly id: string }
export type Direction = 'ascending' | 'descending'
export type Scope = 'selection' | 'matches' | 'page' | 'all'
export type Predicate<T> = (row: Readonly<T>) => boolean
export type Change<T> = (row: Readonly<T>) => T
export interface Column<T> {
  key: string
  label: string
  value(row: Readonly<T>): number | string | null | undefined
  format?(row: Readonly<T>): string
  search?(row: Readonly<T>): string
  searchable?: boolean
  sortable?: boolean
  align?: 'start' | 'end'
}
export interface Data<T extends RecordKey> {
  rows: readonly T[]
  columns: readonly Column<T>[]
  pageSize?: number
  locale?: string
  eligible?: Predicate<T>
}
export interface State<T> {
  visible: Readonly<T>[]
  selected: Set<string>
  matches: number
  total: number
  page: number
  pages: number
  query: string
  sort: { key: string; direction: Direction } | null
  checked: boolean
  mixed: boolean
  selectable: number
  canUndo: boolean
}
export interface Model<T> {
  snapshot(): State<T>
  search(value: string): State<T>
  filter(predicate?: Predicate<T>): State<T>
  sort(key: string, direction?: Direction): State<T>
  go(page: number): State<T>
  toggle(id: string, selected?: boolean): State<T>
  selectPage(select?: boolean): State<T>
  clear(): State<T>
  result(scope?: Scope): Readonly<T>[]
  change(update: Change<T>): State<T>
  undo(): State<T>
}
export interface Handle<T> {
  filter(predicate?: Predicate<T>): void
  result(scope?: Scope): Readonly<T>[]
  snapshot(): State<T>
}
export interface Labels {
  search: string; all: string; clear: string; empty: string; emptyList: string
  prev: string; next: string; undo: string; undone: string; resetFilter: string
  select: (id: string) => string
  rows: (count: number, total: number) => string
  page: (page: number, pages: number) => string
  selected: (count: number) => string
  done: (count: number) => string
}
export interface Options<T extends RecordKey> extends Data<T> {
  caption: string
  action?: { label: string; update: Change<T> }
  identify?: (row: Readonly<T>) => string
  open?: (row: Readonly<T>, origin: HTMLButtonElement) => void
  labels?: Partial<Labels>
  ready?: (handle: Handle<T>) => void
  resetFilter?: () => void
}
export function createQueue<T extends RecordKey>(options: Data<T>): Model<T>
export function mount<T extends RecordKey>(root: HTMLElement, options: Options<T>): () => void
