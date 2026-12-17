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
  const img = new Image();
  img.src='data:image/jpeg;base64,'+bytes;
  try { await img.decode(); } catch { return; }
  if(img.naturalWidth!==width||img.naturalHeight!==height) return;
  const canvas=document.createElement('canvas'), c=canvas.getContext('2d',{willReadFrequently:true});
  const scale=Math.min(1,1080/Math.max(width,height));
  canvas.width=Math.round(width*scale);
  canvas.height=Math.round(height*scale);
  c.imageSmoothingQuality='high';
  c.drawImage(img,0,0,canvas.width,canvas.height);
  const shot=canvas.toDataURL('image/jpeg',.90).split(',')[1];
  if (!media) return {shot};
  const [x,y,w,h]=media;
  if (x<0||y<0||x+w>101||y+h>101||w<15||h<18||w*h<850) return {shot};
  // Stay inside the measured edge to avoid picking up a border or a caption.
  canvas.width=canvas.height=14;
  c.imageSmoothingQuality='high';
  c.drawImage(img,width*(x+.035*w)/100,height*(y+.035*h)/100,
    width*.93*w/100,height*.93*h/100,0,0,14,14);
  const pixels=Array.from(c.getImageData(0,0,14,14).data).filter((_,i)=>i%4!==3);
  return {shot,pixels};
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

export async function pictures(reports,files,pairs) {
  if (reports.flat().length>156) throw Error('Use up to 156 screenshots at once.');
  const tasks=[];
  let total=0;
  for (const [i,views] of reports.entries()) {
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
      if(result.pixels)pixels.set(view,result.pixels);
    }
  } finally { await b.close(); }

  for(const pair of pairs) {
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
