export interface Options {
  data: string
  metric: string
  metricUnit: string
  metricPrecision: number
  series: { name: string }[]
  unit: string
  precision: number
  locale: string
  labelAxis: string
  totalAxis: string
  spacing: string
  font: string
  captionFont: string
  paper: string
  ink: string
  colors: string[]
  overview: number
  span: number
  first: number
  lineWidth: number
  fill: number
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
