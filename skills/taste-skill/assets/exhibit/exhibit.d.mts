export type Layout='table'|'wall'|'ring';
export type View='index'|'front'|'back';
export interface Selection {
  index:number;
  side:View;
  layout:Layout;
  /** True when the current item has a reverse, even when it faces forward. */
  back:boolean;
}
export interface Settings {
  layout?:Layout;
  /** Width divided by height for the mounted pieces. */
  ratio?:number;
  seed?:number;
  index?:number;
  side?:View;
  onChange?:(selection:Selection)=>void;
  onError?:(index:number,side:View)=>void;
}
export interface Exhibit {
  readonly state:Selection;
  show(index:number, side?:View, animate?:boolean):void;
  arrange(layout:Layout):void;
  refresh():void;
  previous():void;
  next():void;
  flip():void;
  close():void;
  destroy():void;
}
export function exhibit(root:HTMLElement,options?:Settings):Exhibit;
export function exhibition(layout:Layout,count:number,ratio:number,width:number,height:number,seed?:number):{
  layout:Layout;
  poses:Array<{x:number;y:number;z:number;rx:number;ry:number;rz:number}>;
  boxes:Array<Array<[number,number]>>;
  h:number;w:number;ox:number;oy:number;perspective:number;rows:number;cols:number;minSide:number;score:number;
};
