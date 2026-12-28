export interface Options {
  heading: string
  intro?: string
  action?: string
  returnLabel?: string
  ink?: string
  paper?: string
  distance?: number
  items: { title: string; description: string; image: string; tone?: string }[]
}
export declare function mount(root: HTMLElement, options: Options): () => void
