export interface Options {
  sky?: string
  haze?: string
  /** Two to twelve colors for successive pours. */
  minerals?: string[]
  /** Number of grains released, from 0.2 to 4 times the standard rate. */
  rate?: number
  /** Initial bed height as a fraction of stage height. */
  elevation?: number
  /** Gravity time scale. */
  speed?: number
}

export declare function mount(root: HTMLElement, options: Options): () => void
