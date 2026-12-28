export interface Options {
  label: string
  image: string
  alt: string
  /** Preferred horizontal and vertical crop position, as percentages. */
  focus?: [number, number]
  /** Crop from 1 to 2 times the photograph's fitted width. */
  magnification?: number
  notes: { title: string; text: string }[]
  details: { label: string; value: string }[]
  background?: string
  textColour?: string
  /** Maximum overlay opacity. */
  maxShade?: number
  /** Distance in local viewport heights from the initial pin to full shade. */
  shadeDistance?: number
}
export declare function mount(root: HTMLElement, options: Options): () => void
