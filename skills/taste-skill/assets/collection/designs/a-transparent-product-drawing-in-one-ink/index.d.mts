export interface Options {
  pointerX: number
  pointerY: number
  lag: number
  follow: boolean
  returnHome: boolean
  label: string
  paper: string
  ink: string
  scale: number
  bearing: number
  elevation: number
  depth: number
  stroke: number
  interior: number
  shell: number
  blades: number
  hatch: number
  focus: number
  hood: boolean
  windLever: boolean
  drawing: string
  turn: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
