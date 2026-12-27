/** Register validates the six hexadecimal digits at runtime. */
export type Yarn = readonly [name: string, colour: `#${string}`]
export type Palette = readonly [Yarn, Yarn, Yarn, Yarn, Yarn, Yarn]

export interface Options {
  name?: string
  material?: string
  /** Fabric width in centimetres. Defaults to 150. */
  width?: number
  /** Ends and picks per centimetre. Defaults to 10. */
  sett?: number
  /** The second and sixth entries supply the initial warp and weft. */
  palette?: Palette
}

/** Each mount appends a sampler. Cleanup removes only that sampler. */
export function mount(root: HTMLElement, options?: Options): () => void
