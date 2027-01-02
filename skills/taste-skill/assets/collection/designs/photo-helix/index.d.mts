export interface Options {
  label: string
  images: {
    src: string
    alt: string
    /** Crop focus in percent from the left and top of the original. */
    x?: number
    y?: number
  }[]
  /** Fixed line one. Set all three text fields to empty strings to omit the title. */
  title?: string
  /** Italic word set before the second line. */
  joiner?: string
  subtitle?: string
  font?: string
  accentFont?: string
  ink?: string
  paper?: string
  titleScale?: number
  /** Number of print positions in one revolution, independent of the number of images. */
  perTurn?: number
  /** Positions in one turn when the viewport is tall or narrow. */
  compactPerTurn?: number
  /** Diameter of the projected coil in percent of the viewport width. */
  width?: number
  /** Radius divided by viewing distance. A larger value increases foreshortening. */
  depth?: number
  /** Width divided by height of each photograph. */
  aspect?: number
  /** Optional width/height of a print in a tall viewport. */
  compactAspect?: number
  /** Put a short title in the space between turns. Pairs with snapToFront. */
  frameTitle?: boolean
  /** Fraction of one tangent facet covered by a photograph. */
  fill?: number
  /** Vertical step between prints as a fraction of their unprojected height. */
  rise?: number
  /** Resting height of the near photograph's centre in percent from the top. */
  focusY?: number
  /** Brightness of a print at the back of the helix, from 0 to 1. */
  reverseLight?: number
  /** Corner radius as a percentage of the photograph's width. */
  rounding?: number
  /** Index of the first near photograph, starting at zero. */
  start?: number
  /** Settle time for a single step in milliseconds. Use zero for direct changes. */
  settle?: number
  /** First-view turn in ms, up to 2600. Use on reels without a framed title. Defaults to zero. */
  entrance?: number
  /** Restore vertical alignment after a swipe for captioned galleries. */
  snapToFront?: boolean
  /** Runs once on mount and whenever another front print settles. */
  onChange?: (index: number, image: Options['images'][number]) => void
  /** Tap the near print or press Enter or Space to open a full image or a detail view. */
  onOpen?: (index: number, image: Options['images'][number]) => void
}

export declare function mount(root: HTMLElement, options: Options): () => void
