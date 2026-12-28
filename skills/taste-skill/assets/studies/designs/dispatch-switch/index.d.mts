export interface Story {
  title: string
  topic: string
  note: string
  src: string
}
export interface Options {
  title: string
  entries: Story[]
  /** Indexes of stories to feature in the three editorial columns. */
  features: number[]
  /** Indexes of stories in the shorter menu. */
  notes: number[]
  explore?: string
  short?: string
  search?: string
  empty?: string
  featured?: string
  heading?: string
  read?: string
  close?: string
  duration?: number
  font?: string
  display?: string
  ground?: string
  ink?: string
  accent?: string
  paper?: string
  onNavigate?: (item: Story,index: number) => void
}

export declare function mount(root: HTMLElement, options: Options): () => void
