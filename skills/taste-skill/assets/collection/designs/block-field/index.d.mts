export interface Options {
  paper: string
  rule: string
  colors: string[]
  clusters: number
  columns: number
  scale: number
  gridOpacity: number
  opacity: number
  /** Proportion at the top to leave open. */
  quiet: number
  seed: number
  /** Zero freezes the pattern. */
  speed: number
  /** Each slash begins a new row. 0 leaves paper. 1 uses the cluster color. 2–9 map to palette entries 2–9, cycling through shorter palettes. */
  shapes: string[]
}

export declare function mount(root: HTMLElement, options: Options): () => void
