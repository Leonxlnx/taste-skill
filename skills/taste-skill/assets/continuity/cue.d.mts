export type Stop = readonly [element: number, viewport: number];
export type CueOptions = {
  from?: Stop;
  to?: Stop;
  /** A scrollable ancestor. Omit for window. */
  root?: HTMLElement | null;
  /** State to present on direct interaction, for print and in reduced motion. */
  still?: number;
  /** 'activate' keeps a moving target still from pointer down to click. False leaves control to the caller. */
  protect?: boolean | 'activate';
};
export function position(top: number, height: number, port: number, from: Stop, to: Stop): number;
export function cue(element: Element, update: (progress: number) => void, options?: CueOptions): {
  finish(): void;
  destroy(): void;
  refresh(): void;
};
