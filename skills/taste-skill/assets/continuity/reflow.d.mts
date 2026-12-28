export type Rect = [number, number, number, number]
export type Fit = { size: number, positions: [number, number][] }
export type TextRun = {
  measure(): void
  fit(box: Rect, limits?: { align?: number, maxSize?: number, maxLines?: number }): Fit
  paint(fit: Fit): void
  destroy(): void
}
export function flowingText(node: HTMLElement, options?: {
  gap?: number, leading?: number, cap?: number
}): TextRun
export function turnLines(start: Fit, end: Fit, t: number): Fit
export function ease(t: number, start?: number, end?: number): number
export function mix<T>(from: T, to: T, t: number): T
export function createReflow<S, F>(options: {
  viewport: HTMLElement
  initial: S
  layout(state: S, box: { width: number, height: number }): F
  render(frame: F): void
  interpolate?(from: F, to: F, t: number): F
  duration?: number
  texts?: readonly TextRun[]
}): {
  update(next?: S, options?: { animate?: boolean }): void
  refresh(): void
  destroy(): void
}
