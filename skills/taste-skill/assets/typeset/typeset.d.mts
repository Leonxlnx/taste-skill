export type TypesetMode = 'proof'|'orbit'|'press'|'swell'|'reel';
export type TypesetState = {
  index:number; from:number; to:number; progress:number; playing:boolean; target:number; mode:TypesetMode;
};
export type TypesetOptions = {
  mode?:TypesetMode; seed?:number; index?:number; duration?:number; onChange?:(index:number)=>void;
};
export type TypesetControl = {
  readonly state:TypesetState;
  go(index:number,immediate?:boolean):void;
  seek(progress:number,from?:number,to?:number):void;
  refresh():void;
  destroy():void;
};
export const movements:readonly TypesetMode[];
export function typeset(root:HTMLElement,options?:TypesetOptions):TypesetControl;
export function pairWords(a:string[],b:string[]):number[];
