export interface Options {
  paper?: string
  blue?: string
  copper?: string
  malachite?: string
  /** Brush radius as a fraction of the shorter side. */
  brush?: number
  /** Seconds for the dye concentration to decay by about two thirds. */
  retention?: number
  /** Time scale of the fluid. */
  speed?: number
}

export declare function mount(root: HTMLElement, options: Options): () => void
