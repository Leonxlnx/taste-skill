export interface Options {
  font: string
  pointerX: number
  pointerY: number
  lag: number
  follow: boolean
  returnHome: boolean
  label: string
  paper: string
  colors: string[]
  items: { name: string; front: string; back: string; zoom: number; anchorX: number; anchorY: number }[]
  columns: number
  phoneColumns: number
  gap: number
  corner: number
  bevel: number
  lightAngle: number
  glint: number
  depth: number
  edgeShadow: number
  contrast: number
  typeWeight: number
  tracking: number
  signature: number
  logoRatio: number
  markGap: number
  grain: number
  seed: number
  speed: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
