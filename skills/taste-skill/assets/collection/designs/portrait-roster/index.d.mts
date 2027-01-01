export interface Options {
  items: { name: string; year: string; role: string; src: string; alt: string; framing: string; sourceSize: string; focusX: number; focusY: number; zoom: number; paper: string; ink: string }[]
  label: string
  fullLabel: string
  detailLabel: string
  first: number
  wrap: boolean
  swipe: number
  duration: number
  font: string
  captionFont: string
  weight: number
  tracking: number
  typeScale: number
  maxType: number
  minType: number
  paper: string
  ink: string
  activePaper: string
  activeInk: string
  expansion: number
  rules: number
  captionWeight: number
  twoLines: boolean
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
