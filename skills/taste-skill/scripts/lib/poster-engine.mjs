// Compare arrangements of the same words and subject at three reading
// sizes. Search the real silhouette in both directions. No random styling,
// horizontal letter scaling, fixed baselines or clipping a long headline.
import './help.mjs';
import { hash, ranked } from './style-random.mjs';
import { guard, contact, phrases, fittingCode } from './poster-fit.mjs';

export const forms={
  bend:'Read down the left edge of the subject.',
  arc:'Start to its right. Follow the outline down.',
  step:'Start high on the left. Finish low on the right.',
  back:'Start high on the right. Return to the left.',
  breath:'Leave the subject in the pause between phrases.',
  ledge:'Fit the first phrase beside the subject and finish across the foot.',
  hook:'Start across the top and turn down one edge.',
  rise:'Set the title under the subject.',
  fall:'Bring the subject up to the title.'
};

function set(data,preferred) {
  const {picture:{shape:art},metrics:{em}}=data;
  const {w,h}=art,{cols,rows}=guard(art);
  const goals=[510,747,1070];
  const best=goals.map(()=>new Map());

  function enter(key,q,s,xs,ys){
    let x=0,y=0,right=w,bottom=h;
    for(let i=0;i<xs.length;i++){
      x=Math.min(x,xs[i]); y=Math.min(y,ys[i]);
      right=Math.max(right,xs[i]+q.lines[i].w*s); bottom=Math.max(bottom,ys[i]+q.lines[i].h*s);
    }
    const width=right-x,height=bottom-y;
    const density=(w*h+q.area*s*s)/(width*height);
    const wordShare=q.area*s*s/(w*h+q.area*s*s);
    const balance=Math.abs(wordShare-.40);
    const common=q.cost+.58*balance+.24*Math.abs(q.wdth-preferred)/64+
      .20*Math.max(0,75-q.wdth)/11+.50*Math.max(0,.70-density);
    for(let i=0;i<goals.length;i++){
      const target=goals[i],pad=i===2?52:35;
      const scale=Math.min((1000-pad*2)/width,(target*1.28-pad*2)/height);
      const size=s*scale*em,tall=scale*height+2*pad;
      const fit=Math.abs(Math.log((height/width)/((target-2*pad)/(1000-2*pad))));
      const cost=common+.49*fit+.73*Math.max(0,1-size/[94,116,140][i])+
        .42*Math.max(0,.71-scale*width/1000)-.14*Math.min(1,size/(target*.34));
      if(best[i].has(key)&&best[i].get(key).cost<=cost)continue;
      best[i].set(key,{key,cost,q,s,xs,ys,x,y,width,scale,tall,size,pad});
    }
  }

  for(const q of phrases(data)){
    const {lines}=q;

    // Set each row against the object independently. A row outside the
    // picture's projection can come back in, but preserve reading order.
    if(lines.length<=3||q.h/q.w<1.6){
      for(const depth of [.65,.9,1.08,1.44,1.96])for(const offset of [0,.5,1]){
        const s=h*depth/q.h;
        if(q.w*s<w*.25||q.w*s>w*3.1)continue;
        const ys=lines.map(r=>(h-q.h*s)*offset+r.y*s);
        for(const before of [true,false]){
          const xs=lines.map((r,j)=>{
            const d=contact(rows,r,s,ys[j],before,false);
            return before?Math.min(d,w*.32-r.w*s):Math.max(d,w*.68);
          });
          enter(before?'bend':'arc',q,s,xs,ys);
        }
      }
    }

    // Above and below. Set the block as a whole, leaving optical room
    // around accents and descenders even when the baseline passes the art.
    for(const span of [.68,.82,1,1.19,1.48,1.86,2.38]){
      const s=w*span/q.w;
      const xs=lines.map(r=>(w-r.w*s)/2);
      for(const before of [true,false]){
        let edge=before?h*.25-q.h*s:h*.75;
        for(let i=0;i<lines.length;i++){
          const r=lines[i],d=contact(cols,r,s,xs[i],before,true)-r.y*s;
          edge=before?Math.min(edge,d):Math.max(edge,d);
        }
        enter(before?'fall':'rise',q,s,xs,lines.map(r=>edge+r.y*s));
      }
    }
    if(lines.length!==2)continue;
    const [a,b]=lines;

    // An L built from two phrases. Seek a common outer edge, tuck the
    // short phrase into the silhouette and wrap the longer one around it.
    for(const fold of [true,false]){
      const [short,long]=fold?[a,b]:[b,a];
      if(long.w<short.w*1.25)continue;
      for(const depth of [.35,.5,.68,.85,1.05])for(const seat of [.32,.58,.82]){
        const s=h*depth/short.h;
        if(long.w*s<w*.87||long.w*s>w*3.1)continue;
        const y=(h-short.h*s)*(fold?seat:1-seat);
        const edge=contact(rows,short,s,y,fold,false);
        const x=fold?Math.min(edge,w*.28-short.w*s):Math.max(edge,w*.72);
        const span=fold?x:x+(short.w-long.w)*s;
        const coast=contact(cols,long,s,span,!fold,true);
        const v=fold?Math.max(coast,h*.75,y+(short.h+q.gap)*s):
          Math.min(coast,h*.25-long.h*s,y-(long.h+q.gap)*s);
        const spread=fold?Math.abs(span+long.w*s-w):Math.abs(span);
        if(spread<.42*w)enter(fold?'ledge':'hook',q,s,fold?[x,span]:[span,x],fold?[y,v]:[v,y]);
      }
    }

    // Opposite corners. Tuck each fragment into its own gap. Protect
    // vertical progress even if the picture has a very deep notch.
    for(const extra of [.06,.21,.43,.68])for(const reach of [.51,.68,.85]){
      const s=w*(1+extra*2)*reach/q.w;
      for(const reverse of [false,true]){
        const left=-w*extra,right=w*(1+extra);
        const x1=reverse?right-a.w*s:left,x2=reverse?left:right-b.w*s;
        const y1=Math.min(contact(cols,a,s,x1,true,true),h*.43-a.h*s);
        const y2=Math.max(contact(cols,b,s,x2,false,true),h*.57,y1+(a.h+q.gap)*s);
        enter(reverse?'back':'step',q,s,[x1,x2],[y1,y2]);
      }
    }

    // In a natural word space. Give both fragments the same baseline
    // even if only one of them has a descender.
    const top=r=>r.parts[0].shape.y-r.parts[0].y;
    for(const factor of [.28,.38,.52,.67,.91,1.15,1.5]){
      const s=h*factor/em;
      const y1=(h-s*(a.h+b.h+top(b)-top(a))/2)/2,y2=y1+(top(b)-top(a))*s;
      const x1=Math.min(contact(rows,a,s,y1,true,false),w*.28-a.w*s);
      const x2=Math.max(contact(rows,b,s,y2,false,false),w*.72);
      enter('breath',q,s,[x1,x2],[y1,y2]);
    }
  }
  return best;
}

function exportView(data,pick) {
  const {key,cost,q,s,xs,ys,x,y,width,scale,tall,size,pad}=pick;
  const {shape,raster}=data.picture;
  const left=(1000-scale*width)/2-scale*x,top=pad-scale*y;
  const round=v=>Math.round(v*1000)/1000;
  const pieces=q.lines.flatMap((line,j)=>line.parts.map(p=>({
    x:round(left+(xs[j]+(p.x-p.shape.x)*s)*scale),
    y:round(top+(ys[j]+(p.y-p.shape.y)*s)*scale),
    w:round(p.shape.advance*s*scale),row:j
  })));
  return {key,cost:round(cost),height:round(tall),size:round(size),wdth:q.wdth,pieces,
    image:{x:round(left-shape.x*scale),y:round(top-shape.y*scale),w:round(raster[0]*scale),h:round(raster[1]*scale)}};
}

export function pathOrder(seed) {
  return {preferred:72+hash('wdth'+seed)%49,order:ranked(Object.keys(forms),seed,x=>x)};
}

export function arrange(data,{order,preferred}) {
  const [wide,mid,thin]=set(data,preferred);
  const ids=order.filter(id=>wide.has(id));
  function phone(map,key) {
    const ties={hook:['back','fall'],ledge:['step','rise'],breath:['step','back'],bend:['step','fall'],arc:['back','rise'],step:['step'],back:['back'],rise:['rise'],fall:['fall']};
    const price=v=>v.cost-(v.key===key ? .24 : ties[key].includes(v.key) ? .14 : 0);
    return [...map.values()].sort((a,b)=>price(a)-price(b))[0];
  }
  const candidates=ids.map(key=>{
    const views=[wide.get(key),phone(mid,key),phone(thin,key)].map(p=>exportView(data,p));
    const cost=views.reduce((sum,v,i)=>sum+v.cost*[.57,.14,.29][i],0);
    return {key,views,cost};
  });
  const min=Math.min(...candidates.map(c=>c.cost));
  const first=candidates.find(c=>c.cost<=min+.17);
  return [first,...candidates.filter(c=>c!==first).sort((a,b)=>a.cost-b.cost)];
}

export function compose(data,seed) {
  return arrange(data,pathOrder(seed));
}

export function engineCode(){
  return [fittingCode(),set,exportView,arrange].join('\n');
}
