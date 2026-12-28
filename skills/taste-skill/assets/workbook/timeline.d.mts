/** Accept literal recipes and JSON imports. The compiler checks cues at runtime. */
export interface MotionRecipe {
  readonly event: string
  readonly actors: Readonly<Record<string, string>>
  readonly cues: readonly (readonly (number | string)[])[]
  readonly origin?: Readonly<Record<string, string>>
}
export interface MotionOptions {
  initial?: number
  trigger?: Element
  media?: MediaQueryList
}
export interface MotionPlayer {
  readonly ready: boolean
  play(activeState?: boolean): void
  seek(progress: number): void
  destroy(): void
}
export function compileMotion(recipe: MotionRecipe): {
  event: string
  total: number
  tracks: { key: string, frames: Keyframe[], delay: number, duration: number, easing: string }[]
}
export function timeline(
  recipe: MotionRecipe,
  elements: Readonly<Record<string, Element | null | undefined>>,
  options?: MotionOptions
): MotionPlayer
