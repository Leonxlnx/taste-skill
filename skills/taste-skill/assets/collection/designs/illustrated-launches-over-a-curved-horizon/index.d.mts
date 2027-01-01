export interface Options {
  pointerX: number
  pointerY: number
  lag: number
  follow: boolean
  returnHome: boolean
  label: string
  paper: string
  colors: string[]
  outline: string
  inkWeight: number
  scale: number
  planetX: number
  horizon: number
  radius: number
  orbits: number
  atmosphere: number
  clouds: number
  cloudHeight: number
  cloudSpeed: number
  grain: number
  speed: number
  seed: number
  drift: number
  progress: number
  trail: number
  flights: { name: string; kind: string; launch: number; x: number; y: number; size: number; bend: number; depth: number; phase: number; jets: number; loop: boolean; src: string }[]
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
