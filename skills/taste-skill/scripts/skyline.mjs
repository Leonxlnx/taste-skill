#!/usr/bin/env node
/*
  node skyline.mjs north hills.jpg 0,40 32,26 50,37 100,49
  node skyline.mjs dock --exact 0,60 40,60 40,29 100,29

  Let a title pass behind a distant ridge as you scroll. Mark the skyline
  left to right with x,y percentages from the uncropped top left. Give a
  local photo to follow nearby edges offline. For straight roofs replace
  the file with --exact. Check the join on a phone. Skip busy skylines.

  Link skyline.css and defer skyline.js. Keep the same photo and crop.
  <div data-sky="north">
    <img src="hills.jpg" alt="The hills at dusk">
    <div><h1>North</h1></div>
  </div>
  Set object-position in percentages. Keep the whole heading in clear sky
  above the ridge at rest. Set --sky-top for clearance. Keep actions outside.
*/
import './lib/help.mjs';
import {join} from 'node:path';
import {picture,pictureLab} from './lib/style-picture.mjs';
import {reserve} from './lib/style-folders.mjs';
import {writeNew} from './lib/files.mjs';

// Find one continuous boundary near the guides. A strong edge wins when
// the slope is plausible. With no signal stay close to the given line.
function trace({src,guide}){
  const img=new Image();
  img.src=src;
  return img.decode().then(()=>{
    const c=document.createElement('canvas'),ctx=c.getContext('2d');
    const k=Math.min(1,1400/img.width,1000/img.height);
    const w=c.width=Math.round(img.width*k),h=c.height=Math.round(img.height*k);
    if(w<32||h<32)throw Error('Use a larger photo.');
    ctx.drawImage(img,0,0,w,h);
    const px=ctx.getImageData(0,0,w,h).data;
    const band=Math.ceil(.05*h),span=2*band+1;
    const jump=new Uint8Array(span*w),guess=[];
    let cost=new Float32Array(span),part=1;
    for(let x=0;x<w;x++){
      const u=100*x/(w-1);
      while(u>guide[part][0])part++;
      const [x0,y0]=guide[part-1],[x1,y1]=guide[part];
      guess[x]=Math.round((y0+(y1-y0)*(u-x0)/(x1-x0))*h/100);
      const next=new Float32Array(span);
      for(let j=0;j<span;j++){
        const d=j-band,y=guess[x]+d;
        if(y<0||y>h||(!guess[x]&&y)){next[j]=1e8;continue}
        const a=4*(Math.max(0,y-1)*w+x),b=4*(Math.min(h-1,y)*w+x);
        let edge=0,best=Infinity;
        for(let i=0;i<3;i++)edge+=Math.abs(px[a+i]-px[b+i]);
        for(let i=Math.max(0,j-5);i<=Math.min(span-1,j+5);i++){
          const v=cost[i]+9*Math.abs(i-j);
          if(v<best){best=v;jump[x*span+j]=i}
        }
        next[j]=best+36*(d/band)**2-Math.min(350,edge);
      }
      cost=next;
    }
    const edge=[];
    let j=cost.indexOf(Math.min(...cost));
    for(let x=w-1;x>=0;x--){
      edge.push([100*x/(w-1),100*(guess[x]+j-band)/h]);
      j=jump[x*span+j];
    }
    return edge.reverse().map(p=>p.map(v=>+v.toFixed(3)));
  });
}

// The image and clipping plane move together. No duplicate title or page scroll listener.
function follow(id,edge){
  if(!window.ResizeObserver||!CSS.supports('overflow:clip')||!CSS.supports('clip-path:polygon(0 0,1px 0,0 1px)'))return;
  for(const image of document.querySelectorAll(id+'>img')){
    const box=image.nextElementSibling,title=box?.firstElementChild;
    if(!title||box.tagName!=='DIV')continue;
    const rect=node=>node.getBoundingClientRect();
    function fit(){
      box.removeAttribute('data-pass');
      const style=getComputedStyle(image),pos=style.objectPosition.split(' ');
      if(!image.naturalWidth||style.objectFit!=='cover'||pos.length!==2||!pos.every(v=>v.endsWith('%')&&parseFloat(v)>=0&&parseFloat(v)<=100))return;
      const {x,y,width,height}=rect(image);
      if(!width||!height)return;
      const k=Math.max(width/image.naturalWidth,height/image.naturalHeight);
      const w=image.naturalWidth*k,h=image.naturalHeight*k;
      const l=(width-w)*parseFloat(pos[0])/100,t=(height-h)*parseFloat(pos[1])/100;
      const path=edge.map(([a,b])=>[l+a*w/100,t+b*h/100]);
      const range=document.createRange();
      range.selectNodeContents(title);
      for(const r of range.getClientRects()){
        for(let i=1;i<path.length;i++){
          const [a,b]=path[i-1],[u,v]=path[i];
          if(a>r.right-x||u<r.left-x)continue;
          const line=z=>u===a?Math.min(b,v):b+(v-b)*(z-a)/(u-a);
          if(Math.min(line(Math.max(a,r.left-x)),line(Math.min(u,r.right-x)))<r.bottom-y+2)return;
        }
      }
      const points=path.map(([a,b])=>(100*a/width).toFixed(3)+'% '+(100*b/height).toFixed(3)+'%');
      box.setAttribute('data-pass','');
      box.style.setProperty('--contour','polygon(0 0,'+points.join(',')+',100% 0)');
    }
    const observer=new ResizeObserver(fit);
    observer.observe(box);
    observer.observe(image);
    observer.observe(title);
    image.addEventListener('load',fit);
    image.addEventListener('error',fit);
    document.fonts.ready.then(fit);
  }
}

try{
  const [name,file,...pairs]=process.argv.slice(2);
  const fail=()=>{throw Error('Use skyline.mjs --help. Check the name and points.');};
  if(!/^[a-z][a-z0-9-]{0,40}$/.test(name)||pairs.length<2||pairs.length>80)fail();
  const guide=pairs.map(p=>{
    if(!/^\d{1,3}(\.\d{1,4})?,\d{1,3}(\.\d{1,4})?$/.test(p))fail();
    return p.split(',').map(Number);
  });
  const exact=file==='--exact';
  if(guide[0][0]||guide.at(-1)[0]!==100||guide.some(([x,y],i)=>y>100||i&&(x<guide[i-1][0]||!exact&&x===guide[i-1][0])))fail();
  const photo=!exact&&picture(file);
  const edge=exact?guide:await pictureLab(async(tab,read)=>tab.evaluate(trace,{src:(await read(photo.file)).src,guide}));
  const id='[data-sky="'+name+'"]',layer=id+'>div';
  const css=id+'{position:relative;display:grid;min-height:100svh;overflow:clip}\n'+
    id+'>img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}\n'+
    layer+'{position:relative;padding-top:var(--sky-top,6svh)}\n'+layer+'>*{margin:0;overflow-wrap:anywhere}\n'+
    '@media screen and (prefers-reduced-motion:no-preference) and (forced-colors:none){\n'+
    layer+'[data-pass]{clip-path:var(--contour)}\n'+
    layer+'[data-pass]>*{position:sticky;top:var(--sky-top,6svh)}}\n';
  const dir=reserve(join('.taste-skill','skyline'));
  writeNew(join(dir,'skyline.css'),css);
  writeNew(join(dir,'skyline.js'),'('+follow+')('+JSON.stringify(id)+','+JSON.stringify(edge)+');\n');
  console.log(dir.replaceAll('\\','/'));
}catch(e){console.error(e.message);process.exitCode=1}
