export interface Options<Root extends Element = Element> {
  /** Receive checked radio values keyed by name, and the original root, on mount and change. */
  onChange?: (values: Record<string, string>, root: Root) => void;
}

/** Dispose to remove generated layers and listeners and restore the initial preview state. */
export function mount<Root extends Element>(root: Root, options?: Options<Root>): () => void;
