export interface Options {
  title: string
  dek: string
  body: string
  /** Shapes include line, dot and grid. Angle is in degrees. */
  samples: { name: string; shape: string; angle: number; ratio: number; detail: string }[]
  /** Milliseconds per oscillation. */
  duration: number
  motion: boolean
  paper: string
  ink: string
  first: string
  second: string
}

export declare function mount(root: HTMLElement, options: Options): () => void
