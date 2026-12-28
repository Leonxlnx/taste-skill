export interface Options {
  /** Positive travel time for each part in milliseconds. Defaults to 220. */
  travel?: number;
  /** Delay between parts in milliseconds. Defaults to 32. */
  stagger?: number;
}

/** Bind the mark. The returned function cancels animations and removes listeners. */
export function mount(root: Element, options?: Options): () => void;
