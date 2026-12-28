export type Control = HTMLButtonElement | HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

/** History runs from oldest to newest and takes precedence over initial. */
export type History<State> = readonly [State, ...State[]];

export type Options<State> = (
  | { initial: State; history?: History<State> }
  | { initial?: State; history: History<State> }
) & {
  /** Maximum retained states. Defaults to 80, with a minimum of 2. */
  limit?: number;
  /** Called for user actions other than undo and redo. Return the same state to skip an edit. */
  reduce: (state: State, action: string, control: Control) => State;
  /** Return the shared panel key. The first action is "init", with the current state as fallback previous. */
  render: (state: State, previous: State, action: string) => string;
};

/** Dispose to remove listeners and settle transitions on the last rendered state. */
export function mount<State>(root: Element, options: Options<State>): () => void;
