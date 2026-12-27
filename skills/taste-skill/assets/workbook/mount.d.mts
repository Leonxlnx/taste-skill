export const recipe: MotionRecipe & {
  readonly id: string
  readonly job: string
  readonly detail: string
}
/** Returns null when the root or any unique actor is unavailable. */
export function mount(
  root: Element | Document | DocumentFragment | null | undefined,
  options?: MotionOptions
): Omit<MotionPlayer, 'ready'> | null
