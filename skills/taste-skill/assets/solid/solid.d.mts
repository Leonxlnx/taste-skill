export type Pose = {
  /** Degrees relative to the front of the word. */
  turn?: number
  lift?: number
  lean?: number
  light?: number
  /** Thickness, clamped to 0.4 through 2.2. */
  depth?: number
  /** When the mark has a wire color, 0 shows lines and 1 shows material. */
  reveal?: number
  /** Scale inside the frame. Defaults to 0.968. */
  size?: number
  /** Centre point as fractions of the frame. */
  x?: number
  y?: number
  /** Hold a single frame when the mark turns. May crop. */
  lock?: boolean
}
export type Control = {
  /** Supply only differences from the initial pose. Omit to reset. */
  set(view?: Pose): void
  /** Restore the poster and detach listeners. */
  destroy(): void
}
export function attach(canvas: HTMLCanvasElement, poster: HTMLImageElement): Control
export const width: number
export const height: number
