import type { Options as BorderOptions } from '../studio-border/index.mjs'

export interface Exercise {
  /** Short heading for the exercise selector. */
  title: string
  prompt: string
  /** Duration in seconds and the matching invitation on the start button. */
  seconds: number
  start: string
  /** Editorial heading and introduction for the reference image. */
  heading: string
  intro: string
  image: string
  alt: string
  work: string
  byline: string
  steps: string[]
  /** Optional paper and tool colours for this particular exercise. */
  paper?: string
  colors?: string[]
}

export interface Options {
  brand: string
  font: string
  displayFont: string
  paper: string
  ink: string
  muted: string
  feature: string
  featureInk: string
  /** Zero-based starting exercise. */
  initial: number
  /** Detail magnification, from 1.1 to 4. */
  zoom: number
  /** Clockwise angle of the small reference print in degrees. */
  tilt: number
  labels: {
    exercises: string
    pause: string
    resume: string
    reset: string
    again: string
    done: string
    timer: string
    view: string
    back: string
    enlarge: string
    reduce: string
    pan: string
  }
  border: BorderOptions
  /** Three exercises fit the desktop row. */
  exercises: Exercise[]
  onExercise?: (exercise: Exercise, index: number) => void
  onComplete?: (exercise: Exercise, index: number) => void
}
export declare function mount(root: HTMLElement, options: Options): () => void
