export interface Options {
  pointerX: number
  pointerY: number
  lag: number
  follow: boolean
  returnHome: boolean
  paper: string
  ink: string
  label: string
  colors: string[]
  items: { angle: number; phase: number; direction: number }[]
  path: { x: number; y: number }[]
  lane: number
  ball: number
  speed: number
  depth: number
  pigment: number
  trail: number
  angle: number
  scale: number
  grain: number
  seed: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
