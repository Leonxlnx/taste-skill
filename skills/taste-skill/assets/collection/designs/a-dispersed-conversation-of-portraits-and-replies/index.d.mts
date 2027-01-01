export interface Options {
  font: string
  pointerX: number
  pointerY: number
  lag: number
  follow: boolean
  returnHome: boolean
  label: string
  title: string
  paper: string
  ink: string
  colors: string[]
  weight: number
  angle: number
  showTitle: boolean
  speed: number
  depth: number
  level: number
  diameter: number
  spread: number
  copyY: number
  bend: number
  warp: number
  items: { src: string; message: string; x: number; y: number; zoom: number; size: number; tint: number }[]
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
