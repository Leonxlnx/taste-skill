export interface Options {
  image: string
  pointerX: number
  pointerY: number
  lag: number
  follow: boolean
  returnHome: boolean
  label: string
  paper: string
  colors: string[]
  srcWidth: number
  srcHeight: number
  outline: string
  transparent: boolean
  anchorX: number
  anchorY: number
  scale: number
  frameWidth: number
  frameHeight: number
  padding: number
  angle: number
  lean: number
  shadow: number
  parallax: number
  depth: number
  radius: number
  speed: number
  grain: number
  seed: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
