export interface Options {
  /** Local landscape seen behind the particles. */
  image?: string
  lead?: string
  close?: string
  ink?: string
  hills?: string
  sky?: string
  sun?: string
  dust?: string
  /** Number of grains, from 900 to 7200. */
  particles?: number
  /** Dispersal strength. */
  force?: number
  /** Ambient circulation multiplier. */
  speed?: number
}

export declare function mount(root: HTMLElement, options: Options): () => void
