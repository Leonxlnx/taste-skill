export interface Options {
  font: string
  image: string
  pointerX: number
  pointerY: number
  lag: number
  follow: boolean
  returnHome: boolean
  label: string
  bands: { text: string; repeats: number; radius: number; phase: number; travel: number; channel: number }[]
  paper: string
  halo: string
  glass: string
  shine: string
  rim: string
  colors: string[]
  weight: number
  tracking: number
  letterHeight: number
  gutter: number
  height: number
  gap: number
  tilt: number
  perspective: number
  artWidth: number
  artX: number
  artY: number
  angle: number
  artOpacity: number
  refraction: number
  frontOpacity: number
  backOpacity: number
  tint: number
  edgeOpacity: number
  highlight: number
  period: number
  speed: number
  paused: boolean
  grain: number
  seed: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
