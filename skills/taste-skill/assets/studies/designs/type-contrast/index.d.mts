export interface Options {
  title: string
  /** Six-digit sRGB hex values. */
  background: string
  foreground: string
  /** Minimum ratio for generated pairs, 3, 4.5 or 7. */
  minimum: number
  generate: string
  definitions: {glyph: string, title: string, body: string}[]
  chart: string[]
  duration: number
  paper: string
  ink: string
}
export declare function mount(root: HTMLElement, options: Options): () => void;
