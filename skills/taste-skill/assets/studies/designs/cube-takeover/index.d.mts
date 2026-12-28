export interface Options {
  /** Local photographs on the front and upper faces. */
  images?: string[]
  title?: string
  description?: string
  /** Background and label colors. */
  colors?: string[]
  /** Opening frame size. */
  scale?: number
  /** Additional tilt in degrees under pointer control. */
  peek?: number
  /** Fraction of the scroll devoted to the quarter-turn. */
  turn?: number
  speed?: number
}

export declare function mount(root: HTMLElement, options: Options): () => void
