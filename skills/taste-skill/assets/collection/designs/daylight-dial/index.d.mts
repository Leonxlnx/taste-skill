export interface Options {
  paper: string
  colors: string[]
  hour: number
  zone: string
  useLocalTime: boolean
  angle: number
  horizon: number
  radius: number
  arc: number
  labels: { hour: number; text: string }[]
  font: string
  caption: boolean
  interactive: boolean
  seed: number
  grain: number
  speed: number
  scale: number
  strength: number
  minuteStep: number
  timeLabel: string
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
