export interface Options {
  /** Background color. */
  paper?: string
  /** Color of the lines. */
  ink?: string
  /** Line opacity, from zero to one. */
  opacity?: number
  /** Nominal stroke width in CSS pixels before responsive adjustment. */
  lineWidth?: number
  /** Distance between neighboring curves, from 0.52 to 2.8. */
  spacing?: number
  /** Irregularity of the curves, from zero to 2.3. */
  warp?: number
  /** Relative scale of the artwork. */
  scale?: number
  /** Strength of fine texture, from zero to one. */
  grain?: number
  /** Deterministic variation, from zero to 2147483647. */
  seed?: number
  /** Optional animation speed from zero to four. Zero keeps the artwork still. */
  speed?: number
}

export declare function mount(root: HTMLElement, options: Options): () => void
