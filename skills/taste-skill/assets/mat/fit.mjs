// Calculate a print layout in Node. Use one unit and the actual image ratios.
// node fit.mjs --example    print a sample with dimensions and styles
// node fit.mjs -            read one JSON layout from standard input
// See README.md for the markup. No browser scripts needed.
import '../../scripts/lib/help.mjs';
import { existsSync, readFileSync, realpathSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

function length(value,name,zero=false){
  if(typeof value!=='number'||!Number.isFinite(value)||(value===0?!zero:value<1e-6)||value>1e7)
    throw new RangeError('Check '+name+'.');
  return value;
}
function pair(values,name){
  if(!Array.isArray(values)||values.length!==2)throw new TypeError('Expected a pair for '+name+'.');
  return [length(values[0],name),length(values[1],name)];
}

function sheet({paper,pixels,margin=0,rail=0}){
  const [w,h]=pair(paper,'paper size'),[u,v]=pair(pixels,'image size');
  length(margin,'minimum margin',true);
  length(rail,'frame width',true);
  const fit=Math.min((w-2*margin)/u,(h-2*margin)/v);
  if(!Number.isFinite(fit)||fit<=0)throw new RangeError('No space for the image.');
  const iw=u*fit,ih=v*fit;
  return {paper:[w,h],image:[iw,ih],border:[Math.max(0,(w-iw)/2),Math.max(0,(h-ih)/2)],
    outer:[w+2*rail,h+2*rail],rail};
}

// Round only when emitting CSS. Coordinates are physical from top left.
// No option can zoom the room or replace a missing piece with a crop.
const pct=(value,total)=>Number((100*value/total).toFixed(7))+'%';
export function hang({wall,center,items,gap=0}){
  const [w,h]=pair(wall,'wall size');
  const [x,y]=pair(center===undefined?[w/2,h/2]:center,'center');
  length(gap,'gap',true);
  if(!Array.isArray(items)||!items.length||items.length>64)throw new RangeError('Choose 1 to 64 prints.');
  const works=Array.from(items,sheet);
  const width=works.reduce((sum,p)=>sum+p.outer[0],(works.length-1)*gap);
  const height=Math.max(...works.map(p=>p.outer[1]));
  const exceeds=(middle,extent,total)=>Math.abs(middle-total/2)+extent/2>total*(.5+1e-12);
  if(exceeds(x,width,w)||exceeds(y,height,h))throw new RangeError('The framed selection extends beyond the wall.');
  let left=x-width/2;
  for(const item of works){
    const [ow,oh]=item.outer,[pw,ph]=item.paper;
    item.center=[left+ow/2,y];
    const [bx,by]=item.border;
    item.css='--th-left:'+pct(left,w)+';--th-top:'+pct(y-oh/2,h)+
      ';--th-width:'+pct(ow,w)+';--th-height:'+pct(oh,h)+
      ';--th-edge-x:'+pct(item.rail,ow)+';--th-edge-y:'+pct(item.rail,oh)+
      ';--th-x:'+pct(bx,pw)+';--th-y:'+pct(by,ph);
    left+=ow+gap;
  }
  return {width,height,works,css:'--th-span:'+w+' / '+h};
}
if(import.meta.main??(process.argv[1]&&existsSync(process.argv[1])&&realpathSync(process.argv[1])===realpathSync(fileURLToPath(import.meta.url)))){
  try{
    const [option,...more]=process.argv.slice(2);
    if(more.length||!['-','--example'].includes(option))throw Error('Use --example or - to read JSON from standard input.');
    const input=option==='-'?JSON.parse(readFileSync(0,'utf8').replace(/^\uFEFF/,'')):{
      wall:[200,150],center:[100,56],
      items:[{paper:[30,40],pixels:[2400,3600],margin:2,rail:1}]
    };
    console.log(JSON.stringify(hang(input),null,2));
  }catch(e){
    console.error(e instanceof RangeError?e.message:'Check the layout. Use --help for the available options.');
    process.exitCode=1;
  }
}
