export interface FieldworkRecord {
  day: string
  habitat: string
  species: string
  /** A nonnegative integer or null for an unrecorded visit. */
  count: number | null
  tally?: number | null
}

export interface FieldworkSelection {
  saved: boolean
  /** Copy of the next outstanding observation, or undefined if none remains. */
  next: FieldworkRecord | undefined
  by: 'day' | 'habitat'
}

export interface FieldworkOptions {
  /** One record per day, habitat and species for three days, three habitats and one to three species. */
  records: readonly FieldworkRecord[]
  /** Minimum axis maximum. */
  scale?: number
  /** Zero-based index. Defaults to the first missing count, then the first record. */
  start?: number
  onSelect?: (record: FieldworkRecord, selection: FieldworkSelection) => void
}

/** The returned function removes the generated plot and aborts its listeners once. */
export function mount(root: HTMLElement, options: FieldworkOptions): () => void
