export interface Options {
  heading: string
  intro: string
  enter?: string
  back?: string
  paper?: string
  ink?: string
  accent?: string
  duration?: number
  water: string
  clouds: string
  map: string
  mapDescription?: string
  /** Positions are fractions of the uncropped map, measured from its upper left. */
  places: { title: string; copy: string; x: number; y: number }[]
}
export declare function mount(root: HTMLElement, options: Options): () => void
