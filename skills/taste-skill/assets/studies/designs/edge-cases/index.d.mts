export interface Story {
  title: string
  cover: string
  still: string
  text: string
}
export interface Options {
  title: string
  intro: string
  back?: string
  next?: string
  cases: Story[]
  duration?: number
  ground?: string
  ink?: string
  accent?: string
  font?: string
  onSelect?: (story: Story,index: number) => void
}

export declare function mount(root: HTMLElement, options: Options): () => void
