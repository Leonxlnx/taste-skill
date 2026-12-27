export interface Options {
  /** Initial copy. Defaults to the input's value. */
  text?: string;
  /** Scene name. Defaults to data-context, then the first available scene. */
  context?: string;
}

/** Bind the specimen. Dispose to stop animations and remove the measuring span. */
export function mount(root: HTMLElement, options?: Options): () => void;
