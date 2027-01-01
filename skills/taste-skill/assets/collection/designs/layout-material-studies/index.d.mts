import type { Options as Prism } from '../prism-assemblies/index.mjs'

export interface Study {
  title: string
  copy: string
  shape: Prism
}

export interface Options {
  heading: string
  lead: string
  warmLabel: string
  coolLabel: string
  warm: boolean
  background: string
  surface: string
  ink: string
  secondary: string
  line: string
  font: string
  rounding: number
  gap: number
  daylight: Prism
  amber: Prism
  studies: Study[]
  onChange?: (warm: boolean) => void
}

export declare function mount(root: HTMLElement, options: Options): () => void
