export interface Work {title:string;year:string;artist:string;src:string;alt:string}
export interface Wall { title:string; color:string; works:Work[] }
export interface Options {
  title:string
  search:string
  noResults:string
  back:string
  previous:string
  next:string
  /** Four faces, with a large center and optional left and right pieces on each. */
  walls:Wall[]
  /** Initial camera direction in degrees. */
  angle?:number
  /** Portrait viewport direction, centered on the primary work by default. */
  compactAngle?:number
  duration?:number
  benches?:boolean
  font:string
  ink:string
  paper:string
  plaster:string
  floor:string
  frame:string
  bench:string
  onChange?:(wallIndex:number)=>void
  onInspect?:(work:Work, index:number)=>void
}
export declare function mount(root: HTMLElement, options: Options):()=>void
