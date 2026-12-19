// Read the silhouette of a still or every 60 Hz frame of one bundled rig.
// Measure real letters in a blank offline browser at the same axis values
// as the exported CSS. No title, project URL or file path becomes code.
import './help.mjs';
import { readFileSync } from 'node:fs';
import { draw } from './mascot-svg.mjs';
import { script, mountName } from './mascot-player.mjs';

export function face() {
  const local=file=>new URL('../../assets/poster/anybody/'+file,import.meta.url);
  return {
    font:'data:font/woff2;base64,'+readFileSync(local('latin.woff2')).toString('base64'),
    license:readFileSync(local('OFL.txt'),'utf8').replace(/\r\n/g,'\n')
  };
}

// A pair of half-open intervals per row and column. The inner gap of a
// letter never counts as room for a picture. Preserve spaces between words.
function ink(ctx) {
  const {width:w,height:h}=ctx.canvas;
  const pixels=ctx.getImageData(0,0,w,h).data;
  let x=w,y=h,r=0,b=0;
  const rows=Array(h).fill(null),cols=Array(w).fill(null);
  for(let j=0;j<h;j++) for(let i=0;i<w;i++){
    if(pixels[(j*w+i)*4+3]<3)continue;
    if(!rows[j])rows[j]=[i,i+1];
    if(!cols[i])cols[i]=[j,j+1];
    rows[j][1]=i+1;
    cols[i][1]=j+1;
    x=Math.min(x,i); y=Math.min(y,j); r=Math.max(r,i+1); b=Math.max(b,j+1);
  }
  if(!r)return null;
  const trim=(lines,l,r,d)=>lines.slice(l,r).map(p=>p&&[p[0]-d,p[1]-d]);
  return {x,y,w:r-x,h:b-y,rows:trim(rows,y,b,x),cols:trim(cols,x,r,y)};
}

async function silhouette({name,svg,src,width,height}) {
  const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d',{willReadFrequently:true});
  let player,still,node;
  if(svg){
    node=new DOMParser().parseFromString(svg,'image/svg+xml').documentElement;
    player=window[name](node,null);
  }else{
    still=new Image();
    still.src=src;
    await still.decode();
    width=still.naturalWidth;
    height=still.naturalHeight;
  }
  const scale=320/Math.max(width,height);
  canvas.width=Math.max(1,Math.round(width*scale));
  canvas.height=Math.max(1,Math.round(height*scale));
  ctx.imageSmoothingQuality='high';
  const frames=(player?.end??0)+1;
  for(let frame=0;frame<frames;frame++){
    let pic=still;
    if(player){
      player.seek(frame);
      const blob=new Blob([new XMLSerializer().serializeToString(node)],{type:'image/svg+xml'});
      pic=new Image();
      pic.src=URL.createObjectURL(blob);
      try{await pic.decode();}finally{URL.revokeObjectURL(pic.src);}
    }
    ctx.drawImage(pic,0,0,canvas.width,canvas.height);
  }
  player?.destroy();
  return {width,height,frames,raster:[canvas.width,canvas.height],shape:ink(ctx)};
}

async function alphabet({font,words,weight}) {
  const em=112,ctx=document.createElement('canvas').getContext('2d',{willReadFrequently:true});
  const axes=[64,70,76,82,88,94,100,108,116,124,134,144];
  const base=await new FontFace('Poster','url('+font+')').load();
  document.fonts.add(base);
  const el=document.body.appendChild(document.createElement('div'));
  el.style.cssText='position:fixed;left:0;top:0;visibility:hidden;font:'+em+'px/1 Poster;white-space:pre;letter-spacing:normal;font-kerning:normal;width:max-content';
  const probe=el.appendChild(document.createTextNode(''));
  const anchor=el.appendChild(document.createElement('i'));
  anchor.style.display='inline-block';
  const table=[];
  const loaded=[base];
  try{
    for(const wdth of axes){
      const family='Pressed'+wdth;
      const variationSettings='"wdth" '+wdth+', "wght" '+weight;
      const face=await new FontFace(family,'url('+font+')',{variationSettings}).load();
      document.fonts.add(face);
      loaded.push(face);
      el.style.fontVariationSettings=variationSettings;
      const set=()=>{ctx.font=em+'px '+family;ctx.fontKerning='normal';};
      set();
      const space=ctx.measureText(' ').width;
      const parts=[];
      for(const word of words){
        const advance=ctx.measureText(word).width;
        probe.data=word;
        const rect=el.getBoundingClientRect();
        if(Math.abs(rect.width-advance)>.3)return null;
        const baseline=anchor.getBoundingClientRect().y-rect.y;
        ctx.canvas.width=Math.ceil(advance+em);
        ctx.canvas.height=em*2;
        set();
        ctx.fillText(word,em/2,em+em/4);
        const part=ink(ctx);
        if(!part)return null;
        parts.push({...part,x:part.x-em/2,y:part.y-em*1.25+baseline,advance});
      }
      table.push({wdth,space,parts});
    }
    return {em,table};
  }finally{
    for(const face of loaded)document.fonts.delete(face);
    el.remove();
  }
}

export function measuringCode() {
  return [ink,alphabet].join('\n');
}

// The editor's ZIP writer has an 8 MB limit per text file. Leave room
// for the face, controls and CSP in an HTML page with a large alpha image.
async function smaller(src) {
  const img=new Image();
  img.src=src;
  await img.decode();
  const c=document.createElement('canvas');
  const scale=Math.min(1,1360/Math.max(img.naturalWidth,img.naturalHeight));
  c.width=Math.max(1,Math.round(img.naturalWidth*scale));
  c.height=Math.max(1,Math.round(img.naturalHeight*scale));
  const ctx=c.getContext('2d');
  ctx.imageSmoothingQuality='high';
  ctx.drawImage(img,0,0,c.width,c.height);
  return c.toDataURL('image/webp',.94);
}

export async function collect(tab,{words,font,weight,art,src}) {
  if(src?.length>7500000)src=await tab.evaluate(smaller,src);
  if(src?.length>7500000)throw Error('Use a smaller image for this export.');
  const svg=art?draw(art):undefined,js=art?script(art):'',name=art?mountName(art):undefined;
  const installed=await tab.call('Runtime.evaluate',{expression:ink+'\n'+js});
  if(installed.exceptionDetails)throw Error('Could not start the offline study.');
  const picture=await tab.evaluate(silhouette,{name,svg,src,width:art?.width,height:art?.height});
  const {shape}=picture;
  if(!shape || Math.min(shape.w,shape.h)<16 || Math.max(shape.w/shape.h,shape.h/shape.w)>6)
    throw Error('Use a visible subject. Crop excess space around a long or narrow picture.');
  const metrics=await tab.evaluate(alphabet,{words,font,weight});
  if(!metrics)throw Error('Could not match this title in the browser. Try a current local Chrome.');
  return {words,weight,picture,metrics,media:{svg,js,name,src}};
}
