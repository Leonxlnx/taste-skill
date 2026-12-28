export interface Options {
  heading: string
  expand?: string
  collapse?: string
  paper?: string
  ink?: string
  tint?: string
  duration?: number
  frames: { image: string; title: string }[]
}
export declare function mount(root: HTMLElement, options: Options): () => void
