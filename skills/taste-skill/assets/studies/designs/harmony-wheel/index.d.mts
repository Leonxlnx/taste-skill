export interface Options {
  title: string
  description: string
  pick: string
  /** Degrees clockwise from the top of the wheel. */
  hue: number
  /** Percentage from the centre to the outer edge. */
  saturation: number
  lightness: number
  /** Index of the default harmony, from 0 to 5. */
  mode: number
  copy: string
  duration: number
  paper: string
  ink: string
  panel: string
  text: string
  muted: string
  field: string
  shadow: string
}
export declare function mount(root: HTMLElement, options: Options): () => void;
