export interface Plate {
  title: string
  src: string
  note: string
}
export interface Options {
  title: string
  leftTitle: string
  rightTitle: string
  left: Plate[]
  right: Plate[]
  merge?: string
  balance?: string
  close?: string
  duration?: number
  font?: string
  ground?: string
  ink?: string
  accent?: string
  /** Called once on opening a pair and after committing a new balance. */
  onPair?: (left: Plate,right: Plate,balance: number) => void
}

export declare function mount(root: HTMLElement, options: Options): () => void
