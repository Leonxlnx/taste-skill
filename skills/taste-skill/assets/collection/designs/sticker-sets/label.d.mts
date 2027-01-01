export interface LabelOptions {
  top?: string
  bottom?: string
  /** Set root aspect-ratio to 1.55 for oval and 1 for round. */
  shape?: 'oval' | 'round'
  /** Type size, tracking and border width in units of a 620-unit face. */
  size?: number
  gap?: number
  stroke?: number
  ink?: string
  paper?: string
  weight?: number
  /** Start offsets in percent. */
  upperOffset?: number
  lowerOffset?: number
}
export declare function printLabel(root: HTMLElement, options?: LabelOptions): () => void
