export interface Phrase {
  label: string
  image: string
  alt: string
  background: string
  ink: string
  /** Radius of the type patch as a fraction of its height. */
  corner: number
  artFirst: boolean
  /** Ground and alternate check colors for the image tile. */
  tile: string
  accent: string
  /** Grid side count. Zero leaves a solid ground. */
  checks: number
  /** Number of motifs per side of the image tile. */
  columns: number
  /** Zero uses the square crop, one a disc, two or more repeat a radial slice. */
  segments: number
  /** Motif angle in degrees. */
  rotation: number
  /** Separation between radial slices, relative to their radius. */
  separation: number
  /** Center of the sample in normalized photograph coordinates. */
  centerX: number
  centerY: number
  /** Sample diameter divided by the shorter image dimension. */
  crop: number
}

export interface Options {
  font: string
  weight: number
  /** Tracking in em. */
  tracking: number
  /** Font size, side padding and gap in units of one tile height. */
  letterScale: number
  padding: number
  gap: number
  /** Outer inset as a fraction of each frame dimension. */
  margin: number
  align: 'left' | 'center' | 'right'
  background: string
  /** Reveal duration in milliseconds. */
  duration: number
  items: Phrase[]
  onToggle?: (item: Phrase, index: number, showingPhoto: boolean) => void
}

export declare function mount(root: HTMLElement, options: Options): () => void
