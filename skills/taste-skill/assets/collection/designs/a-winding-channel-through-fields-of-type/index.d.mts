export interface Options {
  paper: string
  colors: string[]
  characters: string
  nearMarks: string
  font: string
  size: number
  leading: number
  spacing: number
  channels: number
  margin: number
  winding: number
  turns: number
  thickness: number
  horizontal: boolean
  seed: number
  scale: number
  strength: number
  grain: number
  speed: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
