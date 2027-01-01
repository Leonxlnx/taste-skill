export interface Options {
  pointerX: number
  pointerY: number
  lag: number
  follow: boolean
  returnHome: boolean
  label: string
  paper: string
  colors: string[]
  first: number
  scale: number
  pressure: number
  wash: number
  hatching: number
  showTrees: boolean
  treeScale: number
  guideCount: number
  extension: number
  construction: number
  grain: number
  seed: number
  drawings: { name: string; src: string; left: number; top: number; right: number; bottom: number; ground: number; wallLeft: number; wallRight: number }[]
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
