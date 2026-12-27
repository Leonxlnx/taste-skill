/** Local times in 24-hour HH:MM format, departing and arriving on the same day. */
export type Service = readonly [departure: string, arrival: string];

export interface Options {
  stops: readonly [origin: string, transfer: string, destination: string];
  /** Supply two to eight trips that match an outbound connection. */
  inbound: readonly Service[];
  outbound: readonly Service[];
  /** Minimum whole minutes for the transfer. Defaults to 5. */
  minimum?: number;
  /** Zero-based index in the sorted results. Defaults to 0. */
  initial?: number;
  note?: string;
  /** Optional illustrations are cloned into the board. */
  ship?: Element;
  train?: Element;
}

/** Append a board. Each returned disposer removes only its own board and handlers. */
export function mount(root: Element, options: Options): () => void;
