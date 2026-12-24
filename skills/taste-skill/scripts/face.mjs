#!/usr/bin/env node
/*
  node face.mjs                 list variable Latin families offline
  node face.mjs archivo         get one type specimen online

  Only an exact ID fetches the WOFF2 and licence from Fontsource on
  jsDelivr. Check proof.html with real words. Keep the name and OFL.txt.
  Respect an existing identity. Never pass a client brief or private text.
*/
import './lib/help.mjs';
import { createHash } from 'node:crypto';
import { pathToFileURL } from 'node:url';
import { existsSync, realpathSync } from 'node:fs';
import { writeNew } from './lib/files.mjs';
import { request } from './lib/net.mjs';
import { reserve } from './lib/style-folders.mjs';

// Fontsource normal Latin, exact font length, SHA-256 of font + LICENSE,
// then the independent fvar ranges [minimum, default, maximum].
export const faces=[
  ['archivo','Archivo','5.3.1','wdth',90104,'u58Nt7eEWxTP2au0FzHKcq8AzySGSTsnQ5Wx/gCStMo=',{wght:[100,600,900],wdth:[62,100,125]}],
  ['recursive','Recursive','5.3.1','full',304988,'2o9xP7A+hYj4fe+iESFv/Tddcnvnk/VVzVH3iguOuLs=',{MONO:[0,0,1],CASL:[0,0,1],wght:[300,300,1000],slnt:[-15,0,0],CRSV:[0,0.5,1]}],
  ['geologica','Geologica','5.3.1','full',48536,'yBqBneUaZJDREBfUnqlIeoqDsKkzYEXjXKOAFUu0L9Y=',{wght:[100,100,900],CRSV:[0,0,1],SHRP:[0,0,100],slnt:[-12,0,0]}],
  ['encode-sans','Encode Sans','5.3.1','wdth',44612,'6kyJcbE/JFdU0vUOAgPPn3G0XtBw4a2YqzyN9Zhk+DU=',{wght:[100,100,900],wdth:[75,75,125]}],
  ['anybody','Anybody','5.3.1','wdth',56888,'FfSmLz9WPnzZjSFAAh2jwNhLXjP+QIaq1Fkj9HY0L38=',{wdth:[50,100,150],wght:[100,100,900]}],
  ['noto-serif-display','Noto Serif Display','5.3.1','wdth',76372,'7H/JbBSu33CFt492td0BmkqJQNrbyqaqiyoRlUZMZlo=',{wght:[100,400,900],wdth:[62.5,100,100]}],
  ['roboto-serif','Roboto Serif','5.3.2','full',573816,'AVL/qLltKKBOiPj5PRV8YrAwCQ9p3ymLqYLoUCNhzWU=',{wdth:[50,100,150],opsz:[8,20,144],wght:[100,400,900],GRAD:[-50,0,100]}],
  ['bodoni-moda','Bodoni Moda','5.3.1','opsz',46260,'LT8KoGBBaDT79mpFwDFZgZ4PfukRc88EiDUy9yPWgPg=',{wght:[400,400,900],opsz:[6,11,96]}],
  ['playfair','Playfair','5.3.1','opsz',109596,'EHVN9jy3hI45UF8z80WFg2vEeb8zOu6a+p3GqHGll/0=',{opsz:[5,5,1200],wght:[300,300,900]}],
  ['shantell-sans','Shantell Sans','5.3.1','full',174456,'Mn8TRzsGZ4JgkNMPofZpH+2hFo5ADuPegXOgZoKaOIw=',{wght:[300,300,800],INFM:[0,0,100],BNCE:[-100,0,100],SPAC:[0,0,100]}],
  ['nabla','Nabla','5.3.1','full',147308,'Lz2UrUfblRz9Xg3iYVv1Gc0Znh3inaTlhL9b3mshA2A=',{EDPT:[0,100,200],EHLT:[0,12,24]}],
  ['honk','Honk','5.3.1','full',305104,'fqa5yhP/1uLbgOjTfx+qrtTdmhU2muIh7Kbu3ZXj5iw=',{MORF:[0,15,45],SHLN:[0,0,100]}]
];

export function proof([,name,,,,,axes],file) {
  const {wght,wdth}=axes;
  const css='@font-face{font-family:"'+name+'";src:url("'+file+'") format("woff2");font-display:swap;'+
    (wght?'font-weight:'+wght[0]+' '+wght[2]+';':'')+
    (wdth?'font-stretch:'+wdth[0]+'% '+wdth[2]+'%;':'')+'}\n';
  const ranges=Object.entries(axes).map(([key,[lo,v,hi]])=>
    '<label>'+key+' <input name="'+key+'" type="range" min="'+lo+'" max="'+hi+'" value="'+v+'" step="'+(hi-lo<3 ? .01 : hi-lo<=25||lo%1 ? .1 : 1)+'"><output>'+v+'</output></label>').join('\n');
  const html=`<!doctype html><html lang="en"><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; font-src data:; style-src 'unsafe-inline'; form-action 'none'; base-uri 'none'">
<title>${name} · Latin</title>
<style>
${css}
body{max-width:76rem;color:#211F1A;background:#f6f5f2;margin:auto;padding:5vw;font:1rem/1.5 system-ui}
strong{font-size:1.35rem}
section{margin:5vw 0;font:clamp(3rem,11vw,10rem)/1.15 "${name}",sans-serif;overflow-wrap:anywhere;white-space:pre-wrap}
label{display:grid;grid-template-columns:4em minmax(0,20rem) 4em;align-items:center;min-height:44px;gap:1em;font-variant-numeric:tabular-nums}
input{width:100%;margin:0;accent-color:currentColor}pre{white-space:pre-wrap;padding:1em 0}button{background:#211F1A;color:white;font:inherit;border:none;padding:.6em 1em;cursor:pointer}
</style>
<strong>${name}</strong> · Edit the text to try another line.
<section aria-label="Sample" aria-multiline="true" role="textbox" contenteditable="plaintext-only" spellcheck="false">${name}</section>
<form>${ranges}
<pre></pre><button type="reset">Reset axes</button></form>
<script>
const form=document.querySelector('form');
function update(){
  const rules=Array.from(form.querySelectorAll('input'),input=>{
    input.nextElementSibling.value=input.value;
    return '"'+input.name+'" '+input.value;
  }).join(', ');
  document.querySelector('section').style.fontVariationSettings=rules;
  form.querySelector('pre').textContent='font-variation-settings: '+rules+';';
}
form.oninput=update;
form.onreset=()=>setTimeout(update);
update();
</script></html>`;
  return {css,html};
}

export async function face(args){
  if(!args.length)return faces.map(([id,name,,,,,axes])=>id+' · '+name+' · '+Object.keys(axes).join(' ')).join('\n');
  const row=faces.find(([key])=>key===args[0]);
  if(!row||args.length!==1)throw Error('Use one ID from node face.mjs.');
  const [id,name,version,file,size,pin]=row;
  const base='https://cdn.jsdelivr.net/npm/@fontsource-variable/'+id+'@'+version+'/';
  const src=base+'files/'+id+'-latin-'+file+'-normal.woff2';
  async function get(url,maxBytes){
    const res=await request(url,{maxBytes,timeoutMs:25000});
    if(!res.ok)throw Error('Fontsource returned '+res.status+'.');
    return Buffer.from(await res.arrayBuffer());
  }
  const bytes=await get(src,size);
  if(bytes.length!==size||bytes.toString('ascii',0,4)!=='wOF2')throw Error('Unexpected font file.');
  const license=await get(base+'LICENSE',32768);
  if(createHash('sha256').update(bytes).update(license).digest('base64')!==pin)
    throw Error('The type or licence changed. Nothing saved.');
  const {css,html}=proof(row,id+'.woff2');
  const out=reserve('.taste-skill/face-'+id);
  writeNew(out+'/OFL.txt',license);
  writeNew(out+'/'+id+'.woff2',bytes);
  writeNew(out+'/face.css',css);
  writeNew(out+'/proof.html',html.replace(id+'.woff2','data:font/woff2;base64,'+bytes.toString('base64')));
  writeNew(out+'/source.txt',name+'\n'+src+'\n'+base+'LICENSE\n');
  return out+'/proof.html · Use face.css, '+id+'.woff2 and OFL.txt together.';
}

if(import.meta.main??(process.argv[1]&&existsSync(process.argv[1])&&pathToFileURL(realpathSync(process.argv[1])).href===import.meta.url))
  face(process.argv.slice(2)).then(console.log,e=>{console.error('face: '+e.message);process.exitCode=1});
