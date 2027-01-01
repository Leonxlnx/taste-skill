export interface Options {
  font: string
  pointerX: number
  pointerY: number
  lag: number
  follow: boolean
  returnHome: boolean
  label: string
  paper: string
  ink: string
  colors: string[]
  items: { name: string; src: string; phase: number; rate: number; tracking: number }[]
  angle: number
  speed: number
  scale: number
  beltSize: number
  latitudes: number
  longitude: number
  wire: number
  pitch: number
  weight: number
  diameter: number
  top: number
  span: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
