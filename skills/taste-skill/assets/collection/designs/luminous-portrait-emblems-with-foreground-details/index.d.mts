export interface Options {
  label: string
  paper: string
  colors: string[]
  initial: number
  items: { name: string; src: string; motif: string; emblem: string; detail: string; mask: string; frameW: number; frameH: number; center: number; top: number; bottom: number; face: number; anchor: number; zoom: number; trace: string; badgeX: number; badgeY: number; printX: number; printY: number; tilt: number }[]
  scale: number
  outline: number
  outlineWeight: number
  light: number
  spill: number
  edge: number
  badge: number
  print: number
  printAspect: number
  fade: number
  grain: number
  seed: number
  speed: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
