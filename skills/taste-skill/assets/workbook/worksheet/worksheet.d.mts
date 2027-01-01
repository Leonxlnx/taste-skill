export interface Column {
  id: string
  label: string
  /** Optional inclusive maximum per cell. Default Number.MAX_SAFE_INTEGER. */
  max?: number
}
export interface Row {
  id: string
  label: string
  /** Every column must have its own value. null means not counted. */
  cells: Readonly<Record<string, number | null>>
  locked?: readonly string[]
}
export interface SheetData {
  columns: readonly Column[]
  rows: readonly Row[]
}
export interface Address { row: string; column: string }
export interface Edit extends Address { value: string | number }
export interface Change extends Address { from: number | null; to: number }
export type SheetError = 'unknown' | 'duplicate' | 'locked' | 'invalid' | 'range' | 'bounds' | 'shape' | 'empty' | 'size' | 'stale'
export type SheetResult = { ok: true; cells: Change[] } | (Address & { ok: false; code: SheetError })
export interface Order { rows?: readonly string[]; columns?: readonly string[] }
export interface Sheet {
  value(row: string, column: string): number | null
  changed(row: string, column: string): boolean
  locked(row: string, column: string): boolean
  /** Stage a group or change nothing. Whole non-negative quantities only. */
  edit(edits: readonly Edit[]): SheetResult
  /** Apply a rectangular block using the visible row and column order. */
  paste(row: string, column: string, text: string, order?: Order): SheetResult
  /** Undo and redo one group at a time. Return the affected addresses. */
  undo(): Address[]
  redo(): Address[]
  readonly canUndo: boolean
  readonly canRedo: boolean
  /** Current differences from the initial data in the original row order. */
  changes(): Change[]
  /** Drop every staged change and clear history. */
  discard(): void
}
export function createSheet(data: SheetData): Sheet
/** Check the latest authoritative cells before applying the staged patch. Never mutates the argument. */
export function applySheet(data: SheetData, patch: readonly Change[]): SheetResult
export interface SheetOptions extends SheetData {
  label: string
  lang?: 'en' | 'de'
  onChange?: (changes: Change[]) => void
}
export function mount(root: HTMLElement, options: SheetOptions): () => void
