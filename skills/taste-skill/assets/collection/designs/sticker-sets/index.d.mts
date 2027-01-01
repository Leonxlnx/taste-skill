export interface Sticker {
  label: string
  src: string
  /** Upper left coordinates and side length on a 100 × 100 board. */
  x: number
  y: number
  size: number
  /** Degrees clockwise. */
  angle: number
  paper: string
  ink: string
  kind: 'stamp' | 'frame' | 'block' | 'cutout'
  /** Inset of the art on each side, relative to sticker size. */
  padding: number
  pattern: 'none' | 'check' | 'dots' | 'stripe'
  preserveColor: boolean
}
export interface SetArt {
  title: string
  links?: { from: number; to: number }[]
  items: Sticker[]
}
export interface Options {
  alt: string
  background: string
  ink: string
  /** Thickness of lines in board units. */
  line: number
  /** Distance between boards, in board widths. */
  spacing: number
  margin: number
  texture: number
  patternSize: number
  phoneSize: number
  /** Rotation step on activation, in degrees. */
  step: number
  interactive: boolean
  groups: SetArt[]
  onChange?: (groupIndex: number, itemIndex: number, sticker: Sticker) => void
}

export declare function mount(root: HTMLElement, options: Options): () => void
