export interface Options {
  font: string
  pointerX: number
  pointerY: number
  lag: number
  follow: boolean
  returnHome: boolean
  label: string
  paper: string
  ink: string
  colors: string[]
  title: string
  weight: number
  seed: number
  items: { name: string; src: string }[]
  radius: number
  cell: number
  spacing: number
  falloff: number
  exposure: number
  rotate: number
  paint: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
