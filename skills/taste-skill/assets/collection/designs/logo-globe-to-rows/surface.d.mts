export interface Surface {
  ink?: string
  accent?: string
  parts?: readonly number[]
  /** Time to settle into rows, in seconds. */
  duration?: number
  /** Sphere rotation, in radians per second. */
  speed?: number
  /** Extent of the square icon viewBox. Defaults to 256. */
  units?: number
  columns?: number
  angle?: number
  grid?: boolean
  /** Match each decal to a nearby slot when opening the grid. */
  nearest?: boolean
  /** Hovered path index, or -1 after leaving it. */
  onHighlight?: (index: number) => void
  symbol?: number
  count?: number
  radius?: number
  cue?: (index: number) => void
}
export declare function globe(canvas: HTMLCanvasElement, paths: readonly string[], options?: Surface): {
  grid(value: boolean): void
  pause(value: boolean): void
  destroy(): void
}
