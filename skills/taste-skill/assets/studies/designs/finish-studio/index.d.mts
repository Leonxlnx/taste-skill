type Point = [number, number]
interface Finish {
  name: string
  /** Six-digit hex paint colour. */
  colour: string
  /** Six-digit hex studio ground. Omitting it uses a lighter version of the paint. */
  backdrop?: string
}
interface Registration {
  /** A measuring grid over the complete image. It can be smaller than the original. */
  size: Point
  /** Left, top, width and height in that grid. All points below are relative to this crop. */
  crop: [number, number, number, number]
  center: Point
  subjectWidth: number
  /** Polygon enclosing the vehicle. Outside it the studio shadow is retained. */
  outline: Point[]
  /** Unpainted areas such as glass, wheels and lights. */
  preserve: Point[][]
  /** Independently recolourable lower panels. */
  trim: Point[][]
}
export interface Options {
  /** White or pale product photographed on a white ground. */
  image: string
  alt: string
  paintLabel: string
  trimLabel: string
  finishes: Finish[]
  contrasts: Finish[]
  initialFinish?: number
  /** 0 follows the body, 1 selects the first contrast. */
  initialTrim?: number
  transitionMs?: number
  registration: Registration
}
export declare function mount(root: HTMLElement, options: Options): () => void
