export interface Options {
  /** Tone is the tile background, type the colour of the scrolling title. */
  collection: { name: string; tone: string; type: string; src: string; note: string }[]
  duration: number
  paper: string
  ink: string
}
export declare function mount(root: HTMLElement, options: Options): () => void;
