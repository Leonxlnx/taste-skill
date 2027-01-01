#!/usr/bin/env node
/*
  node material.mjs                         list names and IDs offline
  node material.mjs shoot                   suggest a subject offline
  node material.mjs set coffee
  node material.mjs marks python codex claudecode
  node material.mjs search "railway station hall" --page 2
  node material.mjs series "March railway station"
  node material.mjs photo 112621066 112628875
  node material.mjs check index.html [--place "Oakland"]

  Check works offline on local image references and nearby credits.json
  files. Use a rendered snapshot for JS sites. The order follows each img,
  then its srcset and picture variants. No visual or authorship verification.

  Search, series and marks go online. Set and photo use local files when
  available for every ID or fall back to Commons. Send only public terms,
  a category name or up to eight IDs. Never paste a client brief.
  Inspect sheet.jpg (Chrome or Edge), then use photo for full size.
  Check sources, people, artwork and rights. Credit authors. Label proposals.
  Marks are for real choices. Keep proportions, credits and notices, follow
  brand guidance and never imply endorsement. Mask dark icons on dark pages.
  Find each result under .taste-skill/material with credits.json.
*/
import './lib/help.mjs';
import { existsSync, readFileSync, realpathSync, statSync } from 'node:fs';
import {dirname} from 'node:path';
import { createHash, randomInt } from 'node:crypto';
import { pathToFileURL } from 'node:url';
import { setTimeout as wait } from 'node:timers/promises';
import { request } from './lib/net.mjs';
import { writeNew } from './lib/files.mjs';
import { reserve } from './lib/style-folders.mjs';
import { pictureLab } from './lib/style-picture.mjs';

const glyph=file=>readFileSync(new URL('../assets/glyphs/'+file,import.meta.url));
const brands=JSON.parse(glyph('brands.json'));
const providers=JSON.parse(glyph('providers.json'));
const notice='LobeHub-MIT.txt';
const photos=new URL('../assets/photos/',import.meta.url);
const sets=JSON.parse(readFileSync(new URL('sets.json',photos)));
const pin='d6960edc1b7309d392c76e40d3a320df7f9ff85c';
const commons='https://commons.wikimedia.org';
const upload='https://upload.wikimedia.org/wikipedia/commons/';
const validId=s=>/^[1-9]\d{0,11}$/.test(s);
const selected=(ids,valid)=>ids.length>0&&ids.length<=8&&ids.every(valid);
const fail=msg=>{throw Error(msg)};

async function receive(url,limit,type){
  const res=await request(url,{timeoutMs:15000,maxBytes:limit});
  if(!res.ok||res.headers.get('content-type')?.split(';')[0]!==type){
    await res.body?.cancel();
    const error=Error('Unexpected response ('+res.status+').');
    error.status=res.status;
    throw error;
  }
  return Buffer.from(await res.arrayBuffer());
}

function folder(items){
  const out=reserve('.taste-skill/material');
  writeNew(out+'/credits.json',JSON.stringify(items.map(i=>i.credit),null,2)+'\n');
  for(const {credit,bytes} of items)writeNew(out+'/'+credit.file,bytes);
  return out;
}

async function marks(ids){
  if(!selected(ids,id=>Object.hasOwn(brands,id)||Object.hasOwn(providers,id)))fail('Choose one to eight listed marks. Run material.mjs to list IDs.');
  const result=[];
  for(const id of new Set(ids)){
    const provider=Object.hasOwn(providers,id);
    const [alias,hash]=provider?['',providers[id]]:brands[id];
    const url=provider
      ?'https://cdn.jsdelivr.net/npm/@lobehub/icons-static-svg@1.102.0/icons/'+id+'.svg'
      :'https://cdn.jsdelivr.net/gh/gilbarbara/logos@'+pin+'/logos/'+(alias||id)+'.svg';
    const bytes=await receive(url,96*1024,'image/svg+xml');
    if(createHash('sha256').update(bytes).digest('base64url')!==hash)fail('Unexpected bytes for '+id+'.');
    const rights=provider?{author:'LobeHub',licence:'MIT',notice,monochrome:true}
      :{author:'Gil Barbara, SVG Logos',licence:'CC0-1.0'};
    result.push({bytes,credit:{file:id+'.svg',url,...rights,trademark:true}});
  }
  const copy=result.some(r=>r.credit.notice)&&glyph(notice);
  const out=folder(result);
  if(copy)writeNew(out+'/'+notice,copy);
  console.log(out+'  '+result.map(r=>r.credit.file).join(' ')+'\nKeep credits and notices. No implied endorsement.');
  return out;
}

const plain=s=>String(s??'').replace(/<[^>]*>/g,' ').replace(/[\p{C}<>]/gu,' ').replace(/\s+/g,' ').trim().slice(0,160);
export function candidate(page,width){
  const id=String(page?.pageid),f=page?.imageinfo?.[0];
  if(!Number.isSafeInteger(page?.pageid)||!validId(id)||page.ns!==6||f?.mime!=='image/jpeg'||!Number.isInteger(f.width)||!Number.isInteger(f.height)||
     f.width<1200||f.height<600||Math.max(f.width,f.height)>50000||f.height>f.width*3||f.width>f.height*5)return;
  const meta=k=>f.extmetadata?.[k]?.value;
  const licence=meta('LicenseShortName');
  if(!['CC0','Public domain'].includes(licence)||/^true$/i.test(meta('AttributionRequired'))||
      plain(meta('Restrictions'))||!plain(meta('Artist')))return;
  // Derive only Commons JPEG paths from validated metadata. Never follow
  // a URL embedded in a description, creator field or saved search.
  const path=String(f.url).split('?')[0];
  if(!path.startsWith(upload))return;
  const relative=path.slice(upload.length);
  if(!/^[a-f0-9]\/[a-f0-9]{2}\/[\w!$&'()+,;=@.~%-]+\.jpe?g$/i.test(relative))return;
  const file=relative.slice(5);
  let title;
  try{title=decodeURIComponent(file).replaceAll('_',' ')}catch{return}
  if(/[/\\<>\p{C}]/u.test(title)||'File:'+title!==page.title||/\b(?:diagram|map|floor plan|illustration|drawing|logo|rendering|screenshot)\b/i.test(title))return;
  const url=f.width<=width?path:upload+'thumb/'+relative+'/'+width+'px-'+file;
  const credit={file:id+'.jpg',id,title,by:plain(meta('Artist')),licence,page:commons+'/wiki/Special:Redirect/page/'+id,url};
  return {credit,w:f.width,h:f.height,order:page.index||0};
}

function local(ids){
  const index=new URL('photos.json',photos);
  if(!existsSync(index))return;
  const library=JSON.parse(readFileSync(index)).photos;
  const picks=ids.map(id=>library.find(p=>p.source==='commons'&&p.id==='m'+id&&p.files?.length));
  if(picks.some(p=>!p))return;
  return picks.map((p,i)=>{
    const id=ids[i],size=Math.max(...p.files.map(f=>f.w));
    if(!Number.isInteger(size))fail('Check the local library.');
    const bytes=readFileSync(new URL('img/m'+id+'-'+size+'.webp',photos));
    const credit={id,file:id+'.webp',title:p.alt,page:p.page,by:p.by,licence:p.licence,...(p.where?{where:p.where.join(', ')}:{})};
    return {credit,bytes,w:p.width,h:p.height};
  });
}

async function candidates(mode,args){
  const preview=mode!=='photo',picks=mode==='photo'||mode==='set';
  let choice;
  if(!picks){
    const [phrase,flag,n]=args;
    if(!/^[\p{L}\d][\p{L}\p{M}\d ,'.()&-]{1,89}$/u.test(phrase??'')||
       args.length!==1&&!(mode==='search'&&args.length===3&&flag==='--page'&&/^[1-5]$/.test(n)))
      fail('Use a short public subject or category. See --help.');
    choice=mode==='series'?{generator:'categorymembers',gcmtitle:'Category:'+phrase,gcmtype:'file',gcmlimit:50}:
      {generator:'search',gsrnamespace:6,gsrlimit:50,gsroffset:(Number(n||1)-1)*50,
       gsrsearch:phrase+' filetype:bitmap incategory:CC-Zero'};
  }else{
    if(!selected(args,validId))fail('Use one to eight numeric Commons page IDs.');
    const bundled=local(args);
    if(bundled)return bundled;
    choice={pageids:args.join('|')};
  }
  const params=new URLSearchParams({action:'query',format:'json',formatversion:2,...choice,prop:'imageinfo',
    iiprop:'url|size|mime|extmetadata',iiextmetadatafilter:'Artist|LicenseShortName|Restrictions|AttributionRequired'});
  for(let i=0;i<2;i++){
    const data=JSON.parse(await receive(commons+'/w/api.php?'+params,2**21,'application/json'));
    if(data.error&&data.error.code!=='cirrussearch-too-busy-error')fail('Check the Commons query.');
    const rows=(data.query?.pages??[]).map(p=>candidate(p,preview?330:1920)).filter(Boolean);
    if(!i&&mode==='search'&&!rows.length){
      await wait(1800);
      params.set('gsrsearch',args[0]+' filetype:bitmap haswbstatement:P275=Q6938433|P6216=Q19652');
      continue;
    }
    if(data.error)fail('Commons search unavailable. Try series with a public category.');
    if(picks){
      const list=args.map(id=>rows.find(r=>r.credit.id===id));
      if(!preview&&list.some(r=>!r))fail('Missing or ineligible photo. Check the source and licence.');
      return list.filter(Boolean);
    }
    return rows.sort((a,b)=>a.order-b.order).slice(0,12);
  }
}

// Check the frame before decoding a preview or handing off a JPEG.
function jpeg(b,max){
  if(b.length<12||b.readUInt16BE()!==0xffd8||b.readUInt16BE(b.length-2)!==0xffd9)return false;
  for(let i=2;i+10<b.length&&b[i]===255;){
    if(b[i+1]===255){i++;continue}
    const n=b.readUInt16BE(i+2);
    if(n<2||i+2+n>b.length||b[i+1]===218)break;
    if([192,193,194].includes(b[i+1])){
      const w=b.readUInt16BE(i+7),h=b.readUInt16BE(i+5);
      return n>=8&&w&&h&&w<=max&&h<=max*3;
    }
    i+=n+2;
  }
  return false;
}

// Draw pixels and numeric IDs only in a blank offline browser.
async function contact(items){
  const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
  canvas.width=1008;canvas.height=240*Math.ceil(items.length/3);
  ctx.fillStyle='#181818';ctx.fillRect(0,0,canvas.width,canvas.height);
  ctx.font='600 17px sans-serif';ctx.fillStyle='#fafafa';
  for(const [i,[id,src]] of items.entries()){
    const img=new Image();
    img.src=src;
    await img.decode();
    const scale=Math.min(328/img.width,204/img.height),x=i%3*336,y=Math.floor(i/3)*240;
    const w=img.width*scale,h=img.height*scale;
    ctx.drawImage(img,x+(336-w)/2,y+(208-h)/2,w,h);
    ctx.fillText(id,x+7,y+229);
  }
  return canvas.toDataURL('image/jpeg',.91).split(',')[1];
}

// A search lead only when the brief leaves the demo subject open.
export const shoots='dance rehearsal|surf contest|tailor fitting|ceramic studio|wedding portraits|running campaign|chef at work|concert soundcheck|museum interior|type foundry|climbing session|sneaker campaign|floral still life|jazz concert|bicycle race|furniture showroom'.split('|');

export async function material([mode,...args]){
  if(!mode||mode==='--list'&&!args.length){
    console.log('Photo sets\n'+Object.keys(sets).sort().join(' ')+'\nMarks available online\n'+Object.keys({...brands,...providers}).sort().join(' ')+'\nSee --help for photos and terms.');
    return;
  }
  if(mode==='shoot'&&!args.length)return console.log(shoots[randomInt(shoots.length)]);
  if(mode==='marks')return marks(args);
  if(mode==='check'){
    const [page,flag,place]=args;
    if(!/\.html?$/i.test(page||'')||args.length!==1&&!(args.length===3&&flag==='--place'&&place.trim()&&place.length<=200))
      fail('Use check index.html with an optional --place "Location".');
    const info=statSync(page);
    if(!info.isFile()||info.size>8*2**20)fail('Choose a local HTML file up to 8 MiB.');
    const {checkPictures}=await import('./lib/photo-credits.mjs');
    const report=checkPictures(readFileSync(page,'utf8'),dirname(realpathSync(page)),place);
    console.log(JSON.stringify(report));
    if(!report.candidates)console.warn('No local picture references found. Check a rendered copy or inspect the images directly.');
    return report;
  }
  if(!['search','series','photo','set'].includes(mode))fail('Use set, search, series, photo, marks, check or shoot. See --help.');
  if(mode==='set'){
    if(args.length!==1||!Object.hasOwn(sets,args[0]))fail('Choose one listed set.');
    args=sets[args[0]].map(String);
  }
  if(mode==='photo'&&args.length<=8)args=[...new Set(args)];
  const preview=mode!=='photo',rows=await candidates(mode,args),items=[];
  if(!rows.length)fail('No matching CC0 or public domain JPEG. Try a place or a broader subject.');
  for(const [index,{credit,w,h}] of rows.entries()){
    if(rows[index].bytes){items.push(rows[index]);continue}
    if(index)await wait(500);
    try{
      const bytes=await receive(credit.url,preview?512*1024:12*2**20,'image/jpeg');
      if(!jpeg(bytes,preview?330:1920))fail('Unexpected JPEG frame.');
      items.push({credit,bytes,w,h});
    }catch(error){
      if(!preview||!items.length&&index>=2)throw error;
      console.warn('Skipped preview '+credit.id+' ('+(error.status||'unavailable')+').');
      if(error.status===429)break;
    }
  }
  if(!items.length)fail('No previews available.');
  const out=folder(items);
  if(preview){
    try{
      const sheet=await pictureLab(tab=>tab.evaluate(contact,items.map(({credit,bytes})=>[
        credit.id,'data:image/'+(credit.file.endsWith('.webp')?'webp':'jpeg')+';base64,'+bytes.toString('base64')])));
      writeNew(out+'/sheet.jpg',Buffer.from(sheet,'base64'));
      console.log('Inspect '+out+'/sheet.jpg. Use photo with selected IDs.');
    }catch{console.log('Inspect the individual previews in '+out+'. Use photo with selected IDs.')}
  }else console.log('Photos in '+out+'. Check rights and credit the people in credits.json.');
  for(const {credit,w,h} of items)console.log(credit.id+'  '+w+'×'+h+' source  '+credit.licence+'  '+plain(credit.title));
  return out;
}

if(import.meta.main??(process.argv[1]&&existsSync(process.argv[1])&&pathToFileURL(realpathSync(process.argv[1])).href===import.meta.url))
  material(process.argv.slice(2)).catch(e=>{console.error('material: '+e.message);process.exitCode=1});
