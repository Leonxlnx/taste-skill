export interface Options {
  pointerX: number
  pointerY: number
  lag: number
  follow: boolean
  returnHome: boolean
  paper: string
  ink: string
  colors: string[]
  label: string
  speed: number
  centerImage: string
  paintImage: string
  angle: number
  movement: number
  stroke: number
  paintScale: number
  iconScale: number
  flourishes: boolean
  cords: boolean
  items: { motif: string; x: number; y: number; size: number; tilt: number; src: string }[]
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
