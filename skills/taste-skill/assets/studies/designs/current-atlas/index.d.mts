export interface VectorLayer {
  /** Equirectangular RGB image, west to east from -180°, north to south.
   *  Red and green record signed east and north values. 128 encodes zero.
   *  Use a lossless image at its native resolution.
   */
  src: string
  label: string
}
export interface Probe {
  longitude: number
  latitude: number
  /** Wind components and magnitude of the sampled vector in m/s. */
  east: number
  north: number
  speed: number
  directionFrom: number
  index: number
}
export interface Options {
  title: string
  instructions: string
  /** White land on black water in equirectangular projection. */
  mask: string
  fields: VectorLayer[]
  initial?: number
  period: string
  play?: string
  pause?: string
  unavailable?: string
  paper?: string
  ink?: string
  ocean?: string
  land?: string
  coastline?: string
  stream?: string
  trails?: string
  font?: string
  longitude?: number
  latitude?: number
  radius?: number
  zoom?: number
  gridOpacity?: number
  /** Full scale component value at byte 255, in m/s. */
  range?: number
  /** Wind speed mapped to the brightest color. */
  peak?: number
  particles?: number
  speed?: number
  autoplay?: boolean
  onChange?: (index: number) => void
  onProbe?: (value: Probe) => void
}
export function mount(root: HTMLElement, options: Options): () => void
