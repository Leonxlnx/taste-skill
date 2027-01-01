export interface Options {
  paper: string
  colors: string[]
  originX: number
  originY: number
  landing: number
  stem: number
  spread: number
  curve: number
  rings: number
  filaments: number
  glints: number
  grain: number
  seed: number
  speed: number
  scale: number
  strength: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
