export interface Options {
  title: string
  note: string
  /** Start position on the light pad, normalized from 0 to 1. */
  x: number
  y: number
  /** Strength and softness expressed as percentages. */
  density: number
  softness: number
  layers: number
  /** Six-digit hexadecimal background. */
  surface: string
  tint: boolean
  sheets: { name: string; src: string }[]
  duration: number
  paper: string
  ink: string
  accent: string
}
export declare function mount(root: HTMLElement, options: Options): () => void;
