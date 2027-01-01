export type Scene = 'trim' | 'equalizer' | 'pan' | 'pads' | 'timing' | 'mixer'
export interface Study {
  kind: Scene
  title: string
  description: string
  /** Strength of the alternate visual state, from zero to one. */
  amount: number
  /** Choose a matching native line icon, or replace it with src. */
  icon: Scene
  /** Optional custom caption icon. The artwork is always drawn from geometry. */
  src?: string
  accent?: string
}
export interface Options {
  label: string
  background: string
  panel: string
  ink: string
  muted: string
  /** Source color for shaded edges and control ticks. */
  line: string
  accent: string
  secondary: string
  font: string
  /** Upper bound on columns. Narrow frames use fewer. */
  columns: number
  gap: number
  radius: number
  /** Artwork magnification, from 0.6 to 1.4. */
  scale: number
  /** Multiplier for repeated marks, from 0.6 to 1.5. */
  density: number
  /** Time for state changes, in milliseconds. */
  duration: number
  interactive: boolean
  captions: boolean
  items: Study[]
  onChange?: (item: Study, index: number, active: boolean) => void
}
/** Paint at the canvas's intrinsic resolution with a transparent background. */
export declare function paintMiniature(canvas: HTMLCanvasElement, study: Study, options: Options, progress?: number): void
export declare function mount(root: HTMLElement, options: Options): () => void
