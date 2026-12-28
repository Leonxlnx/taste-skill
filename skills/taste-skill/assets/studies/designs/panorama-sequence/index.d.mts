interface Panel {
  image: string
  alt: string
  /** Preferred horizontal and vertical crop position, as percentages. */
  focus?: [number, number]
  /** A panel without either title or text fills one viewport between the longer photographs. */
  title?: string
  text?: string
}
export interface Options {
  label: string
  panels: Panel[]
  /** Length of a captioned image in local viewport heights. */
  panelHeight?: number
  phonePanelHeight?: number
  /** Distance before the caption starts to rise, in viewport heights. */
  captionDelay?: number
  /** Length of the rise and fade, in viewport heights. */
  captionRise?: number
  ink?: string
  shade?: string
  /** Maximum opacity at the base of the text gradient, between 0 and 1. */
  shadeStrength?: number
}
export declare function mount(root: HTMLElement, options: Options): () => void
