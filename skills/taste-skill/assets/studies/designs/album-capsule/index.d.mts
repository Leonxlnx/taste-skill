export interface Piece {
  title: string
  src: string
  /** Optional second photograph. Defaults to a full view of the cover. */
  detail?: string
}
export interface Group {
  title: string
  pieces: Piece[]
}
export interface Options {
  title: string
  groups: Group[]
  close?: string
  ground?: string
  ink?: string
  accent?: string
  font?: string
  duration?: number
  onSelect?: (piece: Piece,groupIndex: number) => void
}

export declare function mount(root: HTMLElement, options: Options): () => void
