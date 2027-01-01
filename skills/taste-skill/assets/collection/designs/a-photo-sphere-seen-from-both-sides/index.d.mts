export interface Options {
  items: { name: string; src: string }[]
  paper: string
  colors: string[]
  speed: number
  scale: number
  angle: number
  rows: number
  aspect: number
  gap: number
  inside: boolean
  duration: number
  tilt: number
  port: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
