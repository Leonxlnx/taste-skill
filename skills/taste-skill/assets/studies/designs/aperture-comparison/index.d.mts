export interface Plate {
  /** A short, visible choice in the moving selector. */
  setting: string
  /** Continuation of the highlighted setting at the start of the caption. */
  heading: string
  caption: string
  image: string
  alt: string
  /** Optional alternate portrait orientation photograph. */
  phoneImage?: string
  /** Object positions [horizontal, vertical] in percent for the two frames. */
  crop?: [number, number]
  phoneCrop?: [number, number]
}
export interface Options {
  label: string
  plates: Plate[]
  /** Zero-based index of the first image. */
  initial: number
  font: string
  background: string
  ink: string
  muted: string
  track: string
  accent: string
  /** Photograph and selector transition lengths in milliseconds. */
  duration: number
  slideDuration: number
}
export declare function mount(root: HTMLElement, options: Options): () => void
