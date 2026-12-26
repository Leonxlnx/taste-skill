/** Left, top, width, height. */
export type InlayRect = readonly [number, number, number, number]
export interface InlayShot {
  /** Source pixels. Defaults to the entire image. */
  crop?: InlayRect | null
  /** Source pixels. Must lie inside the crop. */
  lift?: InlayRect | null
  /** Region to center in the inspector. Defaults to the lift or crop. */
  focus?: InlayRect | null
  /** Lift magnification, from 1 to 2.5. Defaults to 1.14. */
  gain?: number
}
export interface InlayScene extends InlayShot {
  label: string
  title?: string
  body?: string
  /** Overrides used below 610 CSS pixels of stage width. */
  compact?: InlayShot
}
export interface InlayOptions {
  scenes: readonly InlayScene[]
  initial?: number
  label?: string
  labels?: Partial<Record<'inspect' | 'select' | 'dialog' | 'fit' | 'detail' | 'out' | 'in' | 'close' | 'pan', string>>
}
export interface Inlay {
  /** Resolves false on failure, cancellation or supersession. */
  readonly ready: Promise<boolean>
  readonly error: unknown
  readonly index: number
  go(index: number, options?: { animate?: boolean }): void
  inspect(options?: { full?: boolean }): void
  destroy(): void
}
export function inlay(root: HTMLElement | null, options: InlayOptions): Inlay | null
export function inlayFrame(
  scene: InlayScene,
  source: readonly [number, number],
  stage: readonly [number, number],
  options?: { from?: InlayScene, progress?: number }
): {
  /** Source pixels. */
  crop: InlayRect
  focus: InlayRect
  lift: InlayRect | null
  /** Destination rectangles in CSS pixels. */
  base: InlayRect
  raised: InlayRect | null
  amount: number
}
