export interface Variant {
  material: string;
  size: string;
  /** Price in major currency units. */
  price: number;
  /** Integer quantity available. */
  stock: number;
}

export interface Options<Row extends Variant = Variant> {
  /** Inventory rows consulted on each refresh. Defaults to an empty list. */
  variants?: readonly Row[];
  /** Defaults to the browser locale. */
  locale?: Intl.LocalesArgument;
  /** Defaults to USD. */
  currency?: string;
  /** Unavailable label. Defaults to "Sold out". */
  empty?: string;
  remaining?: (count: number) => string;
  /** Runs on mount and every refresh. Missing combinations yield undefined. */
  onChange?: (row: Row | undefined) => void;
}

/** Dispose to unbind the form and restore radio descriptions, keeping the preview. */
export function mount<Row extends Variant = Variant>(
  root: HTMLFormElement,
  options?: Options<Row>
): () => void;
