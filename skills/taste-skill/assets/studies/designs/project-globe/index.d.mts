export interface Project {
  title: string
  artist: string
  city: string
  src: string
  /** Decimal degrees, positive north. */
  latitude: number
  /** Decimal degrees, positive east. */
  longitude: number
}
export interface Options {
  title: string
  projects: Project[]
  /** Equirectangular image, white on land, black over water. */
  landMask: string
  /** Initial center in degrees. */
  latitude?: number
  longitude?: number
  grid?: string
  list?: string
  map?: string
  search?: string
  empty?: string
  back?: string
  duration?: number
  font?: string
  ground?: string
  ink?: string
  land?: string
  sea?: string
  accent?: string
  onSelect?: (project: Project,index: number) => void
}

export declare function mount(root: HTMLElement, options: Options): () => void
