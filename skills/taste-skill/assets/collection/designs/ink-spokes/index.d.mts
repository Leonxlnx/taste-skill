export type SymbolName = 'tape' | 'mic' | 'record' | 'bolt' | 'keys' | 'speaker' | 'note' | 'wave' | 'phones' | 'pick'
export type Fill = 'paper' | 'ink' | 'dots' | 'accent'
export interface SymbolArt {
  title: string
  icon: SymbolName
  /** Optional square transparent asset. A nonempty URL overrides the drawn symbol. */
  image: string
  /** Radius where a connector meets a supplied image, relative to the image box. */
  contact?: number
  fill: Fill
  /** Relative size. */
  scale: number
  /** Clockwise rotation in degrees. */
  tilt: number
}
export interface Branch extends SymbolArt {
  /** Radial distance relative to the ring. */
  reach: number
  /** Offset in fractions of a full node interval. */
  shift: number
}
export interface Options {
  label: string
  center: SymbolArt
  items: Branch[]
  paper: string
  ink: string
  accent: string
  /** Angle of the first branch in degrees, clockwise from the right. */
  angle: number
  /** Width-to-height ratio of the radial arrangement. */
  aspect: number
  spread: number
  /** Empty margin as a fraction of the available short side. */
  margin: number
  /** Relative brush thickness, roughness and dot pitch. */
  stroke: number
  roughness: number
  halftone: number
  interactive: boolean
  /** Duration of the accent stroke in milliseconds. */
  duration: number
  onSelect?: (branch: Branch | null, index: number | null) => void
}

export declare function mount(root: HTMLElement, options: Options): () => void
