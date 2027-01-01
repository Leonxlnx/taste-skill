export interface Area {
  name: string
  tag: string
  x: number
  y: number
  /** Optional secondary copy. Leave blank for dimensions calculated from x and y. */
  detail?: string
  fill: string
  color?: string
}
export interface Options {
  font?: string
  caption: string
  xLabel: string
  yLabel: string
  paper: string
  ink: string
  axis: string
  label: string
  labelText: string
  rounding: number
  scale: number
  /** Supply increasing values on both axes to see the full nested areas. */
  items: Area[]
  onSelect?: (area: Area | null) => void
}

export declare function mount(root: HTMLElement, options: Options): () => void
