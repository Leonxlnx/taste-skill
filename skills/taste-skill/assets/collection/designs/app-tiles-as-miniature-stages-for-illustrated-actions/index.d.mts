export interface Options {
  pointerX: number
  pointerY: number
  lag: number
  follow: boolean
  returnHome: boolean
  paper: string
  label: string
  colors: string[]
  ink: string
  cream: string
  gold: string
  white: string
  speed: number
  depth: number
  radius: number
  tilt: number
  fit: number
  gap: number
  bounce: number
  items: { model: string; name: string; turn: number; fur: number; lining: number; shirt: number; tile: number; src: string }[]
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
