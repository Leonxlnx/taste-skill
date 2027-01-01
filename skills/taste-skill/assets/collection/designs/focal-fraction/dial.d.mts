export interface RadialOptions {
  labels: (string | number)[]
  active?: number[]
  /** Angle in degrees of the first label, e.g. -90 for top. */
  start?: number
  /** In a 600-unit square: radius to the dots and inner radius of clear space. */
  radius?: number
  center?: number
  size?: number
  width?: number
  textSize?: number
  ink?: string
  fill?: string
  empty?: string
  text?: string
  duration?: number
  step?: number
}
export interface RadialController {
  /** Fill dot indices, starting at zero. Pass undefined to return to the initial set. */
  set(indices?: number[], animate?: boolean): void
  destroy(): void
}
export declare function radialKey(root: HTMLElement, options: RadialOptions): RadialController
