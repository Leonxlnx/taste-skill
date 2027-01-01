export interface Occurrence {
  uid:string
  title:string
  location:string
  description?:string
  /** Absolute instants in milliseconds since the Unix epoch, aligned to whole seconds. */
  start:number
  end:number
}
export function venueClock(zone:string):(wall:string,choice?:'reject'|'earlier'|'later')=>number
export function calendar(events:readonly Occurrence[],stamp?:number):string
export function calendarFile(events:readonly Occurrence[],stamp?:number):Blob
export interface Options {
  events:readonly Occurrence[]
  timeZone:string
  locale?:string
  selected?:string
  heading:string
  downloadLabel?:string
  onSelect?:(event:Occurrence)=>void
  ready?:(actions:{current:()=>Occurrence;select:(uid:string)=>void})=>void
}
export function mount(root:HTMLElement,options:Options):()=>void
