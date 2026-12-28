export interface Part {
  box: readonly [x: number, y: number, width: number, height: number]
  lift?: number
  grain?: number
  paint(c: CanvasRenderingContext2D): void
  pose?(c: CanvasRenderingContext2D, progress: number): void
}
export interface Design {
  width: number
  height: number
  parts: readonly Part[]
}
export interface Options {
  grip?: HTMLElement
  button?: HTMLButtonElement
  seed?: number
  onChange?(folded: boolean): void
}
export interface Stage {
  readonly texture: HTMLCanvasElement
  readonly progress: number
  fold(folded: boolean): void
  toggle(): void
  destroy(): void
}
export type CreateCanvas = (width: number, height: number) => HTMLCanvasElement
export type Draw = ((progress: number) => void) & { destroy(): void }
export function random(seed: number): () => number
export function stock(create: CreateCanvas, seed?: number): HTMLCanvasElement
export function render(canvas: HTMLCanvasElement, design: Design, create: CreateCanvas,
  width: number, texture?: CanvasImageSource): Draw
export function mount(canvas: HTMLCanvasElement, design: Design, options?: Options): Stage
