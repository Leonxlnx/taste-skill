export type View = 'original' | 'suggestion'
export type Target = Element | string
export type Pair = Target | readonly [original: Target, suggestion: Target]

export type Change =
  | { state: 'review', view: View }
  | { state: 'accepted', view: 'suggestion' }
  | { state: 'rejected', view: 'original' }

export interface Options {
  /** Defaults to the suggestion. */
  initial?: View
  /** Wrapper elements or selectors, or ordered pairs of siblings. */
  pairs?: Iterable<Pair> | ArrayLike<Pair>
  onChange?: (change: Change) => void
}

/** Cleanup removes listeners and restores the attributes changed by this instance. */
export function mount(root: HTMLElement, options?: Options): () => void
