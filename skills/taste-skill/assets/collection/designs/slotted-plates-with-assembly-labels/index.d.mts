export interface Options {
  font: string
  pointerX: number
  pointerY: number
  lag: number
  follow: boolean
  returnHome: boolean
  paper: string
  ink: string
  colors: string[]
  label: string
  scale: number
  expansion: number
  heading: number
  turn: number
  thickness: number
  opacity: number
  speed: number
  leaderLength: number
  labels: boolean
  parts: { label: string; size: number; shape: string; ink: number; cross: boolean }[]
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
