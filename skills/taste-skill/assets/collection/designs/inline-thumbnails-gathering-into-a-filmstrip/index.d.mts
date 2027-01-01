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
  speed: number
  weight: number
  spacing: number
  items: { src: string; before: string; after: string }[]
  stagger: number
  curve: number
  corner: number
  spacingRatio: number
  railGap: number
  railWidth: number
  railHeight: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
