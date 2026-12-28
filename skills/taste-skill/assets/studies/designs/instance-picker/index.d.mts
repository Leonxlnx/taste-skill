export interface Options {
  text: string
  /** Optical size in points. Snaps to the nearest listed cut. */
  opticalSize: number
  /** 0 is sharp, 100 is the softest instance. */
  softness: number
  weight: number
  italic: boolean
  paper: string
  ink: string
  active: string
  duration: number
}

export declare function mount(root: HTMLElement, options: Options): () => void
