#!/usr/bin/env node
/*
  Open an inline photo.
    node <skill>/scripts/peek.mjs hinge.jpg "brass hinge" "Hinge on the open case" --focus 64,28
  Trusted local photo, public link text, then alt text for the full view.
  --focus X,Y in percent. --close "Schließen" localizes Close. --json for paths.
  Put peek.html in text, outside controls. Copy peek.webp beside the page.
  Link peek.css and defer peek.js once. Without JS the link opens the photo.
*/
import './lib/help.mjs';
import { parseArgs } from 'node:util';
import { join } from 'node:path';
import { picture, pictureLab } from './lib/style-picture.mjs';
import { reserve } from './lib/style-folders.mjs';
import { writeNew } from './lib/files.mjs';

function enlarge(){
  if(!window.HTMLDialogElement?.prototype.showModal)return;
  for(const a of document.querySelectorAll('a.ts-peek')){
    const crop=a.firstElementChild,photo=crop?.firstElementChild;
    if(!photo)continue;
    a.setAttribute('aria-haspopup','dialog');
    a.addEventListener('click',e=>{
      if(e.defaultPrevented||e.button||e.altKey||e.shiftKey||e.ctrlKey||e.metaKey||!photo.naturalWidth)return;
      e.preventDefault();
      const dialog=document.createElement('dialog'),exit=document.createElement('button');
      dialog.className='ts-photo';
      dialog.setAttribute('aria-label',a.textContent);
      exit.setAttribute('aria-label',a.dataset.close);
      exit.textContent='×';
      const box=crop.getBoundingClientRect(),small=photo.getBoundingClientRect();
      document.body.append(dialog);
      dialog.append(exit);
      dialog.showModal();
      // Reuse the decoded pixels. The empty inline box keeps its original size.
      dialog.append(photo);
      photo.alt=a.dataset.alt;
      const full=photo.getBoundingClientRect();
      const [x,y]=a.dataset.point.split(',').map(p=>p/100);
      const z=Math.max(small.width/full.width,small.height/full.height);
      const l=small.left+(small.width-z*full.width)*x,t=small.top+(small.height-z*full.height)*y;
      const trim=[box.top-t,z*full.width+l-box.right,z*full.height+t-box.bottom,box.left-l]
        .map(n=>Math.max(0,n/z)+'px').join(' ');
      const frames=[{
        transform:'translate('+(l-full.left)+'px,'+(t-full.top)+'px) scale('+z+')',
        clipPath:'inset('+trim+' round '+parseFloat(getComputedStyle(crop).borderRadius)/z+'px)'
      },{transform:'none',clipPath:'inset(0 round 0px)'}];
      const motion=matchMedia('(prefers-reduced-motion: reduce)');
      let moving,shade,closing;
      if(photo.animate&&z&&!motion.matches){
        const timing={duration:475,easing:'cubic-bezier(.27,.06,.24,1)',fill:'both'};
        moving=photo.animate(frames,timing);
        shade=dialog.animate([{backgroundColor:'transparent'},{backgroundColor:'#101010f2'}],timing);
      }
      const stop=()=>{
        moving?.cancel();shade?.cancel();
        moving=null;
        if(closing)dialog.close();
      };
      dialog.onclick=dialog.oncancel=ev=>{
        ev.preventDefault();
        if(closing)return;
        closing=true;
        if(!moving||!moving.currentTime)return dialog.close();
        moving.onfinish=()=>dialog.close();
        moving.reverse();shade.reverse();
      };
      dialog.onclose=()=>{
        stop();removeEventListener('resize',stop);removeEventListener('scroll',stop);
        motion.removeEventListener('change',stop);
        photo.alt='';crop.append(photo);dialog.remove();
        if(a.isConnected)a.focus({preventScroll:true});
      };
      addEventListener('resize',stop);addEventListener('scroll',stop);
      motion.addEventListener('change',stop);
    });
  }
}

const css=`.ts-peek {
  color: inherit;
  text-decoration: underline .055em;
  text-underline-offset: .1em;
  overflow-wrap: anywhere;
  cursor: zoom-in;
}
.ts-peek > span {
  display: inline-block;
  vertical-align: -.13em;
  width: 1.65em;
  height: 1em;
  border-radius: .2em;
  overflow: hidden;
}
.ts-peek img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: var(--spot);
  transform-origin: var(--spot);
  transform: scale(1.8);
}
.ts-peek:focus-visible { outline: .06em solid; outline-offset: .12em; }
.ts-photo[open] {
  position: fixed;
  inset: 0;
  display: grid;
  grid-template: 100% / 100%;
  box-sizing: border-box;
  width: 100%;
  height: 100%;
  max-width: none;
  max-height: none;
  place-items: center;
  overflow: hidden;
  overscroll-behavior: contain;
  touch-action: pinch-zoom;
  padding: min(4rem, 18vh) 4%;
  border: none;
  margin: 0;
  background: #101010f2;
  cursor: zoom-out;
}
.ts-photo::backdrop { background: transparent; }
.ts-photo img {
  width: auto;
  height: auto;
  max-width: 100%;
  max-height: 100%;
  transform-origin: 0 0;
}
.ts-photo button {
  position: absolute;
  top: .5rem;
  right: .5rem;
  width: 48px;
  height: 48px;
  z-index: 1;
  background: #fff;
  color: #141414;
  padding: 0;
  border: none;
  font: 28px/1 system-ui;
  border-radius: 50%;
  cursor: pointer;
}
`;

async function start(){
  const {values:v,positionals:p}=parseArgs({allowPositionals:true,options:{
    json:{type:'boolean'},focus:{type:'string',default:'50,50'},close:{type:'string',default:'Close'}
  }});
  const [file,name,alt]=p;
  const point=v.focus.split(',');
  if(p.length!==3||[name,alt,v.close].some(s=>!s.trim()||s.length>380||/[\x00-\x1f]/.test(s))||
    point.length!==2||point.some(k=>!/^\d{1,3}$/.test(k)||+k>100))throw Error('Check labels and focus. See --help.');
  picture(file);
  const {src}=await pictureLab((_,read)=>read(file));
  if(!src.startsWith('data:image/webp;base64,'))throw Error('Need WebP.');
  const escape=s=>s.replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
  const html='<a class="ts-peek" href="peek.webp" data-close="'+escape(v.close)+'" data-alt="'+escape(alt)+
    '" data-point="'+point+'" style="--spot:'+point.join('% ')+'%"><span><img src="peek.webp" alt=""></span>&#8239;'+escape(name)+'</a>';
  const demo='<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">'+
    '<title>'+escape(name)+'</title><link rel="stylesheet" href="peek.css"><script defer src="peek.js"></script>'+
    '<body style="margin:15% 7%;font:clamp(2rem,7vw,6rem)/1.2 system-ui">'+html;
  const folder=reserve(join('.taste-skill','peek')).replaceAll('\\','/');
  for(const [key,value]of Object.entries({'peek.webp':Buffer.from(src.split(',')[1],'base64'),'peek.html':html,
    'peek.css':css,'peek.js':'('+enlarge+')();','index.html':demo}))writeNew(join(folder,key),value);
  console.log(v.json?JSON.stringify({folder}):folder+'/index.html');
}
start().catch(e=>{console.error('peek: '+(e.code?'Check inputs and destination.':e.message));process.exitCode=2});
