export interface Options {
  font: string
  captionFont: string
  paper: string
  ink: string
  colors: string[]
  route: { x: number; y: number }[]
  profile: string
  elevationUnit: string
  distanceUnit: string
  distanceFactor: number
  finish: string
  stops: { at: number; name: string }[]
  focus: number
  line: number
  zoom: number
  snap: boolean
  split: number
  geoJSON: string
  distanceLabel: string
  heightLabel: string
  checkpointLabel: string
  previous: string
  next: string
  mapLabel: string
  missingLabel: string
  stationaryLabel: string
  profileOnly: boolean
  profileDistance: number
  columnProfile: boolean
  showReadout: boolean
}

export declare function mount(root: HTMLElement, options?: Partial<Options>): () => void
