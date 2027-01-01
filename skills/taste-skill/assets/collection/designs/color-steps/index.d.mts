export interface Options {
  /** Hex color stops ordered from top to bottom. */
  colors: string[]
  steps: number
  reverse: boolean
  /** Turn the bands around the short side of the field. */
  corner?: boolean
  /** Reflect a corner horizontally or vertically. */
  flipX?: boolean
  flipY?: boolean
  /** Offset into the ordered palette, in bands. */
  offset: number
  /** Use a fraction to limit paint to part of the container. */
  bandHeight: number
  /** 0 aligns to the top, 1 to the bottom. */
  align: number
  /** Steps per second. Zero holds the colors. */
  speed: number
}

export declare function mount(root: HTMLElement, options: Options): () => void
