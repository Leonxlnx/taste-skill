export type MotifKind = 'pencil' | 'clip' | 'swatches' | 'scissors' | 'protractor' | 'tape' | 'ruler' | 'binder'
export interface Motif {
  /** Native drawing, also used if the replacement image fails to load. */
  kind: MotifKind
  edge: 'top' | 'right' | 'bottom' | 'left'
  /** Fraction along the edge, measured from left or top. */
  at: number
  /** Center distance inward from the edge in design units at 1000 by 570. */
  inset: number
  /** Nominal span in the same units. The layout may shrink it to avoid collisions. */
  size: number
  /** Clockwise rotation in degrees in the landscape composition. */
  angle: number
  /** Zero-based palette index. */
  color: number
  /** Replace the drawing with a tightly trimmed transparent raster. */
  src?: string
}
export interface Options {
  /** Set to 'transparent' for a cutout overlay. */
  paper: string
  ink: string
  colors: string[]
  /** Outline width in design units, from 1 to 10. */
  stroke: number
  /** 0.3 to 2.6. */
  scale: number
  /** Zero keeps exact authored positions. Other seeds vary angles and offsets. */
  seed: number
  /** Zero for still artwork. Up to four for gentle rotation. */
  speed: number
  /** Fractional center and dimensions of the protected region in actual frame coordinates. */
  centerX: number
  centerY: number
  clearWidth: number
  clearHeight: number
  /** Rotate the composition clockwise on portrait frames. The protected region stays upright. */
  turnPortrait: boolean
  /** Earlier entries have priority when space is tight. */
  motifs: Motif[]
}
export interface Placement {
  index: number
  x: number
  y: number
  size: number
  /** Clockwise degrees after portrait adaptation. */
  angle: number
}
export interface BorderLayout {
  window: { x: number, y: number, width: number, height: number }
  placements: Placement[]
  stroke: number
}
/** Compute positions in output CSS pixels, with no DOM dependency. */
export declare function layoutBorder(width: number, height: number, options: Options): BorderLayout
/** Draw a still into an existing canvas at its intrinsic resolution. */
export declare function paintBorder(canvas: HTMLCanvasElement, options: Options): Promise<BorderLayout>
export declare function mount(root: HTMLElement, options: Options): () => void
