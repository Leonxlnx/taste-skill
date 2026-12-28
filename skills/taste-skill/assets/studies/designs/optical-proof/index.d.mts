export interface Options {
  headline: string
  emphasis: string
  lead: string
  body: string
  leftLabel: string
  rightLabel: string
  /** Initial divider position in percent. */
  split: number
  paper: string
  ink: string
  accent: string
}

export declare function mount(root: HTMLElement, options: Options): () => void
