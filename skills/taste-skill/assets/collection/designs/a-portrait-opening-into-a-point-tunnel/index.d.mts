export interface Options {
  image: string
  pointerX: number
  pointerY: number
  lag: number
  follow: boolean
  returnHome: boolean
  profile: string
  label: string
  paper: string
  colors: string[]
  size: number
  position: number
  level: number
  count: number
  dotSize: number
  flight: number
  turn: number
  seed: number
  grain: number
  speed: number
  exposure: string
  rendering: string
  fit: string
  centerTrim: number
  tracks: number
  amplitude: number
  frequency: number
  lightWidth: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
