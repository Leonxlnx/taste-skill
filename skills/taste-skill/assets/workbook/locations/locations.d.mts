/** Measured fractions in a plan or [longitude, latitude] for a map. */
export type Point=readonly [number,number]
/** West, south, east and north in WGS84 degrees on a Web Mercator map. */
export type Bounds=readonly [number,number,number,number]
export type Position=Readonly<{x:number;y:number}>
export function projector(bounds?:Bounds|null):(point:Point)=>Position|null
export interface Count {
  id:string
  count:number|null
  capacity:number|null
  measuredAt:number|null
  closed?:boolean
}
export interface Policy {
  /** Snapshot time and maximum age in milliseconds. */
  at:number
  maxAgeMs:number
  measure:'available'|'space'
  /** Whole percentages of capacity, in increasing order. */
  belowOrEqual:number
  target:number
  rounding?:'up'|'down'
}
export interface Assessment {
  id:string
  state:'due'|'within'|'stale'|'missing'|'future'|'closed'
  value:number|null
  need:number|null
  rank:number|null
}
export function capacityOrder(rows:readonly Count[],policy:Policy):Assessment[]
export interface Site {
  id:string
  name:string
  area?:string
  status:string
  reading?:string
  note?:string
  tone?:'neutral'|'attention'|'urgent'|'unknown'
  point?:Point|null
  marker?:string
  rank?:number|null
}
export type Row=Readonly<Required<Omit<Site,'point'>>&{
  xy:Position|null
  place:'shown'|'outside'|'missing'
}>
export type Target={x:number;y:number;ids:string[]}
export type Positioned=Pick<Row,'id'|'xy'>
export interface Camera {x:number;y:number;zoom:number}
export interface Frame {
  left:number;top:number;width:number;height:number
  points:Array<{id:string;xy:Position}>
  camera:Camera
}
export function frame(rows:readonly Positioned[],width:number,height:number,imageWidth:number,imageHeight:number,camera?:Camera|null):Frame
export function targets(rows:readonly Positioned[],width:number,height:number,size?:number):Target[]
export interface View {
  rows:readonly Row[]
  total:number
  query:string
  selected:Row|null
  hidden:boolean
}
export interface Data {
  rows:readonly Site[]
  bounds?:Bounds|null
  selected?:string|null
}
export interface Model {
  view():View
  select(id:string|null):View
  filter(query:string):View
  update(rows:readonly Site[]):View
}
export function locations(data:Data):Model
export interface Controls {
  view():View
  select(id:string|null):View
  filter(query:string):View
  update(snapshot:{rows:readonly Site[];stamp:string}):View
}
export interface Labels {
  find:string;clear:string;list:string;map:string;close:string
  zoomIn:string;zoomOut:string;reset:string;unavailable:string
  outside:string;missing:string;choose:string;none:string
  hidden:string;empty:string;group:(n:number)=>string;rank:(n:number)=>string
}
export interface Options extends Data {
  title:string
  stamp:string
  order:string
  map?:{src:string;alt:string;credits:readonly {text:string;href?:string}[]}
  labels?:Partial<Labels>
  ready?:(api:Controls)=>void
  onSelect?:(row:Row|null)=>void
}
export function mount(root:HTMLElement,options:Options):()=>void
/** Positive quantities leave the vehicle. Negative quantities enter it. */
export function transferLoad(changes:readonly number[]):{start:number;finish:number;peak:number;after:number[]}
