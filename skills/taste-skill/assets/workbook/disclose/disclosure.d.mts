/** The optional timeline and the recipe come from the same workbook. */
export interface DisclosureRecipe {
  readonly event: string
  readonly id?: string
  readonly actors?: Readonly<Record<string, string>>
}
export interface DisclosureOptions<T extends DisclosureRecipe> {
  recipe?: T
  timeline?: (recipe: T, actors: Record<string, Element>, options: { initial: number }) => {
    readonly ready: boolean
    play(open: boolean): void
    destroy(): void
  }
}

/** Enhance native details in this subtree. Call the returned cleanup on unmount. */
export function disclosures<T extends DisclosureRecipe = DisclosureRecipe>(
  root: Element | Document | DocumentFragment,
  options?: DisclosureOptions<T>
): () => void
