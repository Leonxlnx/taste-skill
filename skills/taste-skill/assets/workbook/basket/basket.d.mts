export interface Item {
  /** Stable catalog ID for this exact option, not its position in the list. */
  id: string
  label: string
  variant?: string
  /** In minor currency units, e.g. 1200 cents or 1200 yen. */
  price: number
  stock: number
}

export interface Selection { id: string; quantity?: number }
export interface Line extends Required<Item> { quantity: number; amount: number }
export type SaveProblem = 'changed' | 'invalid' | 'unavailable' | 'unconfirmed'
export interface BasketState {
  lines: Line[]
  subtotal: number
  quantity: number
  canUndo: boolean
  persistent: boolean
  issue: SaveProblem | null
  saved: boolean
}

export interface LocalList {
  key?: string
  storage?: () => Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>
}
export interface Basket {
  read(): BasketState
  add(lines: readonly Selection[]): BasketState
  set(id: string, quantity: number): BasketState
  undo(): BasketState
  /** Explicitly replace working changes with the currently saved selection. */
  load(): BasketState
  save(): BasketState
  check(): BasketState
}
export function createBasket(items: readonly Item[], options?: LocalList): Basket

export type Labels = Partial<Record<'heading' | 'empty' | 'less' | 'more' | 'remove' | 'subtotal' |
  'undo' | 'keep' | 'saving' | 'saved' | 'removed' | 'changed' | 'invalid' | 'failed' | 'temporary',string>>
export interface Options {
  basket: Basket
  currency: string
  locale?: string
  image?: (line: Line) => HTMLElement | null
  onChange?: (state: BasketState) => void
  labels?: Labels
}
export function mount(root: HTMLElement, options: Options): { refresh(): void; destroy(): void }
