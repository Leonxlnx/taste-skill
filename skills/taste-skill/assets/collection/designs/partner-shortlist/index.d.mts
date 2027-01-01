export interface Options {
  items: { name: string; src: string; description: string; scale: number; included: boolean; action: string }[]
  first: number
  label: string
  addLabel: string
  removeLabel: string
  font: string
  captionFont: string
  paper: string
  ink: string
  tile: string
  accent: string
  actionInk: string
  showBand: boolean
  angle: number
  rows: number
  depth: number
  shadow: number
  duration: number
  selectedLabel: string
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
