export interface Options {
  /** Zero-based index of the initially selected volume. Defaults to 0. */
  initial?: number;
  /** Format a zero-based spread index and the volume's spread count. */
  format?: (index: number, total: number) => string;
}

/** Bind the shelf. Dispose to close the reader and forget reading positions. */
export function mount(root: Element, options?: Options): () => void;
