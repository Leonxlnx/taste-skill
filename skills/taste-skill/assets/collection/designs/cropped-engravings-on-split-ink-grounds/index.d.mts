export interface Options {
  font: string
  pointerX: number
  pointerY: number
  lag: number
  follow: boolean
  returnHome: boolean
  label: string
  paper: string
  grain: number
  seed: number
  gap: number
  radius: number
  movement: number
  weight: number
  items: { plate: string; src: string; x: number; y: number; size: number; turn: number; seam: number; left: string; right: string; ink: string; grid: string; negative: boolean }[]
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
