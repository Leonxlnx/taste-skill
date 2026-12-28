export interface Row {
  label: string
  /** Dot for available, # for taken, W for wheelchair space and a space for an aisle. */
  seats: string
  price: number
}

export interface Seat {
  id: string
  price: number
  wheelchair: boolean
}

export interface Selection {
  seats: Seat[]
  total: number
}

export interface Options {
  rows?: readonly Row[]
  formatPrice?: (price: number) => string
  /** Initially selected seat IDs. */
  initial?: readonly string[]
  /** Receives a fresh selection on mount and after changes. */
  onChange?: (selection: Selection) => void
  stage?: string
  label?: string
}

export interface Dispose {
  /** Remove the seating plan and its listeners. */
  (): void
  /** Clear and publish the selection. Has no effect after disposal. */
  clear(): void
}

export function mount(root: HTMLElement, options?: Options): Dispose
