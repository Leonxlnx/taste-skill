export interface Options {
  items: { name: string; src: string; color: string; ink: string; phase: number; angle: number }[]
  font: string
  weight: number
  paper: string
  transparent: boolean
  arc: number
  inset: number
  spacing: number
  printSize: number
  curve: number
  light: number
  grain: number
  shine: number
  shadow: number
  tempo: number
  damping: number
  spin: number
  interactive: boolean
  label: string
  action: string
  wrapBelow: number
  splitAfter: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
