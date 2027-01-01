export interface Stage {
  id:string
  name:string
  outcome?:'won'|'lost'
}
export interface Deal {
  id:string
  stage:string
  account:string
  name:string
  owner:string
  /** One currency, integer minor units. Null means no quote yet. */
  amount:number|null
  currency?:string
  next?:string|null
  due?:string|null
  locked?:boolean
}
export interface Data {
  today:string
  currency:string
  stages:readonly Stage[]
  deals:readonly Deal[]
}
export type Filter='all'|'open'|'due'|'unscheduled'|'unquoted'
export type Entry=Required<Omit<Deal,'currency'>>
export type Row=Entry & {status:'overdue'|'today'|'later'|'unscheduled'|'closed'}
export type Change=Readonly<{id:string;from:string;to:string}>
export interface Summary {
  count:number
  amount:number
  unquoted:number
}
export interface Group extends Summary {
  stage:Readonly<Stage>
  rows:Row[]
}
export interface Snapshot {
  today:string
  currency:string
  total:number
  open:Summary
  canUndo:boolean
  columns:Group[]
  rows:Row[]
}
export interface Model {
  inspect(id:string):Readonly<Entry>
  snapshot(query?:string,filter?:Filter):Snapshot
  move(id:string,to:string,from?:string):Change|null
  undo():Change|null
}
export interface Labels {
  search:string; filter:string; all:string; open:string; due:string
  unscheduled:string; unquoted:string; stage:string
  board:string; list:string; move:string; close:string; undo:string
  reset:string; overdue:string; today:string; locked:string
  empty:string; hidden:string
  shown:(count:number,total:number)=>string
  outstanding:(count:number)=>string
  moved:(name:string,stage:string)=>string
  restored:(name:string,stage:string)=>string
}
export interface Options extends Data {
  title:string
  locale?:string
  labels?:Partial<Labels>
  view?:'board'|'list'
  drag?:boolean
  formatAmount?:(minor:number)=>string
  mark?:(row:Readonly<Row>,doc:Document)=>Element|null
  detail?:(row:Readonly<Row>,doc:Document)=>Element|null
  ready?:(handle:{snapshot:()=>Snapshot})=>void
  onChange?:(change:Change,action:'move'|'undo')=>void
}
export function createPipeline(options:Data):Model
export function mount(root:HTMLElement,options:Options):()=>void
