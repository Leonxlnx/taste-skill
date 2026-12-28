export interface Work {title:string;src:string;alt:string;group:string}
export interface Options {
  title:string
  actions:string
  inspect:string
  save:string
  unsave:string
  savedLabel:string
  compare:string
  cancel:string
  second:string
  close:string
  reset:string
  related:string
  empty:string
  ink:string
  paper:string
  accent:string
  typeColor:string
  headFont:string
  font:string
  columns?:number
  saved?:number[]
  items:Work[]
  onSave?:(works:Work[])=>void
  onCompare?:(first:Work,second:Work)=>void
  onInspect?:(selected:Work)=>void
}
export function mount(root: HTMLElement,options: Options):()=>void
