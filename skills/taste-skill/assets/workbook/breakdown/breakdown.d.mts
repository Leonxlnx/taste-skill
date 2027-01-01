export interface Period {
  id: string
  current: string
  previous: string
  unfinished?: boolean
}
export interface Group {
  id: string
  name: string
  current: readonly (number | null)[]
  previous: readonly (number | null)[]
}
export interface Data {
  groups: readonly Group[]
  periods: readonly Period[]
}
export interface Reading {
  current: number | null
  previous: number | null
  change: number | null
  /** Relative change, e.g. .15 means 15%. Null for nonpositive bases. */
  fraction: number | null
  matched: number
  expected: number
  unfinished: number
  missing: number
}
export type Row=Reading & {id:string; name:string}
export type Point=Reading & {index:number; period:Period}
export type Detail=Reading & {index:number|null; period:Period|null; rows:Row[]}
export interface Gap {
  id:string
  name:string
  index:number
  period:Period
  current:number|null
  previous:number|null
  reason:'current'|'previous'|'both'|'unfinished'
}
export function breakdown(data:Data):{
  inspect(index?:number|null,selection?:Iterable<string>):Detail
  series(selection?:Iterable<string>):Point[]
  gaps(index?:number|null,selection?:Iterable<string>):Gap[]
}
export interface Controls {
  at(): Detail
  select(index: number|null): void
}
export interface Labels {
  all:string
  compare:string
  current:string
  previous:string
  change:string
  group:string
  uncovered:string
  unfinished:string
  missing:string
  blank:string
  coverage:(matched:number,expected:number)=>string
  detail:(name:string,matched:number,expected:number)=>string
  range:(current:string,previous:string)=>string
}
export interface Options extends Data {
  title:string
  currentLabel:string
  previousLabel:string
  locale?:string
  labels?:Partial<Labels>
  format?:(value:number)=>string
  tick?:(value:number)=>string
  index?:number|null
  onPoint?:(data:Detail)=>void
  onGroup?:(row:Row,data:Detail)=>void
  ready?:(controls:Controls)=>void
}
export function mount(root:HTMLElement,options:Options):()=>void
