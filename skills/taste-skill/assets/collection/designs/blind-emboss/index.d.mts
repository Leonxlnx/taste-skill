export interface Options {
  image: string
  mode: string
  text: string
  font: string
  weight: number
  tracking: number
  threshold: number
  relief: string
  bevel: number
  depth: number
  compression: number
  scale: number
  centerX: number
  centerY: number
  rotation: number
  paper: string
  colors: string[]
  media: string
  texture: number
  textureScale: number
  grain: number
  seed: number
  angle: number
  elevation: number
  gloss: number
  highlight: number
  strength: number
  speed: number
  lag: number
  follow: boolean
  label: string
  errorLabel: string
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
