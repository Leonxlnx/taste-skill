export interface Options {
  /** Positive integer number of slots. Defaults to 3. */
  capacity?: number;
  /** Defaults to en-US. */
  locale?: Intl.LocalesArgument;
  /** Two-decimal currency code. Defaults to USD. */
  currency?: string;
  /** Receive product names in slot order, including duplicates. */
  onReview?: (names: string[], totalCents: number) => void;
}

/** Bind the box. Dispose to remove generated slots and clear the summary. */
export function mount(root: Element, options?: Options): () => void;
