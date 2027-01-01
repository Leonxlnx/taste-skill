export interface Options {
  paper: string
  colors: string[]
  lanes: { width: number; light: number; points: { x: number; y: number }[] }[]
  filaments: number
  falloff: number
  tension: number
  position: number
  image: string
  orientation: number
  subjectSize: number
  grain: number
  seed: number
  speed: number
  scale: number
  strength: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
