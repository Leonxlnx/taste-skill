export interface Options {
  image: string
  zoom: number
  focusX: number
  focusY: number
  pointerX: number
  pointerY: number
  lag: number
  follow: boolean
  returnHome: boolean
  label: string
  paper: string
  colors: string[]
  speed: number
  seed: number
  scanWidth: number
  scanHeight: number
  lines: number
  traces: number
  exposure: number
  dimming: number
  cornerLength: number
  patternWeight: number
  anchors: { x: number; y: number }[]
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
