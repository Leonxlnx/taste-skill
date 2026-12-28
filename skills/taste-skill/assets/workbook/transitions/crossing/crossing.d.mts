export interface CrossingFrame {
  readonly progress: number
  readonly exit: number
  readonly enter: number
}
export interface Crossing {
  readonly current: CrossingFrame | null
  refresh(): void
  dispose(): void
}
export interface CrossingOptions {
  from: Element
  to: Element
  layer?: HTMLElement
  paint?: (frame: CrossingFrame | null) => void
  minWidth?: number
  at?: number
}
export function crossing(stage: HTMLElement, options: CrossingOptions): Crossing
