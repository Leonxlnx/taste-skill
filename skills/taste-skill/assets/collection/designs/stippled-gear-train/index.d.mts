export interface Options {
  pointerX: number
  pointerY: number
  lag: number
  follow: boolean
  returnHome: boolean
  label: string
  paper: string
  ink: string
  colors: string[]
  teeth: number
  secondTeeth: number
  belt: number
  angle: number
  pitch: number
  thickness: number
  axleX: number
  axleY: number
  grain: number
  seed: number
  scale: number
  speed: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
