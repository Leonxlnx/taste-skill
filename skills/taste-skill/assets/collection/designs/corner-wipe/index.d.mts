export type Corner = 'top left' | 'top right' | 'bottom left' | 'bottom right'
export interface Frame {
  src: string
  alt: string
  /** Percentages for object-position. */
  focusX?: number
  focusY?: number
}
export interface Timing {
  /** Solid layers from the leading edge to the incoming image. */
  colors: string[]
  corner: Corner
  /** Fraction of one layer's travel time, from 0 to 0.6. */
  stagger: number
  /** Ease-out exponent, from 1 to 5. */
  curve: number
}
export interface Options extends Timing {
  images: Frame[]
  /** Time for the whole stack to pass, in milliseconds. Use zero for direct changes. */
  duration: number
  initialIndex: number
  /** Position between initialIndex and its successor, from 0 to 1. */
  progress: number
  interactive: boolean
  nextLabel: string
  onChange?: (index: number, image: Frame) => void
}
/** CSS clip-path values for the bands, followed by one for the incoming media. */
export declare function cornerMasks(progress: number, timing: Timing): string[]
export interface Controller {
  /** Stop playback and set a position between two frames. */
  seek: (progress: number, fromIndex?: number) => void
  /** Finish the transition or start the adjacent one. */
  step: (direction?: 1 | -1) => void
  destroy: () => void
}
export declare function createWipe(root: HTMLElement, options: Options): Controller
export declare function mount(root: HTMLElement, options: Options): () => void
