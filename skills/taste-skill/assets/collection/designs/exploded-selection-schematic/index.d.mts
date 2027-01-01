export interface Options {
  font: string
  captionFont: string
  pointerX: number
  pointerY: number
  lag: number
  follow: boolean
  returnHome: boolean
  label: string
  paper: string
  ink: string
  colors: string[]
  grid: boolean
  pitch: number
  density: number
  tilt: number
  spread: number
  bodyWidth: number
  slotDepth: number
  selected: number
  callouts: boolean
  caseLabel: string
  bezelLabel: string
  trackLabel: string
  selectedLabel: string
  items: { name: string; gain: number; pulses: number; seed: number }[]
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
