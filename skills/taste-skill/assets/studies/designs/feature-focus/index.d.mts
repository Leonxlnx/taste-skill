export interface LensFeature {
  title: string
  description: string
  /** The final detail view, with an optional opening shot chosen for the transition. */
  image: string
  alt: string
  intro?: string
  /** The important point within the image in percentages from its top left. */
  focus?: [number, number]
  /** A crop multiplier. Use 1 for an establishing view and 2 for a small detail. */
  zoom?: number
}
export interface Options {
  label: string
  image: string
  alt: string
  background: string
  ink: string
  panel: string
  font: string
  /** Duration of each complete image sequence in milliseconds. */
  duration: number
  previousLabel: string
  nextLabel: string
  closeLabel: string
  features: LensFeature[]
}
export declare function mount(root: HTMLElement, options: Options): () => void
