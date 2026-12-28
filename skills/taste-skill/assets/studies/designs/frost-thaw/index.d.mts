export interface Options {
  label?: string
  before: string
  after: string
  /** Full-bleed frost or other natural texture. */
  crystals: string
  heading: string
  firstLine: string
  secondLine?: string
  ending: string
  ink?: string
  shade?: string
  warmth?: string
  /** Number of viewport heights to move from start to finish. */
  distance?: number
}
export declare function mount(root: HTMLElement, options: Options): () => void
