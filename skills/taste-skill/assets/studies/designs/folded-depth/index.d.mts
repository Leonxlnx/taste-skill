export interface Options {
  /** One to four stacked lines. */
  lines?: string[]
  subtitle?: string
  background?: string
  middle?: string
  lit?: string
  shine?: string
  ink?: string
  /** Between 12 and 38 angular planes. */
  layers?: number
  /** Idle movement speed. */
  speed?: number
}

export declare function mount(root: HTMLElement, options: Options): () => void
