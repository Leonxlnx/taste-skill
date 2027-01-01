export interface Options {
  image: string
  pointerX: number
  pointerY: number
  lag: number
  follow: boolean
  returnHome: boolean
  paper: string
  colors: string[]
  label: string
  speed: number
  seed: number
  tiles: number
  depth: number
  scale: number
  tilt: number
  azimuth: number
  ports: { name: string; src: string }[]
  branches: number
  spread: number
  beams: number
  portSize: number
  solid: number
  threshold: number
  mask: string
  faceLight: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
