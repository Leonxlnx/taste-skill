export interface Options {
  pointerX: number
  pointerY: number
  lag: number
  follow: boolean
  returnHome: boolean
  label: string
  paper: string
  ink: string
  grid: number
  density: number
  scale: number
  pitch: number
  screen: number
  softness: number
  spread: number
  seed: number
  grain: number
  items: ({ src: string; name: string; profile: string; eyeX: number; eyeY: number; size: number; offsetX: number; offsetY: number; light: number } | { name: string; src: string; profile: string; eyeX: number; eyeY: number; size: number; offsetX: number; offsetY: number; light: number })[]
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
