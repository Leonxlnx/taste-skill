export interface Options {
  obj: string
  upAxis: string
  partsBy: string
  shortNames: boolean
  label: string
  part: string
  paper: string
  ink: string
  accent: string
  grid: boolean
  pitch: number
  density: number
  stroke: number
  crease: number
  hatching: number
  spacing: number
  bearing: number
  elevation: number
  roll: number
  scale: number
  showHidden: boolean
  controls: boolean
  font: string
  allLabel: string
  edgesLabel: string
  resetLabel: string
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
