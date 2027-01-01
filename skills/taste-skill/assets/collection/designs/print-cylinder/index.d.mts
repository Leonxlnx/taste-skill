export interface Options {
  label: string
  /** One angular slot per image. Six to eighteen prints give a readable band. */
  images: {
    src: string
    alt: string
    /** Focus of the cover crop in percent. */
    x?: number
    y?: number
  }[]
  paper?: string
  /** Index of the first near print, counting from zero. */
  start?: number
  /** Radius divided by viewing distance. Larger values enlarge the near side. */
  depth?: number
  /** Degrees the viewer looks down onto the ring. */
  tilt?: number
  /** Clockwise rotation of the entire assembly in degrees. */
  roll?: number
  /** Yaw of the lead print in degrees relative to the centre line. */
  offset?: number
  /** Maximum width of the band in percent of its host. */
  span?: number
  /** Width-to-height ratio of an unrolled print. */
  aspect?: number
  /** Keep original proportions inside the curved sector or crop to its edges. */
  fit?: 'original' | 'cover'
  /** Fraction of each angular slot occupied by paper. */
  fill?: number
  /** Brightness of the back row, from 0 to 1. */
  reverseLight?: number
  /** Mirror art on the inside of the ring to keep titles legible. */
  readableBack?: boolean
  /** Extra optical blur at the right edge in mip levels. Zero disables it. */
  edgeSoftness?: number
  /** Animation time for a single step in milliseconds. */
  settle?: number
}

export declare function mount(root: HTMLElement, options: Options): () => void

/** Event details on the element supplied to mount. Indices start at zero. */
export type CylinderChange = CustomEvent<{ index: number, count: number, alt: string }>
export type CylinderSeek = CustomEvent<{ index: number, immediate?: boolean, silent?: boolean }>

