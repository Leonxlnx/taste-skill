export interface Fragment {
  /** Leave empty to show a solid color sample. */
  image: string
  alt: string
  color: string
  /** Fraction of the composition diameter. */
  width: number
  /** Width divided by height. */
  ratio: number
  /** Angular space after this item, normalized across the whole ring. */
  gap: number
  /** Multiplier for this item's distance from the center. */
  radius: number
}

export interface Options {
  label: string
  chapter: string
  /** Text before, within and after the italic phrase. Newlines are respected. */
  lead: string
  emphasis: string
  ending: string
  font: string
  captionFont: string
  captionWeight?: number
  /** Expose photographs as buttons and dispatch wreath:select on the mount. */
  selectable?: boolean
  /** Text size as a fraction of diameter. */
  fontSize: number
  weight: number
  background: string
  ink: string
  grain: number
  diameter: number
  scale: number
  /** Degrees clockwise from the top at the midpoint and total travel in degrees. */
  rotation: number
  travel: number
  /** Initial scroll fraction, 0 to 1. A value of 0.5 shows the complete ring. */
  start: number
  /** Scroll distance in component heights. */
  scrollLength: number
  items: Fragment[]
}

export declare function mount(root: HTMLElement, options: Options): () => void
