export interface Options {
  lead: string
  lines: string[]
  /** Number of illuminated trails around the vanishing point. */
  streaks: number
  duration: number
  motion: boolean
  paper: string
  ink: string
  rays: string
}

export declare function mount(root: HTMLElement, options: Options): () => void
