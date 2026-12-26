type Point = [number, number]
interface Turn {
  pivot: Point
  angle?: number
}
export function rollPlan(options: Turn & {
  viewport: Point
  image: Point
  anchor?: Point
}): {
  x: number
  y: number
  start: number
  end: number
  at(progress: number): { angle: number, scale: number }
}
export function registeredRoll(stage: HTMLElement, options: Turn & {
  controls: HTMLElement
  matte?: Point[]
  anchor?: Point | ((width: number, height: number) => Point)
  duration?: number
  onFrame?: (progress: number) => void
  onSelect?: (index: 0|1) => void
}): {
  readonly value: number
  go(index: 0|1, instant?: boolean): void
  destroy(): void
}
