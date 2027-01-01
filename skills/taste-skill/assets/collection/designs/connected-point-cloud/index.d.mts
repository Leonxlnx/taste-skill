export interface Options {
  font: string
  captionFont: string
  paper: string
  ink: string
  colors: string[]
  axes: { name: string; unit: string; low: number; high: number }[]
  items: { id: string; name: string; x: number; y: number; z: number }[]
  links: { from: string; to: string }[]
  first: number
  angle: number
  tilt: number
  scale: number
  radius: number
  stroke: number
  extensions: number
  labels: number
  precision: number
  label: string
  chooseLabel: string
  relatedLabel: string
  noLinks: string
  empty: string
  resetLabel: string
  help: string
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
