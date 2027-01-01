export interface Options {
  pointerX: number
  pointerY: number
  lag: number
  follow: boolean
  returnHome: boolean
  label: string
  paper: string
  colors: string[]
  items: { form: string; parts: number; wall: number; depth: number; height: number; mesh: string }[]
  columns: number
  phoneColumns: number
  angle: number
  elevation: number
  orbit: number
  scale: number
  gap: number
  resolution: number
  crease: number
  edge: number
  fill: number
  density: number
  particle: number
  spread: number
  bloom: number
  pulse: number
  seed: number
  speed: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
