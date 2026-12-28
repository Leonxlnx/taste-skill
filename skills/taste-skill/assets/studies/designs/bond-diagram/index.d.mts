export interface Options {
  title: string
  lead: string
  /** Shift is the fraction of a brick by which alternate rows are displaced. */
  bonds: { lead: string; name: string; text: string; shift: number }[]
  width: number
  height: number
  unit: string
  /** Milliseconds to move the alternate rows. */
  duration: number
  paper: string
  ink: string
  mortar: string
  brick: string
}

export declare function mount(root: HTMLElement, options: Options): () => void
