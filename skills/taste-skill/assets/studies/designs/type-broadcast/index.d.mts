export interface Options {
  samples: string[]
  faces: { family: string; paper: string; ink: string }[]
  /** Milliseconds per cycle. */
  period: number
  /** Initial face and sample index. */
  start: number
}

export declare function mount(root: HTMLElement, options: Options): () => void
