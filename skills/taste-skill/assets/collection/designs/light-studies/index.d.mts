export interface SymbolArt {
  label: string
  src: string
  scale: number
  /** In-plane rotation, in degrees. */
  angle: number
  /** Use dark or light for single-ink illustrations with opaque backgrounds. */
  mask?: 'alpha' | 'dark' | 'light'
  lamp?: string
}
export interface Options {
  alt: string
  background: string
  surface: string
  rim: string
  hot: string
  lamp: string
  outline: string
  columns: number
  phoneColumns: number
  /** Gutter as a fraction of the smaller cell dimension. */
  gap: number
  size: number
  /** 0 is left, 1 is right. */
  align: number
  weight: number
  spacing: number
  glow: number
  grain: number
  roughness: number
  /** Coverage at which a pixel joins a mask, from 0.04 to 0.98. */
  threshold: number
  duration: number
  interactive: boolean
  items: SymbolArt[]
  onSelect?: (item: SymbolArt | null, index: number) => void
}

export declare function mount(root: HTMLElement, options: Options): () => void
