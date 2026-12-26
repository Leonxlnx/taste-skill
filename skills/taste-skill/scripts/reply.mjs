#!/usr/bin/env node
/*
  Fit a control or value to its real states. Public labels, in order.
    node <skill>/scripts/reply.mjs "Play" "Pause" "Resume" "Replay"
    node <skill>/scripts/reply.mjs "1 Bild" "12 Bilder" "100 Bilder" --align end
  Supply 2 to 8 labels. --align start, center (default) or end. --json for paths.
  See index.html. Put reply.html inside your button, link or output, keeping one
  native control. Include reply.css. In a module import { tasteReply } from
  './reply.mjs' and call tasteReply(slot, text) on the .ts-reply element when
  state changes. Supply the widest real values. Use plain text at high update
  rates. Handle the action, status, focus and pressed state in your product.
*/
import './lib/help.mjs';
import { parseArgs } from 'node:util';
import { join } from 'node:path';
import { reserve } from './lib/style-folders.mjs';
import { writeNew } from './lib/files.mjs';

// The visible label is the only text node. CSS fits the other states.
// Keep all measurements local to it and animate only decorative copies.
function changes(){
  const active=new WeakMap();
  return function tasteReply(box,next){
    const live=box?.firstElementChild;
    if(!live||!box.classList.contains('ts-reply')||!live.hasAttribute('data-now')||typeof next!=='string'||!next.trim())return;
    const before=live.textContent;
    if(before===next)return;
    const pending=active.get(box);
    pending?.();
    const doc=box.ownerDocument,win=doc.defaultView;
    const simple=s=>s.length<=96&&/^[\p{Script=Latin}\p{N}\p{P}\p{Sc}\p{Zs}+%−]+$/u.test(s);
    if(pending||!win||doc.hidden||!box.isConnected||!live.animate||!simple(before)||!simple(next)||
       doc.fonts?.status==='loading'||!win.CSS?.supports('clip-path:inset(5px)')||
       win.matchMedia('(prefers-reduced-motion:reduce),(forced-colors:active)').matches){
      live.textContent=next;
      return;
    }
    const style=win.getComputedStyle(box);
    if(style.direction!=='ltr'||style.writingMode!=='horizontal-tb'||style.position!=='relative'||
       style.textTransform!=='none'||!box.offsetWidth){
      live.textContent=next;
      return;
    }
    // Move the entire amount. Briefly dropping one digit changes its meaning.
    const words=s=>s.match(/\p{L}+|\p{N}+(?:[.,:\u202f\u00a0]\p{N}+)*|./gu);
    const a=words(before),b=words(next);
    let prefix=0,suffix=0;
    while(a.length&&b.length&&a[0]===b[0]){
      prefix+=a.shift().length;
      b.shift();
    }
    while(a.length&&b.length&&a.at(-1)===b.at(-1)){
      suffix+=a.pop().length;
      b.pop();
    }
    const snapshot=text=>{
      if(live.childNodes.length!==1||live.firstChild.nodeType!==3)return;
      const range=doc.createRange(),anchor=box.getBoundingClientRect();
      range.selectNodeContents(live);
      const lines=[...range.getClientRects()].filter(r=>r.width);
      const r=live.getBoundingClientRect();
      if(lines.length!==1||r.width<=0||Math.abs(box.offsetWidth-anchor.width)>1||
         Math.abs(box.offsetHeight-anchor.height)>1||r.width+1<lines[0].width)return;
      const edge=i=>{
        if(!i)return 0;
        if(i===text.length)return r.width;
        range.setEnd(live.firstChild,i);
        return range.getBoundingClientRect().right-r.left;
      };
      return {text,w:r.width,x:r.left-anchor.left,y:r.top-anchor.top,
        l:edge(prefix),r:edge(text.length-suffix),anchor};
    };
    const from=snapshot(before);
    live.textContent=next;
    const to=from&&snapshot(next);
    if(!to||['width','height','left','top'].some(k=>Math.abs(from.anchor[k]-to.anchor[k])>1))return;

    const frames=[],effects=[];
    const curve='cubic-bezier(.22,.75,.22,1)';
    const digits=/\p{N}/u.test(before.slice(prefix,before.length-suffix)+next.slice(prefix,next.length-suffix));
    const sign=digits&&before.localeCompare(next,undefined,{numeric:true})>0?-1:1;
    const shrink=to.r-to.l<from.r-from.l;
    const duration=232;
    const clear=()=>{
      if(active.get(box)!==clear)return;
      active.delete(box);
      for(const effect of effects)effect.cancel();
      for(const item of frames)item.remove();
    };
    active.set(box,clear);
    function play(node,frames,options){
      const effect=node.animate(frames,options);
      effects.push(effect);
      return effect;
    }
    // Clip the whole shaped line so kerning and tabular digits survive.
    function draw(view,l,r,dx,part){
      if(r<=l)return;
      const layer=doc.createElement('i');
      layer.inert=true;
      layer.setAttribute('aria-hidden','true');
      layer.dataset.part=view.text;
      const side=x=>x<=0?'-.08em':x+'px';
      const crop=(t,b)=>'inset('+t+' '+side(view.w-r)+' '+b+' '+side(l)+')';
      const inset=crop('-.12em','-.12em');
      Object.assign(layer.style,{left:view.x+'px',top:view.y+'px',clipPath:inset});
      box.append(layer);
      frames.push(layer);
      if(!part){
        // Make room for a wider word first. Close the gap after a long one leaves.
        if(dx)play(layer,[{transform:'translateX('+dx+'px)'},{transform:'none'}],
          {duration:shrink?166:144,delay:shrink?66:0,easing:'cubic-bezier(.17,.85,.2,1)',fill:'both'});
        return;
      }
      const enter=part===1;
      if(!digits&&!prefix&&!suffix){
        // A completely different action must still have a readable label.
        if(enter)play(layer,[{transform:'translateY(.16em)'},{transform:'none'}],{duration,easing:curve});
        else layer.remove();
        return;
      }
      const down=part*sign>0;
      // The departing and incoming number share a moving edge.
      const origin={transform:'translateY(0)',clipPath:inset,opacity:1};
      const off={
        transform:'translateY('+(down?100:-100)+'%)',
        clipPath:down?crop('0','100%'):crop('100%','0'),opacity:.6
      };
      play(layer,enter?[off,origin]:[origin,off],
        {duration:digits?166:144,delay:shrink?0:60,easing:curve,fill:'both'});
    }
    try{
      draw(to,0,to.l,from.x-to.x,0);
      draw(to,to.r,to.w,from.x+from.r-to.x-to.r,0);
      draw(from,from.l,from.r,0,-1);
      draw(to,to.l,to.r,0,1);
      const clock=play(live,[{opacity:0},{opacity:0}],{duration});
      clock.finished.then(clear,clear);
    }catch{clear()}
  };
}

const css=`.ts-reply {
  position: relative;
  display: inline-grid;
  grid-template-columns: minmax(0, 1fr);
  place-items: center;
  vertical-align: baseline;
  max-inline-size: 100%;
  overflow-wrap: anywhere;
}
.ts-reply[data-align="start"] { justify-items: start; text-align: start; }
.ts-reply[data-align="end"] { justify-items: end; text-align: end; }
.ts-reply > * { grid-area: 1 / 1; min-inline-size: 0; }
.ts-reply > i {
  display: block;
  visibility: hidden;
  pointer-events: none;
  user-select: none;
  font: inherit;
  font-variant-numeric: inherit;
  letter-spacing: inherit;
  color: inherit;
  margin: 0;
}
.ts-reply > i::before { content: attr(data-fit); }
.ts-reply > [data-part] {
  position: absolute;
  visibility: visible;
  width: max-content;
  white-space: nowrap;
  justify-self: start;
  align-self: start;
}
.ts-reply > [data-part]::before { content: attr(data-part); }
`;

function preview(){
  const slot=document.querySelector('.ts-reply');
  const choices=[...slot.querySelectorAll('[data-fit]')].map(e=>e.dataset.fit);
  const control=document.querySelector('button');
  let i=0;
  control.addEventListener('click',()=>{
    i=(i+1)%choices.length;
    tasteReply(slot,choices[i]);
  });
}

function run(){
  const {values:v,positionals:words}=parseArgs({
    options:{align:{type:'string',default:'center'},json:{type:'boolean'}},allowPositionals:true
  });
  if(!['start','center','end'].includes(v.align))throw Error('Use start, center or end.');
  const labels=words.map(x=>x.trim().replace(/ {2,}/g,' '));
  if(labels.length<2||labels.length>8||new Set(labels).size!==labels.length||
    labels.some(s=>!s||s.length>96||/[\p{Cc}\p{Cs}\u202a-\u202e\u2066-\u2069]/u.test(s)))
    throw Error('Use 2 to 8 distinct, short states. See --help.');
  const htmlText=s=>s.replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
  const widths=labels.map(s=>'<i data-fit="'+htmlText(s)+'" inert aria-hidden="true"></i>');
  const html='<span class="ts-reply" data-align="'+v.align+'"><span data-now>'+htmlText(labels[0])+
    '</span>'+widths.join('')+'</span>';
  const fn='const tasteReply=('+changes+')();';
  const page=`<!doctype html>
<html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Label proof</title><link rel="stylesheet" href="reply.css">
<style>
body{margin:0;min-height:100svh;display:grid;place-items:center;background:#f5f5f1;color:#161615;font:1rem/1.45 system-ui}
main{width:min(90%,60rem);text-align:center}
button{color:white;background:#202021;border:0;border-radius:.375em;font:500 clamp(1.25rem,4vw,2.875rem)/1.2 system-ui;max-width:100%;padding:.68em 1em;cursor:pointer}
button:focus-visible{outline:3px solid #c04022;outline-offset:5px}
p{margin-top:2rem}
</style>
<main><button type="button">${html}</button><p>Press to test the next label.</p></main>
<script>${fn}\n(${preview})();</script></html>`;
  const folder=reserve(join('.taste-skill','reply')).replaceAll('\\','/');
  for(const [name,text]of Object.entries({
    'index.html':page,'reply.css':css,'reply.html':html+'\n','reply.mjs':'export '+fn+'\n'
  }))writeNew(join(folder,name),text);
  console.log(v.json?JSON.stringify({folder,count:labels.length,align:v.align}):'Test '+folder+'/index.html. Use tasteReply(slot, text) on the .ts-reply span.');
}

try{run()}catch(e){
  console.error('reply: '+(e.code?'Check the states and destination. See --help.':e.message));
  process.exitCode=1;
}
