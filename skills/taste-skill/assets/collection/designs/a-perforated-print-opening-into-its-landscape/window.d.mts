export interface PrintOptions {
  /** Use entry for ordinary-flow sections, including a short closing view. */
  travel?: 'sticky' | 'entry'
  /** The still view to use for reduced motion. Defaults to the full image. */
  rest?: 'image' | 'print'
  /** Stage at the start of the track. Use top zero for sticky travel. */
  stage: HTMLElement
  /** Absolute at top / left zero with border-box sizing. */
  sheet: HTMLElement
  /** CSS-positioned, untransformed destination. Keep it independent of the sheet. */
  slot: HTMLElement
  /** Travel from print to full bleed. With reduced motion the full image stays visible. */
  reverse?: boolean
  rotation?: number
  /** Fractions of the available sticky travel, 0 to 1. */
  start?: number
  end?: number
  ease?: (fraction: number) => number
  onFrame?: (printAmount: number, linearProgress: number) => void
}
export declare function mountPrint(track: HTMLElement, options: PrintOptions): () => void
