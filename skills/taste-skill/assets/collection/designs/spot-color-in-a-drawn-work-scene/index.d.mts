export interface Options {
  pointerX: number
  pointerY: number
  lag: number
  follow: boolean
  returnHome: boolean
  paper: string
  ink: string
  colors: string[]
  label: string
  speed: number
  stroke: number
  roomInk: number
  focus: number
  movement: number
  backdropImage: string
  figureImage: string
  patchImage: string
  showRoom: boolean
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
