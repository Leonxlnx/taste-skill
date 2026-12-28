export interface Story {
  title: string
  cover: string
  plate: string
  colour: string
  caption: string
}
export interface Options {
  heading: string
  stories: Story[]
  back?: string
  next?: string
  paper?: string
  ink?: string
  duration?: number
}
export declare function mount(root: HTMLElement, options: Options): () => void
