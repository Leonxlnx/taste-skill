// Fit a short title against the measured ink, including ascenders, accents,
// descenders and the travel of moving parts. All coordinates here are in
// picture-mask pixels. Only the final composition is scaled to its container.
import './help.mjs';

// For each column find the top and bottom edge. Repeat across rows for the
// left and right edge. Dilate both ways, so diagonal corners keep their gap.
export function guard(shape) {
  function fence(slices) {
    const pad=Math.ceil(Math.max(shape.w,shape.h)*.046);
    const n=slices.length+pad*2;
    const start=new Float64Array(n).fill(Infinity),end=new Float64Array(n).fill(-Infinity);
    for(let i=0;i<slices.length;i++){
      const span=slices[i];
      if(!span)continue;
      for(let j=i;j<=i+2*pad;j++){
        start[j]=Math.min(start[j],span[0]-pad);
        end[j]=Math.max(end[j],span[1]+pad);
      }
    }
    return {start,end,pad};
  }
  return {rows:fence(shape.rows),cols:fence(shape.cols)};
}

// Translate a line along one axis until its first contact with a fence.
// x = left of the text for a vertical move, y = top for a horizontal move.
// With zero shared slices there is no constraint from that edge.
export function contact(fence,line,scale,offset,before,vertical) {
  const edge=before?fence.start:fence.end;
  const along=vertical?'cols':'rows';
  let limit=before?Infinity:-Infinity;
  for(const p of line.parts){
    const map=p.shape[along];
    const start=offset+fence.pad+scale*(vertical?p.x:p.y);
    const deep=vertical?p.y:p.x;
    const first=Math.max(0,Math.floor(-start/scale)),last=Math.min(map.length,Math.ceil((edge.length-start)/scale));
    for(let t=first;t<last;t++){
      const ink=map[t];
      if(!ink)continue;
      const lo=Math.max(0,Math.floor(start+t*scale));
      const hi=Math.min(edge.length,Math.ceil(start+(t+1)*scale));
      const d=(deep+ink[before?1:0])*scale;
      for(let j=lo;j<hi;j++){
        const jump=edge[j]-d;
        if(before?jump<limit:jump>limit)limit=jump;
      }
    }
  }
  return limit;
}

// Each word is also a separate DOM span. Keep native advances, ink bearings
// and actual space width. All words on one poster use one axis pair.
function run(parts,space,i,k) {
  let advance=0,l=Infinity,r=-Infinity,t=Infinity,b=-Infinity;
  const list=[];
  for(;i<k;i++){
    const shape=parts[i],x=advance+shape.x,y=shape.y;
    list.push({i,shape,x,y});
    l=Math.min(l,x); r=Math.max(r,x+shape.w);
    t=Math.min(t,y); b=Math.max(b,y+shape.h);
    advance+=shape.advance+space;
  }
  for(const p of list){p.x-=l;p.y-=t;}
  return {w:r-l,h:b-t,parts:list};
}

// Try nearby phrase breaks before fitting the ink. Avoid separating a
// number from its unit, stranding a small joiner, or leaving a tiny line.
function breakCost(words,cut) {
  const a=words[cut-1],b=words[cut];
  if(/^\d[.,\d]*$/.test(a)&&/^(?:[$%€£]|km|kg|mm|cm|m|g|ml|l|bpm|pm|am|uhr)$/i.test(b))return 4;
  if(/^(?:a|an|the|of|for|and|to|on|in|by|at|or|your|from|with|der|die|das|dem|den|mit|zu|im|zum|zur|und|am|aus|für|ein|eine|&|\+|–)$/i.test(a))return .43;
  if(/^[.,:!?%&)–]/.test(b))return .32;
  return 0;
}

export function phrases({words,metrics:{table,em}}) {
  const n=words.length,cuts=[[]];
  for(let i=1;i<n;i++)for(const cut of cuts.slice())if(cut.length<3)cuts.push([...cut,i]);
  const rough=table.find(x=>x.wdth===100);
  const rows=cuts.map(cut=>{
    const ends=[0,...cut,n];
    const widths=ends.slice(1).map((e,j)=>run(rough.parts,rough.space,ends[j],e).w);
    const weak=cut.reduce((sum,c)=>sum+breakCost(words,c),0);
    const rag=Math.min(...widths)/Math.max(...widths);
    const cost=weak+Math.max(0,.39-rag)*.58;
    return {ends,cost,rank:cost-.11*rag};
  }).sort((a,b)=>a.rank-b.rank);
  const result=[];
  for(const {wdth,parts,space} of table)for(let count=1;count<=4;count++){
    for(const {ends,cost} of rows.filter(r=>r.ends.length===count+1&&r.cost<1).slice(0,4)){
      const lines=ends.slice(1).map((k,j)=>run(parts,space,ends[j],k));
      const w=Math.max(...lines.map(r=>r.w)),gap=em*.115;
      let h=0,area=0;
      for(const row of lines){row.y=h;h+=row.h+gap;area+=row.w*row.h;}
      result.push({lines,w,h:h-gap,gap,area,wdth,cost});
    }
  }
  return result;
}

export function fittingCode() {
  return [guard,contact,run,breakCost,phrases].join('\n');
}
