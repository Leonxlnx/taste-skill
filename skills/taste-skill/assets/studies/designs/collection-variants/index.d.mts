export interface Options {
  title: string
  banner: string
  /** Position controls the vertical crop percentage in the feature panel. */
  looks: { name: string; date: string; material: string; front: string; side: string; alt: string; position: number }[]
  initial: number
  paper: string
  ink: string
  mat: string
  accent: string
  duration: number
}
export declare function mount(root: HTMLElement, options: Options): () => void;
