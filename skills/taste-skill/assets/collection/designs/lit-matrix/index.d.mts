export interface Mark {
  label: string
  /** A transparent PNG or WebP. */
  src: string
  /** Keep original colors instead of using the artwork as a mask. */
  preserveColor: boolean
  /** Optical correction per source. Range 0.48 to 1.32. */
  scale: number
}
export interface Center extends Mark { face: string }
export interface Tool extends Mark { from: string; to: string }
export interface Options {
  alt: string
  background: string
  material: string
  center: Center
  /** Set false to show each mark once and reserve a clear area under the central button. */
  repeat?: boolean
  /** Accessible control prefix before the initial logo name. */
  resetLabel?: string
  /** Tools cycle across successive rows only when repeat is enabled. */
  items: Tool[]
  columns: number
  rows: number
  /** Row offset in pitches. Range −0.46 to 0.46. */
  stagger: number
  /** Tile width as a fraction of pitch. Range 0.52 to 0.9. */
  fill: number
  /** Width of the center tile in tile widths. */
  centerSize: number
  /** Corner radius as a fraction of tile width. */
  radius: number
  light: number
  falloff: number
  /** Selection wave time in milliseconds. Use 0 for instant selection. */
  duration: number
  interactive: boolean
  /** Index is the rendered tile position, or −1 on reset. */
  onSelect?: (mark: Center | Tool, index: number) => void
}

export declare function mount(root: HTMLElement, options: Options): () => void
