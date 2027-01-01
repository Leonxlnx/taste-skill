export interface AppMark { name: string; src: string; tile: string }
export interface Options {
  from: AppMark
  to: AppMark
  paper: string
  key: string
  ink: string
  opacity: number
  font?: string
  legends: string[]
  pulse: string
  speed: number
  scale: number
  reverse: boolean
}

export declare function mount(root: HTMLElement, options: Options): () => void
