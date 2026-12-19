// Optional, explicitly requested pixels. Look names each capture itself.
// Never follow an arbitrary path from a JSON report. Re-encode the previews
// on a blank tab and leave the detailed measurements out of the comparison.
import { dirname, join } from 'node:path';
import { lstatSync, readFileSync } from 'node:fs';
import { startChrome, openTab } from '../skills/taste-skill/scripts/lib/browser.mjs';

// Reject implausible dimensions before decoding. Look produces plain JPEGs.
function matches(bytes,w,h) {
  if (bytes.length<12 || bytes.readUInt16BE(0)!==0xffd8) return false;
  let i=2;
  while (i+9<bytes.length && bytes[i]===255) {
    const marker=bytes[i+1], length=bytes.readUInt16BE(i+2);
    if (length<2 || i+2+length>bytes.length) break;
    if (marker===0xc0 || marker===0xc2)
      return length>=8 && bytes.readUInt16BE(i+5)===h && bytes.readUInt16BE(i+7)===w;
    if (marker===0xda || marker===0xd9) break;
    i+=length+2;
  }
  return false;
}

async function sample({width,height,media,bytes}) {
  function trace(c,width,height){
    // Look for an area of fine, consistently slanted strokes. A high
    // gradient alone would flag ordinary lettering and photographic detail.
    const pixels=c.getImageData(0,0,width,height).data;
    const val=new Float32Array(width*height);
    for(let i=0;i<val.length;i++)val[i]=pixels[i*4]*.299+pixels[i*4+1]*.587+pixels[i*4+2]*.114;
    const n=32,spots=new Map();
    for(let y=1;y+n<height;y+=n)for(let x=1;x+n<width;x+=n){
      let xx=0,yy=0,xy=0,ink=0,length=0;
      for(let j=0;j<n;j++)for(let i=x+(y+j)*width,end=i+n;i<end;i++){
        const dx=val[i+1]-val[i-1],dy=val[i+width]-val[i-width];
        const z=dx*dx+dy*dy;
        if(z<25)continue;
        xx+=dx*dx;yy+=dy*dy;xy+=dx*dy;ink++;length+=Math.sqrt(z);
      }
      const sum=xx+yy;
      if(ink<n*n*.73||length*length<.5625*sum*ink||Math.hypot(xx-yy,2*xy)<.43*sum||Math.abs(xy)<.11*sum)continue;
      const a=xx<yy?width:1,b=xx<yy?1:width;
      let turns=0;
      for(let j=0;j<n;j++){
        let last=0;
        for(let k=0,i=x+y*width+j*b;k<n;k++,i+=a){
          const d=val[i+a]-val[i-a];
          if(Math.abs(d)<4)continue;
          if(last*d<0)turns++;
          last=d;
        }
      }
      if(turns>=9*n&&sum/ink>240)spots.set(x+' '+y,[x,y]);
    }
    const count=spots.size,groups=[];
    while(spots.size){
      const stack=[spots.values().next().value],group=[];
      while(stack.length){
        const [x,y]=stack.pop();
        if(!spots.delete(x+' '+y))continue;
        group.push([x,y]);
        for(let u=-n;u<=n;u+=n)for(let v=-n;v<=n;v+=n){
          const p=spots.get((x+u)+' '+(y+v));
          if(p)stack.push(p);
        }
      }
      groups.push(group);
    }
    const largest=groups.sort((a,b)=>b.length-a.length)[0]??[];
    const cells=width*height/(n*n);
    const mark=count>=Math.max(13,.021*cells)&&largest.length>=Math.max(8,.009*cells);
    return mark;
  }
  const img = new Image();
  img.src='data:image/jpeg;base64,'+bytes;
  try { await img.decode(); } catch { return; }
  if(img.naturalWidth!==width||img.naturalHeight!==height) return;
  const canvas=document.createElement('canvas'), c=canvas.getContext('2d',{willReadFrequently:true});
  let strokes=false;
  if(width>=720){
    canvas.width=width;canvas.height=height;
    c.drawImage(img,0,0);
    strokes=trace(c,width,height);
  }
  const scale=Math.min(1,1080/Math.max(width,height));
  canvas.width=Math.round(width*scale);
  canvas.height=Math.round(height*scale);
  c.imageSmoothingQuality='high';
  c.drawImage(img,0,0,canvas.width,canvas.height);
  const shot=canvas.toDataURL('image/jpeg',.90).split(',')[1];
  if (!media) return {shot,strokes};
  const [x,y,w,h]=media;
  if (x<0||y<0||x+w>101||y+h>101||w<15||h<18||w*h<850) return {shot,strokes};
  // Stay inside the measured edge to avoid picking up a border or a caption.
  canvas.width=canvas.height=14;
  c.imageSmoothingQuality='high';
  c.drawImage(img,width*(x+.035*w)/100,height*(y+.035*h)/100,
    width*.93*w/100,height*.93*h/100,0,0,14,14);
  const pixels=Array.from(c.getImageData(0,0,14,14).data).filter((_,i)=>i%4!==3);
  return {shot,strokes,pixels};
}

function similar(p,q) {
  if(!p||!q||p.length!==q.length) return false;
  let error=0,dot=0,normA=0,normB=0;
  // Center each channel separately. Flat color or a shared tint tells us
  // little about what was shown. Also require a close absolute color match.
  for(let k=0;k<3;k++){
    const mean=v=>v.reduce((sum,c,i)=>sum+(i%3===k?c:0),0)*3/v.length;
    const a=mean(p),b=mean(q);
    for(let i=k;i<p.length;i+=3){
      const x=p[i]-a,y=q[i]-b;
      dot+=x*y;
      normA+=x*x;
      normB+=y*y;
      error+=Math.abs(p[i]-q[i]);
    }
  }
  return Math.min(normA,normB)>p.length*144 && error<p.length*13 && dot>.93*Math.sqrt(normA*normB);
}

// Reconstruct only the strips that Look itself joined. Match the fixed
// page.jpg dimensions before decoding. No filenames or DOM from the site.
function layout(views){
  let x=8,depth=0;
  const cells=[];
  for(const mobile of [false,true]){
    const view=views.find(v=>(v.width<600)===mobile&&v.frames);
    if(!view)continue;
    const {width,height,frames}=view;
    let prev=frames[0]-height,y=-height,gaps=0;
    for(const top of frames){
      const size=top-prev;
      if(size<=0)continue;
      if(size>height)gaps++;
      y+=size>height?height*1.06:size;
      prev=top;
    }
    const scale=Math.min((mobile?225:516)/width,1640/(y+height));
    const w=Math.round(width*scale),h=Math.ceil((y+height)*scale);
    cells.push({index:views.indexOf(view),x,w,h,v:Math.min(h,Math.round(height*scale)),gaps});
    x+=w+8;
    depth=Math.max(depth,h);
  }
  return {cells,width:x,height:depth+39};
}

async function crop({width,height,cells,bytes}){
  const image=new Image();
  image.src='data:image/jpeg;base64,'+bytes;
  try{await image.decode()}catch{return}
  if(image.naturalWidth!==width||image.naturalHeight!==height)return;
  const canvas=document.createElement('canvas'),g=canvas.getContext('2d',{willReadFrequently:true});
  return cells.map(({x,w,h,v})=>{
    canvas.width=w;canvas.height=h;
    g.drawImage(image,x,31,w,h,0,0,w,h);
    const strip=canvas.toDataURL('image/jpeg',.91).split(',')[1];
    // Match the broad balance of light and dark after the first screen.
    // Avoid re-sending a second large image to the command line.
    if(h<v*2.7)return {strip};
    const pixels=g.getImageData(0,v,w,h-v).data;
    const features=new Float32Array(20*72);
    for(let i=0;i<features.length;i++){
      const left=Math.round(i%20*w/20),right=Math.round((i%20+1)*w/20);
      const top=Math.round(Math.floor(i/20)*(h-v)/72),end=Math.round((Math.floor(i/20)+1)*(h-v)/72);
      let value=0;
      for(let y=top;y<end;y++)for(let x=left;x<right;x++){
        const j=4*(x+y*w);
        value+=.299*pixels[j]+.587*pixels[j+1]+.114*pixels[j+2];
      }
      features[i]=value/Math.max(1,(right-left)*(end-top));
    }
    return {strip,features:Array.from(features,Math.round)};
  });
}

function likeness(a,b){
  if(!a||!b||a.length!==b.length)return;
  const mean=v=>v.reduce((sum,c)=>sum+c,0)/v.length;
  const ca=mean(a),cb=mean(b);
  let u=0,v=0,t=0,m=0;
  for(let i=0;i<a.length;i++){
    const x=a[i]-ca,y=b[i]-cb;
    u+=x*x;
    v+=y*y;
    t+=x*y;
    m+=x*(b[i+19-2*(i%20)]-cb);
  }
  if(Math.min(u,v)<a.length*225)return;
  const length=Math.sqrt(u*v);
  if(t>.925*length)return 'direct';
  if(m>.925*length)return 'mirror';
}

// Keep the same size limit and file checks as opening screenshots.
// A fixed filename is used even if a report supplies an unexpected value.
function pageTask(views,file,id){
  const {cells,width,height}=layout(views);
  const bad=()=>{throw Error('Use an original --full report with its page.jpg for '+String.fromCharCode(65+id)+'.')};
  if(!cells.length||cells.some(p=>p.w<24||p.h<1||p.h>1641||p.v<1))bad();
  const path=join(dirname(file),'page.jpg');
  let bytes;
  try{
    const stat=lstatSync(path);
    if(!stat.isFile()||stat.nlink!==1||!stat.size||stat.size>2*1024*1024)bad();
    bytes=readFileSync(path);
  }catch{bad()}
  if(!matches(bytes,width,height))bad();
  for(const v of views)delete v.frames;
  return {views,cells,width,height,bad,bytes};
}

export async function pictures(reports,files,pairs,full=false) {
  if (reports.flat().length>156) throw Error('Use up to 156 screenshots at once.');
  const tasks=[];
  const pages=[],measurements=new Map();
  let total=0;
  for (const [i,views] of reports.entries()) {
    if(full){
      const page=pageTask(views,files[i],i);
      pages.push(page);
      total+=page.bytes.length;
    }
    for(const view of views) {
      const {width,height,image}=view;
      const label=String.fromCharCode(65+i)+' at '+width+'×'+height;
      const bad=()=>{throw Error('Expected the original Look JPEG next to report '+label+'.');};
      const fixed=width===1440&&height===900?'desktop.jpg':width===390&&height===844?'phone.jpg':null;
      if (typeof image!=='string' || (image!==width+'x'+height+'.jpg' && image!==fixed))bad();
      delete view.image;
      const path=join(dirname(files[i]),image);
      let bytes;
      try {
        const stat=lstatSync(path);
        if (!stat.isFile() || stat.nlink!==1 || stat.size>2*1024*1024) bad();
        total+=stat.size;
        if(total>64*1024*1024)throw Error('size');
        bytes=readFileSync(path);
      } catch {
        if(total>64*1024*1024)throw Error('Choose reports totaling at most 64 MiB of screenshots.');
        bad();
      }
      if(!matches(bytes,width,height)) bad();
      tasks.push({view,bytes,bad});
    }
  }
  const b=startChrome({args:['--disable-gpu','--disable-extensions','--disable-background-networking']});
  const pixels=new Map();
  try {
    await b.ready;
    const tab=await openTab(b);
    await tab.call('Network.enable');
    await tab.call('Network.setBlockedURLs',{urls:['https://*','http://*','file://*']});
    for(const {view,bytes,bad} of tasks) {
      const {width,height,shape}=view;
      const result=await tab.evaluate(sample,{width,height,media:shape.media,bytes:bytes.toString('base64')});
      if(!result?.shot)bad();
      view.shot=result.shot;
      if(result.strokes)view.shape.strokes=true;
      if(result.pixels)pixels.set(view,result.pixels);
    }
    for(const {views,cells,width,height,bad,bytes} of pages){
      const result=await tab.evaluate(crop,{width,height,cells,bytes:bytes.toString('base64')});
      if(!result||result.length!==cells.length)bad();
      for(const [i,{index,w,h,v,gaps}] of cells.entries()){
        const {strip,features}=result[i];
        if(!strip)bad();
        views[index].page={strip,w,h,v,gaps};
        if(features&&!gaps)measurements.set(views[index],features);
      }
    }
  } finally { await b.close(); }

  for(const pair of pairs) {
    if(pages.length)for(const kind of ['direct','mirror']){
      const widths=[];
      for(const a of reports[pair.i]){
        const b=reports[pair.j].find(v=>a.width===v.width&&a.height===v.height);
        if(b&&likeness(measurements.get(a),measurements.get(b))===kind)widths.push(a.width);
      }
      if(!widths.length)continue;
      pair.inspect=true;
      const note='Below the opening, the broad areas of light and dark '+(kind==='direct'?'match':'mirror each other')+' at '+widths.map(x=>x+'px').join(', ')+'. Check the middle and ending.';
      pair.reason=pair.reason?pair.reason+' '+note:note;
    }
    const matches=[];
    for(const a of reports[pair.i]){
      const b=reports[pair.j].find(r=>a.width===r.width&&a.height===r.height);
      if (b && similar(pixels.get(a),pixels.get(b)))matches.push(a.width);
    }
    if(!matches.length) continue;
    pair.inspect=true;
    const note='The main pictures look similar at '+matches.map(x=>x+'px').join(', ')+'. Check the subject and crop.';
    pair.reason=pair.reason?pair.reason+' '+note:note;
  }
}
