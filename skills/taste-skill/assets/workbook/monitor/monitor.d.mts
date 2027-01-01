export interface Point {
  /** Start of one closed-open interval, in epoch milliseconds. */
  at: number
  /** Exact observed duration in ms and its count. Empty means observed idle. */
  durations: readonly (readonly [ms:number,frequency:number])[]
  failed: number
}
export interface Route {
  id:string
  name:string
  points:readonly Point[]
}
export interface Data {
  start:number
  step:number
  count:number
  routes:readonly Route[]
  percentile?:number
}
export interface Reading {
  calls:number|null
  failed:number|null
  /** A fraction between zero and one. Null without traffic. */
  rate:number|null
  /** Nearest-rank duration in milliseconds. */
  latency:number|null
}
export interface Interval extends Reading {
  at:number
  end:number
  percentile:number
  reported:number
  expected:number
  state:'measured'|'idle'|'missing'|'partial'
}
export type Item=Readonly<Reading & {id:string; name:string}>
export type Detail=Interval & {rows:Item[]}
export interface Model {
  readonly start:number
  readonly step:number
  readonly count:number
  readonly end:number
  readonly percentile:number
  includes(at:number):boolean
  series(keys?:Iterable<string>):Interval[]
  inspect(at:number,keys?:Iterable<string>):Detail
}
export function monitor(data:Data):Model
export interface Controls {
  at(): Detail
  select(at:number):void
  /** False if the fresh window is held for an explicit jump to Latest. */
  update(data:Data):boolean
}
export interface Labels {
  latency:string; errors:string; calls:string; failures:string; scope:string
  earlier:string; later:string; choose:string; latest:string; held:string
  idle:string; missing:string; gaps:string
  partial:(received:number,total:number)=>string
  counts:(bad:string,total:string)=>string
}
export interface Options extends Data {
  title:string
  at?:number
  locale?:string
  timeZone?:string
  labels?:Partial<Labels>
  ready?:(handle:Controls)=>void
  onPoint?:(data:Detail)=>void
}
export function mount(root:HTMLElement,options:Options):()=>void
