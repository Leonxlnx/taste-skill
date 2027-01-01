export interface Options {
  font: string
  pointerX: number
  pointerY: number
  lag: number
  follow: boolean
  returnHome: boolean
  paper: string
  ink: string
  colors: string[]
  name: string
  label: string
  figureImage: string
  tileImage: string
  accent: string
  figureScale: number
  figureX: number
  clearance: number
  tracking: number
  weight: number
  repeat: number
  contrast: number
  tiles: boolean
  stripes: boolean
  speed: number
  kick: number
  leap: number
  cycle: number
  stagger: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
