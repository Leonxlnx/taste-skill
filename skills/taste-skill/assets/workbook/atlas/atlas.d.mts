/** Right ascension, declination and angular radius in degrees. */
export type AtlasField = readonly [ra: number, dec: number, radius: number]
export type AtlasSkyStar = readonly [ra: number, dec: number, magnitude: number]

/** A labelled star also needs both offsets in the 936-unit drawing square. */
export type AtlasStar = AtlasSkyStar | readonly [
  ra: number, dec: number, magnitude: number, label: string, dx: number, dy: number
]

export interface AtlasPlate {
  title: string
  edition: string
  note: string
  description: string
  field: AtlasField
  stars: readonly AtlasStar[]
  /** Each path connects zero-based indices into this plate's stars. */
  lines: readonly (readonly [number, number, ...number[]])[]
  caption: readonly [ra: number, dec: number]
}

export interface AtlasOptions {
  plates: readonly AtlasPlate[]
  /** The wider field shared by all plates. */
  field: AtlasField
  sky?: readonly AtlasSkyStar[]
  /** Zero-based plate index. Defaults to 0 and must exist in plates. */
  initial?: number
  source?: string
  /** Defaults to the nearest language tag. German tags select German controls. */
  lang?: string
}

/** Mount the chart. The returned function disconnects observers and removes the chart once. */
export function mount(root: HTMLElement, options: AtlasOptions): () => void
