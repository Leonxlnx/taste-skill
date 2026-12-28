export interface Options {
  lines: string[]
  /** Extrusion length, from 0 to 100. */
  depth: number
  /** Horizontal highlight position, from 0 to 100. */
  light: number
  labels: string[]
  paper: string
  ink: string
  shadow: string
  shine: string
  strip: string
}

export declare function mount(root: HTMLElement, options: Options): () => void
