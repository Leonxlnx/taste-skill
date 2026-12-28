export interface Cover {
  title:string
  src:string
  alt:string
  paper:string
  ink:string
  summary:string
  note:string
}
export interface Options {
  label:string
  font:string
  bodyFont:string
  background:string
  items: Cover[]
  action:string
  close:string
  /** Headroom above the first cover, as a fraction of container height. */
  inset?: number
  /** Extra headroom per cover. */
  step?: number
  scaleBack?:number
  onChange?:(index:number)=>void
  onSelect?:(cover:Cover,index:number)=>void
}
export declare function mount(root: HTMLElement, options: Options):()=>void
