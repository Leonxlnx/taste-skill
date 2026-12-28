export interface Options {
  title: string
  note: string
  returnText: string
  /** x and y identify a focal point in percent. Scale controls the magnification for that crop. */
  looks: { name: string; summary: string; src: string; pieces: { name: string; x: number; y: number; scale: number; note: string }[] }[]
  duration: number
  paper: string
  ink: string
  accent: string
}
export declare function mount(root: HTMLElement, options: Options): () => void;
