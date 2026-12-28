export interface Options {
  family: string
  weight: number
  initial: string
  groups: { label: string; characters: string }[]
  paper: string
  ink: string
  sheet: string
  active: string
}

export declare function mount(root: HTMLElement, options: Options): () => void
