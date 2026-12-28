export interface Options {
  /** One phrase per line, up to seven lines. */
  original?: string[]
  /** Alternate lines revealed inside the lens. */
  translation?: string[]
  deep?: string
  current?: string
  foam?: string
  violet?: string
  ink?: string
  translationInk?: string
  /** Lens diameter as a fraction of stage width, bounded for phone screens. */
  lensSize?: number
  /** Ambient current speed. Set to zero for a still field. */
  speed?: number
}

export declare function mount(root: HTMLElement, options: Options): () => void
