import type {Part, Options, Variant} from './index.mjs'

export type Keys = Record<string,string>
export type Selection = Record<string,Variant>
export interface Assortment {
  /** True when a complete input string could be restored at creation time. */
  readonly restored: boolean
  selection(index: number): Selection
  snapshot(): Selection[]
  serialize(): string
  replace(index: number, row: Keys): boolean
  edit(index: number, host: HTMLElement, options?: Omit<Options, 'items'|'parts'|'initial'>): {
    readonly index: number
    commit(): boolean
    cancel(): void
  }
  cancel(): void
}
export declare function assortment(options: {
  items: Variant[]
  parts: Part[]
  /** One full set of item keys for each position in the assortment. */
  initial: Keys[]
  /** Round-trip value from serialize(). Invalid or partial values restore the defaults. */
  value?: string | null
  onChange?: (rows: Selection[], index: number) => void
}): Assortment
