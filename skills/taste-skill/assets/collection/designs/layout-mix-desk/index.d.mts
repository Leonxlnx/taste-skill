import type { Options as Minis, Study } from '../interface-miniatures/index.mjs'

export interface Options {
  heading: string
  intro: string
  font: string
  ink: string
  muted: string
  paper: string
  surface: string
  rim: string
  gap: number
  inset: number
  radius: number
  /** Index of the feature mounted in the tall tile. */
  featured: number
  drawings: Pick<Minis, 'line' | 'accent' | 'secondary' | 'scale' | 'density' | 'duration'>
  features: Study[]
  onChange?: (item: Study, index: number, active: boolean) => void
}

export declare function mount(root: HTMLElement, options: Options): () => void
