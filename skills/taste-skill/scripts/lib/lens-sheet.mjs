import { paintTools } from './paint-engine.mjs';
import { inspectPaint } from './paint-source.mjs';

// Pick only colors actually sampled from the picture. Keep the two ends of
// the range and the intermediate colors that cover the most missing ground.
export function stops(samples, {lab,decode}, ink) {
  const tones=samples.map(({color,reach,share})=>{
    const point=lab(decode(color));
    return {hex:color.slice(1),point,weight:.56+Math.sqrt(share)+.22*reach};
  }).sort((a,b)=>a.point[0]-b.point[0]);
  const gap=(a,b)=>Math.hypot(...a.point.map((v,i)=>v-b.point[i]));
  const first=tones[0],last=tones.at(-1);
  if(!last||first===last)throw Error('Use a picture with more than one visible color.');
  const set=[first,last];
  while(set.length<5){
    let high=.055, pick;
    for(const t of tones){
      const near=Math.min(...set.map(x=>gap(t,x)));
      const score=near*t.weight;
      if(score>high){pick=t;high=score}
    }
    if(!pick)break;
    set.push(pick);
  }
  set.sort((a,b)=>a.point[0]-b.point[0]);
  if(ink==='dark'||(ink==='auto'&&samples[0].color.slice(1)===last.hex))set.reverse();
  return set.map(t=>t.hex);
}

export async function pictureStops(name, ink) {
  const {picture,pictureLab}=await import('./style-picture.mjs');
  picture(name);
  return pictureLab(async(tab,read)=>{
    const {samples}=await inspectPaint(tab,read,name);
    return stops(samples,paintTools(),ink);
  });
}

// Render directly into one small contact sheet. No separate phone and desktop
// exports until a shape has been chosen. Leave a larger gap between pairs.
export function contactSheet({forms,paint}, {shape:unused,...options}) {
  const columns=4, rows=Math.ceil(forms.length/columns);
  const wide=256, tall=74, height=160, between=4, gap=16;
  const stride=wide+tall+between+gap;
  const w=stride*columns-gap,h=(height+gap)*rows-gap;
  const bytes=new Uint8ClampedArray(w*h*4);
  bytes.fill(255);
  const order=[];
  for(let i=0;i<forms.length;i++){
    const shape=forms[i], x=(i%columns)*stride, y=Math.floor(i/columns)*(height+gap);
    if(!(i%columns))order.push([]);
    order.at(-1).push(shape);
    for(const [left,width] of [[x,wide],[x+wide+between,tall]]){
      const frame=paint({...options,shape},width,height);
      for(let j=0;j<height;j++)bytes.set(frame.bytes.subarray(j*width*4,(j+1)*width*4),4*((y+j)*w+left));
    }
  }
  return {image:{bytes,width:w,height:h},report:{format:'taste-gradient-sheet/1',options,order}};
}
