export interface Options {
  title: string
  prints: { name: string; artist: string; image: string }[]
  /** Position controls the vertical crop percentage. */
  rooms: { image: string; alt: string; position: number; mirror?: boolean }[]
  /** Initial frame placement in wall percentages. Index is zero-based. */
  layout: { index: number; x: number; y: number; height: number; dark: boolean }[]
  paper: string
  ink: string
  mat: string
  wood: string
  duration: number
}
export declare function mount(root: HTMLElement, options: Options): () => void;
