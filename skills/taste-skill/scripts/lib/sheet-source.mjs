// Compare the fitted openings from this draw. Use the same offline session
// and pure renderer as proof.html. Never open an exported or project page.
import './help.mjs';
import { join } from 'node:path';
import { reserve } from './style-folders.mjs';
import { writeNew } from './files.mjs';
import { board } from './sheet-board.mjs';

export function sheet({title,words,image,embed}) {
  if(!title&&!words)throw Error('Use --sheet with --title or --words.');
  if(image&&!embed)throw Error('Add --embed to include private photos in --sheet or leave out --image.');
  const rows=[];
  async function take(tab,data,css){
    if(!rows.length)await tab.call('Emulation.setDeviceMetricsOverride',{width:1440,height:900,mobile:false,deviceScaleFactor:1});
    await tab.evaluate(async ({data,css})=>{
      const frame=document.createElement('iframe');
      frame.style.cssText='display:block;border:0;position:fixed;top:0;left:0;background:white';
      document.body.replaceChildren(frame);
      const proof=await globalThis.makeProof(data,frame);
      proof.change.textContent=css;
      globalThis.proof=proof;
    },{data,css});
    async function view(width,height){
      const size=await tab.evaluate(async ([w,h])=>{
        const {review,root}=globalThis.proof;
        review(w,h,true);
        const doc=root.ownerDocument;
        // Let responsive sources change before asking the image to decode.
        await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
        await doc.fonts.ready;
        await Promise.all([...doc.images].map(img=>img.decode()));
        const report=review(w,h,true);
        const height=Math.ceil(root.getBoundingClientRect().height);
        return {height:Math.min(height,h),size:Math.round(report.size),check:report.broken||!!report.around.length};
      },[width,height]);
      const clip={x:0,y:0,width,height:size.height,scale:1};
      const {data:bytes}=await tab.call('Page.captureScreenshot',{format:'webp',quality:94,fromSurface:true,clip});
      return {...size,width,limit:height,src:'data:image/webp;base64,'+bytes};
    }
    const wide=await view(1440,900);
    const phone=await view(390,844);
    await tab.evaluate(()=>{globalThis.proof.frame.remove();delete globalThis.proof});
    rows.push({wide,phone});
  }
  async function save(tab,picks) {
    for(const [i,p]of picks.entries()){
      const match=/^\.taste-skill\/start\/([a-z0-9-]+)$/.exec(p.start.folder);
      if(!match)throw Error('Check the opening folder.');
      const label=[p.id,p.position].filter(Boolean).join(' ').replaceAll('-',' ');
      const face=p.type?.display||p.type;
      Object.assign(rows[i],{
        letter:'ABCDEFGH'[i],label:label[0].toUpperCase()+label.slice(1),
        family:face?.family||'System',href:'../'+match[1]+'/proof.html'
      });
    }
    const jpeg=await tab.evaluate(contact,rows);
    if(!jpeg.startsWith('data:image/jpeg;base64,'))throw Error('Could not render the comparison.');
    const html=board(rows);
    const path=reserve(join('.taste-skill','start','sheet'));
    writeNew(join(path,'index.html'),html);
    writeNew(join(path,'sheet.jpg'),Buffer.from(jpeg.slice(jpeg.indexOf(',')+1),'base64'));
    const folder=path.replaceAll('\\','/');
    picks[0].start.cue+=' Compare '+folder+'/index.html or sheet.jpg. Keep private.';
    return {folder};
  }
  return {take,save};
}

async function contact(rows) {
  const pad=26, gap=10, columns=rows.length<=3?1:2;
  const w=columns===1?1168:836, scale=(w-gap)/(1440+390);
  const height=Math.ceil(900*scale), line=height+72;
  const canvas=document.createElement('canvas');
  canvas.width=(w+pad)*columns+pad;
  canvas.height=line*Math.ceil(rows.length/columns)+18;
  const ctx=canvas.getContext('2d',{alpha:false});
  ctx.fillStyle='#e7e9ed';
  ctx.fillRect(0,0,canvas.width,canvas.height);
  ctx.imageSmoothingQuality='high';
  for(const [i,r]of rows.entries()){
    const x=(i%columns)*(w+pad)+pad, y=Math.floor(i/columns)*line;
    ctx.fillStyle='#1c2533';
    ctx.font='660 23px system-ui';
    ctx.fillText(r.letter+'   '+r.label,x,y+40,w*.53);
    ctx.textAlign='right';
    ctx.font='500 19px system-ui';
    ctx.fillStyle='#354154';
    ctx.fillText(r.family+'   '+r.wide.size+' / '+r.phone.size+' px',x+w,y+39,w*.45);
    ctx.textAlign='left';
    let left=x;
    for(const view of [r.wide,r.phone]){
      const img=new Image();
      img.src=view.src;
      await img.decode();
      const width=Math.round(view.width*scale);
      ctx.drawImage(img,left,y+56,width,Math.round(view.height*scale));
      left+=gap+width;
    }
  }
  return canvas.toDataURL('image/jpeg',.94);
}
