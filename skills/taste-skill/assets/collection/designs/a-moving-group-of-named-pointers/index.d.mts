export interface Options {
  font: string
  image: string
  pointerX: number
  pointerY: number
  lag: number
  follow: boolean
  returnHome: boolean
  label: string
  paper: string
  colors: string[]
  people: { name: string; x: number; y: number; endX: number; endY: number; swatch: number; delay: number }[]
  speed: number
  travel: number
  compact: number
  pointSize: number
  tagSize: number
  radius: number
  proof: boolean
  registration: boolean
  proofWidth: number
  aspect: number
  focusX: number
  focusY: number
  margin: number
  guide: string
  shape: string
  dots: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
