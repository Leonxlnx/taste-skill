export interface BlockRate {
  included?: number
  baseCents?: number
  blockSize: number
  blockCents: number
}

/** Volumes and cents are whole numbers. Each started block costs the full rate. */
export function quote(volume: number, rate: BlockRate): {
  blocks: number
  cents: number
  through: number
  remaining: number
}

interface BlockOptions extends BlockRate {
  max: number
  value?: number
  label?: string
  currency?: string
  runs?: never
  members?: never
  runCents?: never
  memberCents?: never
}

interface RunOptions {
  baseCents?: number
  runs?: number
  members?: number
  runCents?: number
  memberCents?: number
  blockSize?: never
  blockCents?: never
  included?: never
  max?: never
  value?: never
  label?: never
  currency?: never
}

export type BudgetOptions = (BlockOptions | RunOptions) & {
  lang?: 'en' | 'de'
  title?: string
}

export function mount(root: Element, options?: BudgetOptions): () => void
