export interface Options {
  /** Locale for currency formatting and sorting. Defaults to en-GB. */
  locale?: Intl.LocalesArgument;
  /** Currency code for costs stored in cents. Defaults to GBP. */
  currency?: string;
  /** Base animation duration in milliseconds. Defaults to 500. */
  duration?: number;
}

/** Bind a cost sheet. Dispose before replacing rows to restore the initial order. */
export function mount(root: Element, options?: Options): () => void;
