/** A checkout completes the price calculation, including during a preview. */
export type Selection =
  | { checkIn: string | null, checkOut: null, preview: false, nights: 0, total: null }
  | { checkIn: string, checkOut: string, preview: boolean, nights: number, total: number }

export interface Options {
  /** First night in YYYY-MM-DD format. */
  first: string
  /** Consecutive nightly amounts in whole currency units. Null closes a night. */
  rates: readonly (number | null)[]
  /** A positive number of nights for all arrivals or one per arrival. Defaults to one. */
  minimum?: number | readonly number[]
  value?: readonly [] | readonly [checkIn: string, checkOut: string]
  currency?: string
  /** Called on mount, while previewing dates and after changes. */
  onChange?: (selection: Selection) => void
}

/** Cleanup removes this calendar. Dispose before remounting. */
export function mount(root: HTMLElement, options: Options): () => void
