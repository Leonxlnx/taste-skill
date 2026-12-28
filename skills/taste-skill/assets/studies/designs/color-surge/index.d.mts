export interface Options {
  heading: string
  series?: string
  intro?: string
  open?: string
  back?: string
  previous?: string
  next?: string
  /** Length of the transition into the photographic sequence, in milliseconds. */
  duration?: number
  /** Six-digit hex colours for the three strands of projected light. */
  warm?: string
  pale?: string
  deep?: string
  ink?: string
  paper?: string
  scenes: { image: string; title: string; caption: string; alt?: string }[]
}
export declare function mount(root: HTMLElement, options: Options): () => void
