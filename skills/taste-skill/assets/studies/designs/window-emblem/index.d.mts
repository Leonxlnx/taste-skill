export interface Options {
  heading: string
  suffix: string
  year?: string
  number?: string
  edge?: string
  title: string
  creator?: string
  caption?: string
  background: string
  alt?: string
  poster: string
  detailLabel?: string
  returnLabel?: string
  viewLabel?: string
  homeLabel?: string
  ink?: string
  paper?: string
  distance?: number
}
export declare function mount(root: HTMLElement, options: Options): () => void
