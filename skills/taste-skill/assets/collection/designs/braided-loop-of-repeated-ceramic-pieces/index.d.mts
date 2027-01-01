export interface Options {
  pointerX: number
  pointerY: number
  lag: number
  follow: boolean
  returnHome: boolean
  paper: string
  label: string
  colors: string[]
  scale: number
  columns: number
  rows: number
  twist: number
  span: number
  tilt: number
  azimuth: number
  pinLength: number
  gap: number
  softness: number
  highlight: number
  scallop: number
  lobes: number
  speed: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
