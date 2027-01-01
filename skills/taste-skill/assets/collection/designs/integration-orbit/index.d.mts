export interface Integration { name: string; src: string }
export interface Options {
  center: Integration
  items: Integration[]
  background: string
  opacity: number
  desaturate: number
  diameter: number
  iconSize: number
  centerSize: number
  /** Revolutions per minute. Negative values reverse the rotation. */
  speed: number
  /** Starting angle in degrees. */
  phase: number
  interactive: boolean
  onSelect?: (selection: Integration | null) => void
}

export declare function mount(root: HTMLElement, options: Options): () => void
