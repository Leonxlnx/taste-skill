export interface Mark {
  name: string
  src: string
  /** Center coordinates as percentages of the field. */
  x: number
  y: number
  phoneX?: number
  phoneY?: number
  color?: string
  size?: number
}
export interface Options {
  marks: Mark[]
  background: string
  tile: string
  grid: string
  shadow: string
  gridOpacity: number
  shadowOpacity: number
  tileSize: number
  markSize: number
  gridSize: number
  /** Pointer parallax amplitude. Use zero to disable. */
  tilt: number
  speed: number
  rounding: number
  description: string
}

export declare function mount(root: HTMLElement, options: Options): () => void
