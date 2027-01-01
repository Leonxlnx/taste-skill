export interface Options {
  pointerX: number
  pointerY: number
  lag: number
  follow: boolean
  returnHome: boolean
  paper: string
  colors: string[]
  label: string
  speed: number
  angle: number
  lightAngle: number
  tilt: number
  pitch: number
  aspect: number
  style: string
  alphabet: string
  threshold: number
  gain: number
  contrast: number
  rim: number
  zoom: number
  turn: number
  frames: { src: string }[]
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
