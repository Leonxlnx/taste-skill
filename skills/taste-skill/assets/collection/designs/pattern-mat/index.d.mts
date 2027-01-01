export interface Options {
  /** Paper color beneath the print. */
  paper?: string
  /** Tint applied to the printed areas. */
  ink?: string
  /** Optional local or embedded image to replace the botanical printing block. Dark areas receive more ink. */
  image?: string
  /** Optional local or embedded foreground image. Leave empty to render only the mat. */
  media?: string
  /** Fraction of the frame reserved around optional media, from zero to 0.45. */
  inset?: number
  /** Opacity of the printed ink, from zero to one. */
  contrast?: number
  /** Rotation in degrees. */
  angle?: number
  /** Tile the printing block across the frame. */
  repeat?: boolean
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
