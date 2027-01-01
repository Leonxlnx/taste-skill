export interface Options {
  pointerX: number
  pointerY: number
  lag: number
  follow: boolean
  returnHome: boolean
  paper: string
  label: string
  ink: string
  cream: string
  colors: string[]
  baseSkin: string
  leftSkin: string
  rightSkin: string
  shadow: string
  speed: number
  angle: number
  balance: number
  fit: number
  stroke: number
  items: { name: string; src: string; bg: string; size: number }[]
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
