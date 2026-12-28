type Point=readonly [number,number];
type Corners=readonly Point[];
type Flight={from?:number;to?:number;arc?:number;lift?:number;roll?:number;pitch?:number};
export function plane(corners:Corners,width:number,height:number):number[]|null;
export function crossing(a:Corners,b:Corners,height:number,options?:Flight):{t:number;corners:Corners}|null;
export function handoff(source:HTMLImageElement,target:HTMLImageElement,options?:Flight&{
  start?:HTMLElement;end?:HTMLElement;layer?:number;minWidth?:number;
}):{refresh():void;finish():void;destroy():void};
