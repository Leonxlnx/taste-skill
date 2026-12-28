export type Rect = {x:number; y:number; w:number; h:number};
export type SheetOptions = {
  minWidth?:number;
  minHeight?:number;
  gap?:number;
  ratio?:number;
  picture?:number;
  pull?:number;
};
export type Grid = {
  width:number;
  height:number;
  items:number[];
} & ({index:number} | {across:boolean; children:Grid[]});
export interface Sheet {
  width:number;
  height:number;
  small:boolean;
  artWidth:number;
  artHeight:number;
  frame(open?:number,weights?:ArrayLike<number>):Rect[];
  crop(index:number,box:Rect,open:number,weight?:number,target?:readonly [number,number,number]):{x:number; y:number; scale:number};
}
export function cut(rows:readonly string[]):Grid;
export function sheet(rows:readonly string[],width:number,options?:SheetOptions):Sheet;
export type PanelOptions = SheetOptions & {
  rows:readonly string[];
  duration?:number;
  open?:number;
  onSelect?:(index:number)=>void;
};
export interface Deck {
  readonly current:number;
  readonly progress:number;
  seek(value:number):boolean;
  select(index?:number,immediate?:boolean):void;
  view(index:number,target?:readonly [number,number,number]):void;
  release():void;
  refresh():void;
  destroy():void;
}
export function panels(host:HTMLElement,options:PanelOptions):Deck;
