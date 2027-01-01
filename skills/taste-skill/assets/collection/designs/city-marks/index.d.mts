export interface Mark {
  /** Stable unique name for link endpoints and assistive technology. */
  name: string
  longitude: number
  latitude: number
  /** Display text. Newlines are preserved. */
  wordmark: string
  /** A nonempty local or uploaded logo takes precedence over wordmark. */
  src: string
  font: string
  weight: number
  /** Letter spacing in em. */
  tracking: number
  italic: boolean
  /** Width multiplier for this tile. */
  width: number
  /** Preferred screen offsets from the location, in globe radii. */
  offsetX: number
  offsetY: number
}

export interface Link {
  from: string
  to: string
  /** Additional altitude at the midpoint, in globe radii. */
  lift: number
}

export interface Options {
  label: string
  /** White land on black, north at top, equirectangular projection. */
  landMask: string
  /** Palette values use six-digit hex notation. */
  paper: string
  seaTop: string
  seaBottom: string
  landTop: string
  landBottom: string
  link: string
  tile: string
  ink: string
  scale: number
  markScale: number
  maxMarks: number
  centerX: number
  centerY: number
  longitude: number
  latitude: number
  roll: number
  /** Rocking amplitude in degrees. */
  sway: number
  /** Duration of a cycle in seconds before applying speed. */
  cycle: number
  speed: number
  interactive: boolean
  marks: Mark[]
  links: Link[]
  onSelect?: (mark: Mark | null) => void
}

export declare function mount(root: HTMLElement, options: Options): () => void
