// Run on a finished contact sheet in a blank tab. A run needs matching
// colour on both margins over time AND open space across most of the
// join. Never infer the visual order of a long page from missing pixels.
import './help.mjs';

export async function scan({image,left,top,w,depth,vh,first}){
  const pic=new Image();
  pic.src='data:image/jpeg;base64,'+image;
  await pic.decode();
  const canvas=document.createElement('canvas');
  canvas.width=144;
  canvas.height=depth;
  const g=canvas.getContext('2d');
  g.drawImage(pic,left,top,w,depth,0,0,144,depth);
  const bytes=g.getImageData(0,0,144,depth).data;
  const pixel=(x,y)=>bytes.subarray((144*y+x)*4,(144*y+x)*4+3);
  const diff=(a,b)=>Math.max(Math.abs(a[0]-b[0]),Math.abs(a[1]-b[1]),Math.abs(a[2]-b[2]));
  const rows=new Uint8Array(depth);
  const spans=[];
  for(let y=first;y<depth;y++){
    const edges=[2,4,6,137,139,141].map(x=>pixel(x,y));
    const color=edges.find(c=>edges.filter(x=>diff(c,x)<=10).length>=5);
    if(!color)continue;
    for(let x=0;x<144;x++)if(diff(pixel(x,y),color)<14)rows[y]++;
    const prev=spans.at(-1),broad=Number(rows[y]>=72);
    if(prev&&y-prev.last<vh*.09&&diff(prev.color,color)<8){
      prev.last=y;
      prev.known++;
      prev.broad+=broad;
    }else{
      spans.push({color,start:y,last:y,known:1,broad});
    }
  }
  const main=spans.filter(s=>{
    const size=s.last-s.start;
    return size>=vh*.28&&s.known>=size*.65&&s.broad>=s.known*.24;
  });
  const ends=[];
  for(let i=1;i<main.length;i++){
    const s=main[i],a=main[i-1];
    if(s.start-a.last>vh*.06||diff(a.color,s.color)<10)continue;
    const center=Math.round((a.last+s.start)/2);
    const gap=Math.max(2,Math.round(vh*.025));
    let before=0,after=0;
    for(let y=0;y<gap;y++){
      before+=rows[center-y-gap];
      after+=rows[center+y+gap];
    }
    if(Math.min(before,after)>=110*gap)ends.push(center);
  }
  return ends;
}

export async function checkFlow(tab,views,{page,strips}){
  if(!page)return;
  for(const strip of strips){
    const {width,scale,depth}=strip;
    const v=views.find(view=>view.width===width);
    if(!v||width<960||!v.frames||v.frames.length<4||v.frames[0]!==0||
      v.frames.some((y,i)=>i&&y-v.frames[i-1]>v.height))continue;
    const vh=v.height*scale;
    if(vh<42||depth<vh*3.5)continue;
    const next=v.shape.bands?.[1]||v.height;
    const first=Math.round(Math.max(vh*.75,Math.min(vh*1.35,next*scale)));
    const cuts=await tab.evaluate(scan,{image:page,...strip,first,vh});
    if(cuts.length<3||cuts.at(-1)-cuts[0]<vh*1.2)continue;
    v.counts['color-bands']=1;
    v.findings.push({
      level:'review',code:'color-bands',where:'scroll '+Math.round(cuts[0]/scale)+'px',
      what:cuts.length+' broad color changes below the opening. Check page.jpg. Can a detail cross a boundary or two decisions share a surface?'
    });
  }
}
