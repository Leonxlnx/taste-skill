export interface Tile {
  title: string
  summary: string
  category: string
  tag: string
  alt: string
  src: string
  /** Optional destination. Leave blank to open the full image. */
  href: string
}
export interface Options {
  font?: string
  label: string
  paper: string
  panel: string
  backing: string
  ink: string
  muted: string
  edge: string
  radius: number
  gap: number
  inset: number
  columns: number
  items: Tile[]
  onOpen?: (item: Tile, index: number) => void
}

export declare function mount(root: HTMLElement, options: Options): () => void
