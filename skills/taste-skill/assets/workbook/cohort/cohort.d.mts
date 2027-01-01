export interface Group {
  id: string
  name: string
  base: number
  counts: readonly (number | null)[] | Int8Array | Int16Array | Int32Array | Uint8Array | Uint8ClampedArray | Uint16Array | Uint32Array | Float32Array | Float64Array
}
export interface Data {
  axis: readonly string[]
  groups: readonly Group[]
}
export interface Reading {
  base: number
  count: number | null
  rate: number | null
}
export interface Point {
  index: number
  time: string
  rows: (Reading & {id: string; name: string})[]
  aggregate: Reading & {included: number; total: number}
}
export interface Labels {
  previous: string; next: string; population: string; eligible: string
  measured: string; rate: string; unavailable: string; pooled: string
  points: string; table: string
  coverage(included: number, total: number): string
}
export interface Options extends Data {
  title: string
  windowLabel: string
  index?: number
  pool?: boolean
  locale?: string
  labels?: Partial<Labels>
  legend?: (group: Group) => string
  onPoint?: (point: Point) => void
  ready?: (api: { at(): Point; select(index: number): void }) => void
}
export function rates(data: Data): {
  inspect(index: number, selection?: Iterable<string>): Point
  series(selection?: Iterable<string>): Point[]
}
export function mount(root: HTMLElement, options: Options): () => void
