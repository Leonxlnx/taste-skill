export interface Photograph { src:string; alt:string; title:string }
export interface Options {
  label:string
  font:string
  captionFont:string
  paper:string
  ink:string
  text:string
  showMore:string
  showLess:string
  close:string
  next:string
  back:string
  /** Fractional values leave a preview of the next photograph. */
  visible?:number
  duration?:number
  initial?:number
  chapters:{title:string;items:Photograph[]}[]
  onChange?:(chapterIndex:number)=>void
  onSelect?:(item:Photograph,chapterIndex:number,photoIndex:number)=>void
}
export declare function mount(root: HTMLElement,options: Options):()=>void
