export interface Light {
  /** Six-digit hex including #. */
  dye?: string
  depth?: string
  fire?: string
  paper?: string
  /** Keep this side clear. Auto reserves the top on tall canvases. */
  side?: 'left' | 'right' | 'top' | 'bottom' | 'auto'
  quiet?: number
  x?: number | null
  y?: number | null
  angle?: number | null
  scale?: number
  aperture?: number
  intensity?: number
  grain?: number
  turn?: number
}
export interface Dyeplate {
  readonly turn: number
  set(changes: Light): void
  finish(): void
  destroy(): void
}
export function dyeplate(canvas: HTMLCanvasElement, options?: Light & { interactive?: boolean }): Dyeplate | null
