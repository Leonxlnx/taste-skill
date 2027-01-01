export interface Options {
  pointerX: number
  pointerY: number
  lag: number
  follow: boolean
  returnHome: boolean
  label: string
  paper: string
  colors: string[]
  devices: { src: string; x: number; y: number; width: number; angle: number; portX: number; portY: number }[]
  lead: number
  girth: number
  shine: number
  cast: number
  points: { x: number; y: number }[]
  grain: number
  seed: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
