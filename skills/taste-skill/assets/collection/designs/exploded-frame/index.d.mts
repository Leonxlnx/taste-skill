export interface Callout {
  name: string
  /** Anchor in the fully separated frame. Both coordinates are in [0, 1]. */
  x: number
  y: number
  side: 'left' | 'right'
}
export interface Options {
  /** Ordered URLs of 2–240 registered photographs or renders, closed to open. */
  frames: readonly string[]
  /** Description of the entire object and the parts a visitor should know about. */
  description: string
  /** Name of the toggle in press mode, e.g. "Show layers". */
  action?: string
  mode?: 'press' | 'scroll' | 'controlled'
  /** In scroll mode, the top-sticky panel containing the host. Its parent owns the travel. */
  pin?: HTMLElement
  /** Start and end within the pin, e.g. [0.03, 0.82]. Default [0, 1]. */
  range?: readonly [number, number]
  /** Initial position in [0, 1]. Defaults to the separated view. */
  initial?: number
  /** Time for the full travel, in milliseconds. Use 0 for instant movement. */
  duration?: number
  /** Width divided by height of every frame. Default 1. */
  ratio?: number
  labels?: readonly Callout[]
  paper?: string
  ink?: string
  font?: string
  /** Request a browser-level CORS mode for remote URLs if the host requires it. */
  crossOrigin?: 'anonymous' | 'use-credentials'
  /** Called after the corresponding image has loaded and is on screen. */
  onFrame?: (frame: number, count: number) => void
  onFailure?: (error: unknown, index: number) => void
}
export interface Handle {
  /** Unmount, cancel pending animation and remove listeners. */
  (): void
  /** Jump to a normalised position. This never changes the scroll position. */
  show: (progress: number) => void
  /** Follow the same path to a normalised position. */
  playTo: (progress: number) => void
}
export declare function mount(root: HTMLElement, options: Options): Handle
