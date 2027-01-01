export interface Proof {
  /** Moved into this face when supplied. Create one node per proof. */
  content?: HTMLElement
  title: string
  src: string
  alt: string
  /** Percentages for the image crop. */
  focusX: number
  focusY: number
  status: 'review' | 'approved' | 'waiting'
  heading: string
  note: string
  /** Optional replacement for the native status glyph. */
  icon?: string
  /** Sampled or brand-supplied swatches, displayed in order. */
  colors: string[]
}
export interface Options {
  /** Keep two adjacent proofs visible side by side. */
  paired?: boolean
  label: string
  collection: string
  indexTitle: string
  paletteLabel: string
  background: string
  halo: string
  paper: string
  ink: string
  shadow: string
  route: string
  review: string
  approved: string
  waiting: string
  font: string
  captionFont: string
  /** Zero-based index of the initially prominent proof. */
  initial: number
  /** Main sheet magnification, from 0.6 to 1.35. */
  scale: number
  /** Strength of the falloff in the background, from 0 to 1.5. */
  depth: number
  /** Distance between the three layers of each proof, from 0.2 to 1.6. */
  spread: number
  /** Horizontal shear of the sheets and the routes in degrees. */
  tilt: number
  /** Starting angle for the receding documents, in degrees. */
  rotation: number
  /** Milliseconds for changing the primary proof. */
  duration: number
  /** Optional motion in the dotted paths. Zero is still. */
  speed: number
  interactive: boolean
  nextLabel: string
  /** Show the entire supplied artwork, without the proofing labels. */
  documentMode?: boolean
  /** Use one brand weight for all visible type in the proofing view. */
  weight?: number
  proofs: Proof[]
  onChange?: (proof: Proof, index: number) => void
}
export declare function mount(root: HTMLElement, options: Options): () => void
