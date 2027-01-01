import type { Options as Diagram, Endpoint } from '../pixel-routes/index.mjs'

export interface Signal extends Endpoint { detail: string }
export interface Instrument {
  title: string
  tab: string
  description: string
  label: string
  image: string
  alt: string
  inputs: Signal[]
  outputs: Signal[]
}
export interface Options {
  brand: string
  navLabel: string
  nextLabel: string
  exploreLabel: string
  hint: string
  inputLabel: string
  outputLabel: string
  font: string
  paper: string
  ink: string
  rule: string
  active: string
  start: number
  instruments: Instrument[]
  diagram: Omit<Diagram, 'inputs' | 'outputs' | 'image' | 'label' | 'alt' | 'interactive' | 'onSelect'>
  onInstrument?: (item: Instrument, index: number) => void
  onSignal?: (signal: Signal | null, side: 'inputs' | 'outputs' | null) => void
}

export declare function mount(root: HTMLElement, options: Options): () => void
