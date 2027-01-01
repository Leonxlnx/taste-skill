export interface Options {
  /** Eight colors around the mesh, starting at the left edge and ending at its luminous center. */
  colors?: string[]
  /** Diffusion between neighboring colors, from 0.52 to 1.8. */
  softness?: number
  /** Rotation in degrees. */
  angle?: number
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
