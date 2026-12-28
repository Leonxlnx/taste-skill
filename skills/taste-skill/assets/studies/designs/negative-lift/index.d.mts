export interface Options {
  heading: string
  intro?: string
  title: string
  description?: string
  examine?: string
  close?: string
  back?: string
  /** Overhead photograph of the working surface. */
  surface: string
  /** A single photograph used in both the negative and the final print. */
  subject: string
  alt?: string
  ink?: string
  paper?: string
  accent?: string
  distance?: number
}
export declare function mount(root: HTMLElement, options: Options): () => void
