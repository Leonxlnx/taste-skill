export interface Point {
  /** Cartesian coordinates, measured as fractions from the upper left corner. */
  x: number
  y: number
}

export interface Diagram {
  title: string
  fill: string
  /** Optional per-plate color override. */
  panel?: string
  /** Direction of the cursor body, clockwise degrees from the right. */
  cursor: { color: string, scale: number, angle: number }
}

export interface Ribbon extends Diagram {
  shape: 'ribbon'
  /** Full stroke thickness as a fraction of panel width. */
  thickness: number
  /** Four cubic controls in order, endpoint, tangent, tangent, endpoint. */
  start: [Point, Point, Point, Point]
  end: [Point, Point, Point, Point]
}

export interface Repeat extends Diagram {
  shape: 'repeat'
  hub: string
  /** Optional center mark on the round hub. */
  image: string
  /** Whole number from 3 to 12. */
  lobes: number
  radius: number
  /** Radial contraction between lobes, from .08 to .63. */
  depth: number
  secondDepth: number
  /** Angular position and displacement in clockwise degrees. */
  rotation: number
  rotationChange: number
}

export interface Overlap extends Diagram {
  shape: 'overlap'
  second: string
  intersection: string
  radius: number
  side: number
  /** Corner radius as a fraction of the box side. */
  rounding: number
  /** Difference between shape centers along each axis, relative to panel width. */
  offset: number
  secondOffset: number
}

export type Study = Ribbon | Repeat | Overlap
export interface Options {
  label: string
  background: string
  panel: string
  ink: string
  paper: string
  stroke: number
  handleSize: number
  /** Gap between plates divided by plate size. */
  gutter: number
  columns: number
  interactive: boolean
  duration: number
  items: Study[]
  onChange?: (item: Study, index: number, alternate: boolean) => void
}

export declare function mount(root: HTMLElement, options: Options): () => void
