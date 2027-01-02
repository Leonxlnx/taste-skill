export interface WordSpaceOptions {
  /** Fraction of the composition occupied by the open crop, between 0 and 0.8. */
  opening?: number
  /** In milliseconds. Zero keeps the HTML layout. */
  duration?: number
  /** In milliseconds. Only applies to the automatic entrance. */
  delay?: number
  /** Set false to couple the words to an external timeline. */
  autoplay?: boolean
}
export type WordSpaceControl = (() => void) & {
  scrub(position: number): void
  resize(): void
}
export declare function bindWordSpace(host: HTMLElement, options?: WordSpaceOptions): WordSpaceControl
