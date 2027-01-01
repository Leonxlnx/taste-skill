export interface Options {
  font: string
  pointerX: number
  pointerY: number
  lag: number
  follow: boolean
  returnHome: boolean
  label: string
  text: string
  ink: string
  paper: string
  weight: number
  tracking: number
  repetitions: number
  rings: number
  turns: number
  hole: number
  radialStep: number
  letterSize: number
  arcFill: number
  characterOffset: number
  upright: number
  direction: string
  angle: number
  margin: number
  speed: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
