export interface Entry {title:string;src:string;alt:string;subtitle:string;section:string;subject:string}
export interface Options {
  title:string
  cover:{src:string;alt:string}
  font:string
  headFont:string
  ink:string
  paper:string
  accent:string
  onPhoto:string
  all:string
  categoryLabel:string
  subjectLabel:string
  go:string
  open:string
  filter:string
  close:string
  reset:string
  apply:string
  sortBy:string
  curated:string
  alphabetic:string
  results:string
  empty:string
  placeholder:string
  items:Entry[]
  collapseAfter?:number
  /** Use as a floating toolbar inside a composed layout. */
  overlay?:boolean
  scrollParent?:HTMLElement
  /** Supply sections beneath the cover in the same native scroll container. */
  renderCollection?:(view:HTMLElement, inspect:(item:Entry,index:number,origin?:HTMLElement)=>void)=>void | (()=>void)
  onSelect?:(entry:Entry,index:number)=>void
  onResults?:(entries:Entry[])=>void
}
export declare function mount(root:HTMLElement,options: Options):()=>void
