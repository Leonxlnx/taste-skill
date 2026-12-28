export interface Options {
  title: string
  intro: string
  label: string
  image: string
  alt: string
  caption: string
  detail: string
  closing: string
  /** All sample widths are measured in CSS pixels. */
  width: number
  minimum: number
  maximum: number
  paper: string
  ink: string
  stage: string
  accent: string
}

export declare function mount(root: HTMLElement, options: Options): () => void
