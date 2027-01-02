export interface Project {
  id:string
  name:string
  client?:string
  /** One to seven consecutive days, starting at start. null means blank. */
  minutes:readonly (number|null)[]
  /** Work dates (YYYY-MM-DD) that cannot be changed in this row. */
  locked?:readonly string[]
}
export interface Data {
  /** Identity of this person's week, not a row number. */
  id:string
  revision:string
  start:string
  projects:readonly Project[]
  /** Upper bound across all rows in a single day, in minutes. Defaults to 1440. */
  dayLimit?:number
}
export interface Entry {project:string; date:string}
export interface Edit extends Entry {text:string}
export interface Order {projects?:readonly string[]; dates?:readonly string[]}
export type Failure={ok:false; code:'shape'|'format'|'bounds'|'locked'|'duplicate'|'limit'|'empty'|'closed'|'delivery'|'receipt'; project?:string; date?:string}
export type Change=Failure|{ok:true; cells:Entry[]}
export interface Snapshot extends Data {
  dates:string[]
  daily:number[]
  dayLimit:number
  total:number
  projects:(Project&{total:number; locked:string[]; client:string})[]
  status:'draft'|'sending'|'submitted'
  receipt?:string
}
export interface Receipt {id:string; revision:string; reference:string}
export type Send=(week:Snapshot)=>Receipt|Promise<Receipt>
export interface Week {
  snapshot():Snapshot
  edit(entries:readonly Edit[]):Change
  paste(project:string,date:string,text:string,order?:Order):Change
  undo():Change
  redo():Change
  readonly canUndo:boolean
  readonly canRedo:boolean
  submit(send:Send):Promise<Failure|{ok:true;reference:string}>
}
export interface Options extends Data {
  label:string
  lang?:'en'|'de'
  /** Initially visible date in narrow layouts, inside this week. */
  selected?:string
  onChange?:(snapshot:Snapshot)=>void
  /** Without this callback the final step downloads a local CSV. */
  onSubmit?:Send
}
export function parseHours(text:string):number|null|undefined
export function formatHours(value:number|null):string
export function createWeek(input:Data):Week
export function timesheetCSV(data:Snapshot):string
export function mount(root:HTMLElement,options:Options):()=>void
