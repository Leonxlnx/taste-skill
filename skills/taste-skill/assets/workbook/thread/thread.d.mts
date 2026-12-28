export interface Note {
  name: string;
  text: string;
}

export interface Thread {
  /** UTF-16 offset in a plain paragraph, or null for a mark already in the markup. */
  start: number | null;
  quote: string;
  notes: Note[];
  resolved: boolean;
}

/** Existing marks can supply the quote. Restoring a plain paragraph needs start and quote. */
export interface SavedThread {
  start?: number | null;
  quote?: string;
  notes?: readonly Note[];
  resolved?: boolean;
}

export interface Options {
  /** Name used for new notes. Defaults to "You". */
  author?: string;
  /** Entries keyed by paragraph ID. */
  threads?: Record<string, SavedThread>;
  /** Receive the complete discussion after posting, resolving or reopening. */
  onChange?: (id: string, thread: Thread) => void;
}

/** Dispose to remove discussion controls and generated marks, discarding unposted drafts. */
export function mount(root: Element, options?: Options): () => void;
