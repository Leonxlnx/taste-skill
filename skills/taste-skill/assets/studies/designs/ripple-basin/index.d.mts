export interface Options {
  mat?: string
  water?: string
  tile?: string
  sphere?: string
  /** Sphere diameter in a basin two units wide. */
  diameter?: number
  /** Speed of water movement. */
  speed?: number
  /** Strength of a wave from 0.2 to 2. */
  strength?: number
}

export declare function mount(root: HTMLElement, options: Options): () => void
