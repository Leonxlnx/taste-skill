export interface Options {
  /** Local photographs in sequence. Three are visible at a time. */
  images?: string[]
  /** Accessible front-image description for each photograph. */
  titles?: string[]
  paper?: string
  /** Amplitude of the opposing pointer offsets. */
  reach?: number
  /** Additional distance between plates while held. */
  fan?: number
  /** Size of the entire grouping. */
  scale?: number
  speed?: number
}

export declare function mount(root: HTMLElement, options: Options): () => void
