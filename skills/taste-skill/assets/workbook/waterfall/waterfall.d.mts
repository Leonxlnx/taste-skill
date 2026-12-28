/** Stage lengths are positive integer milliseconds. */
export type Stage = readonly [name: string, milliseconds: number];

/** All values are in milliseconds. */
export interface Stats {
  ready: number;
  start: number;
  wait: number;
  /** Reduction in source time. */
  earlier: number;
  /** Reduction in total elapsed time. */
  saved: number;
  total: number;
}

export interface Options {
  title?: string;
  setup?: readonly Stage[];
  input?: Stage;
  /** Original duration must exceed the faster one and be at least as long as input. */
  source?: readonly [name: string, original: number, faster: number];
  finish?: readonly [Stage, ...Stage[]];
  choices?: readonly [original: string, optimized: string];
  group?: string;
  locale?: string;
  waitText?: string;
  savedText?: string;
  /** Start with the faster source. Defaults to false. */
  optimized?: boolean;
  /** Write a plain-text summary on mount and after each transition. */
  describe?: (stats: Stats) => string;
}

/** Dispose to cancel the pending frame and remove the chart and its controls. */
export function mount(root: Element, options?: Options): () => void;
