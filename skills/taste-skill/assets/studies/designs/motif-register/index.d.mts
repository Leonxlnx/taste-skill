export interface Motif {
  label: string
  note: string
  src: string
}
export interface Options {
  title: string
  back?: string
  ground?: string
  ink?: string
  accent?: string
  duration?: number
  motifs: Motif[]
  onSelect?: (motif: Motif, index: number) => void
}

export declare function mount(root: HTMLElement, options: Options): () => void
