export interface Point {x:number; y:number}
export interface Box {left:number; top:number; width:number; height:number}
export interface Version {id:string; name:string; src:string; alt:string}
export interface Note extends Point {id:string; version:string; text:string; resolved:boolean}
export interface State {version:string; selected:string|null; notes:Note[]}
export interface Source {
  versions: readonly {id:string}[]
  initial?: string
  notes?: readonly Note[]
}
export interface Handle { state(): State; all(): Note[] }
export interface Review extends Handle {
  select(id:string|null): State
  switchTo(id:string): State
  add(point:Point,text:string): State
  resolve(id:string,done?:boolean): State
}
export interface Labels {
  revision:string; add:string; save:string; cancel:string; resolve:string; reopen:string
  empty:string; place:string; note:string; resolved:string; move:string; point:(n:number)=>string; nearby:(n:number)=>string
}
export interface Options extends Source {
  versions: readonly Version[]
  onChange?: (notes:Note[],active:State)=>void
  labels?: Partial<Labels>
  ready?: (api:Handle)=>void
}
export function register(width:number,height:number,box:Box,fit?:'contain'|'cover'): {
  project(point:Point):Point & {visible:boolean}
  locate(x:number,y:number): Point|null
}
export function pinTargets(points:readonly Point[],width:number,height:number,spacing?:number):(Point & {members:number[]})[]
export function review(source: Source): Review
export function mount(root: HTMLElement,options: Options):()=>void
