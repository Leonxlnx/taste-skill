export interface Topic { name: string; leaves: string[] }
export interface Options {
  font?: string
  title: string
  image?: string
  /** Up to eight branches of five topics. */
  groups: Topic[]
  paper: string
  ink: string
  muted: string
  line: string
  accent: string
  weight: number
  scale: number
  focusFade: number
  onSelect?: (branch: string | null, leaf: string | null) => void
}

export declare function mount(root: HTMLElement, options: Options): () => void
