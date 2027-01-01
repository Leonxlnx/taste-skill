export interface Options {
  pointerX: number
  pointerY: number
  lag: number
  follow: boolean
  returnHome: boolean
  label: string
  paper: string
  colors: string[]
  image: string
  frames: { src: string; aspect: number; x: number; y: number; width: number; height: number; radius: number }[]
  screens: { image: string; frame: number; center: number; foot: number; height: number; tilt: number }[]
  passes: number
  angle: number
  pressure: number
  texture: number
  opacity: number
  deviceWidth: number
  baseline: number
  mask: boolean
  lift: number
  grain: number
  seed: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
