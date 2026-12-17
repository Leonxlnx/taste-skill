// Static stills and sibling links work without a project server.
// Keep the two columns independent when replacing one candidate.
import './help.mjs';
import { createHash } from 'node:crypto';

function compare(){
  const el=id=>document.getElementById(id);
  const items=Array.from(document.querySelectorAll('article'));
  const all=el('all'), pair=el('pair'), dialog=el('zoom'), image=el('detail');
  const sides=[el('first'),el('second')];
  let selected=[0,1], current=0, size='wide';
  function arrange(){
    if(!el('compare')?.checked){
      all.replaceChildren(...items);
      pair.hidden=true;
      all.hidden=false;
      return;
    }
    for(const [i,select]of sides.entries()){
      select.selectedIndex=selected[i];
      select.parentElement.nextElementSibling.replaceChildren(items[selected[i]]);
    }
    all.hidden=true;
    pair.hidden=false;
  }
  for(const [i,select]of sides.entries()){
    if(!select)continue;
    for(const item of items)select.add(new Option(item.querySelector('h2').textContent));
    select.onchange=()=>{
      const next=select.selectedIndex;
      if(next===selected[1-i])selected[1-i]=selected[i];
      selected[i]=next;
      arrange();
    };
  }
  const header=el('controls');
  header.onchange=()=>{
    document.body.dataset.view=header.querySelector('[name=view]:checked').value;
    arrange();
  };
  function show(){
    const item=items[current], type=item.querySelector('.'+size+' img');
    el('name').textContent=item.querySelector('h2').textContent;
    el('edit').href=item.querySelector('a').getAttribute('href');
    image.src=type.src;
    image.alt=type.alt;
    el(size).checked=true;
    image.parentElement.scrollTo(0,0);
  }
  function next(step){
    current=(current+items.length+step)%items.length;
    show();
  }
  for(const [i,item]of items.entries()){
    for(const button of item.querySelectorAll('button')){
      button.disabled=false;
      button.onclick=()=>{
        current=i;
        size=button.className;
        el('actual').checked=false;
        show();
        dialog.showModal();
      };
    }
  }
  if(items.length>1){
    el('prev').onclick=()=>next(-1);
    el('next').onclick=()=>next(1);
    dialog.onkeydown=e=>{
      if(!['ArrowLeft','ArrowRight'].includes(e.key)||e.target.matches('input')||el('actual').checked)return;
      e.preventDefault();
      next(e.key==='ArrowLeft'?-1:1);
    };
  }
  for(const input of dialog.querySelectorAll('[name=device]')){
    input.onchange=()=>{size=input.id;show()};
  }
  el('actual').onchange=()=>image.parentElement.scrollTo(0,0);
  el('close').onclick=()=>dialog.close();
  header.hidden=false;
  header.onchange();
}

export function board(rows){
  const script=('('+compare+')();').replaceAll('\r\n','\n');
  const hash=createHash('sha256').update(script).digest('base64');
  const multi=rows.length>1;
  const group=(title,name,options)=>'<div role="group" aria-label="'+title+'">'+
    Object.entries(options).map(([id,text],i)=>`<label><input id="${id}" type="radio" name="${name}" value="${id}"${i?'':' checked'}><span>${text}</span></label>`).join('')+'</div>';
  const safe=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
  function card(row){
    const {wide,phone,letter,href}=row;
    const label=letter+'   '+safe(row.label);
    function shot(id,name,{width,height,src}){
      return `<button class="${id}" type="button" disabled aria-label="Enlarge ${letter} on ${name}"><img width="${width}" height="${height}" src="${src}" alt="${label} on ${name}"></button>`;
    }
    return `<article>
<div class="cap"><h2>${label}</h2><a href="${safe(href)}" aria-label="Edit words for ${letter}">Edit words</a></div>
<div class="shots">${shot('wide','desktop',wide)}${shot('phone','phone',phone)}</div>
<p>${safe(row.family)} <span>${wide.size} px desktop, ${phone.size} px phone</span>${wide.check||phone.check?' <strong>Check fit</strong>':''}</p>
</article>`;
  }
  const slot=(id,label)=>`<div class="slot"><div><select id="${id}" aria-label="${label}"></select></div><div></div></div>`;
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data:; script-src 'sha256-${hash}'; style-src 'unsafe-inline'; base-uri 'none'">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Openings</title>
<style>
${css}
</style></head>
<body data-view="both">
<header><h1>Openings</h1>
<div id="controls" hidden>
${multi?group('Layout','mode',{grid:'All '+rows.length,compare:'Compare'}):''}
${group('Screen','view',{both:'Both',desktop:'Desktop',mobile:'Phone'})}
</div></header>
<main>
<div id="all"${multi?'':' class="solo"'}>${rows.map(card).join('\n')}</div>
<div id="pair" hidden>${multi?slot('first','First opening')+slot('second','Second opening'):''}</div>
</main>
<footer>Still previews at 1440 and 390 px. Edit the words to check other widths. Keep private.</footer>
<dialog id="zoom" aria-labelledby="name">
<div id="bar">
<div id="step">${multi?'<button id="prev" aria-label="Previous opening">‹</button><button id="next" aria-label="Next opening">›</button>':''}
<h2 id="name" aria-live="polite"></h2></div>
<div id="tools">${group('Screen','device',{wide:'Desktop',phone:'Phone'})}
<label class="scale"><input type="checkbox" id="actual"><span>100%</span></label>
<a id="edit">Edit words</a></div>
<button id="close" autofocus>Close</button>
</div>
<div class="viewer" tabindex="0" role="region" aria-label="Preview"><img id="detail" alt=""></div>
</dialog><script>${script}</script>
</body></html>`;
}

const css=`
*{box-sizing:border-box}
[hidden]{display:none!important}
:root{--ground:#e7e9ed;--ink:#17202e;--accent:#1c45b1;--space:clamp(16px,3vw,60px);font:500 100%/1.35 system-ui,sans-serif;background:var(--ground);color:var(--ink)}
body{margin:0 auto;max-width:2300px}
button,input,select{font:inherit;color:inherit}
h1,h2,p{margin:0}
button,select{border:0;cursor:pointer;background:transparent;padding:0}
button:not(.wide,.phone),label span,select,a{display:inline-flex;align-items:center;justify-content:center;min-height:44px}
a{color:inherit;text-underline-offset:.2em}
:focus-visible,label:has(:focus-visible) span{outline:3px solid var(--accent);outline-offset:3px}
header,#controls,#tools,#step,.cap,[role=group],article p{display:flex;align-items:center;flex-wrap:wrap}
header{padding:16px var(--space);gap:10px 5vw;background:#fafbfc;justify-content:space-between}
h1{font-size:clamp(1.45rem,2.2vw,2rem);font-weight:690;letter-spacing:-.04em}
#controls{flex:1;justify-content:space-between;gap:8px}
[role=group]{background:#e5e8ec;border-radius:10px;padding:3px;gap:2px}
label{position:relative;cursor:pointer}
label input{position:absolute;width:1px;height:1px;left:50%;top:50%;opacity:0}
label span,#close,#step button,select{padding:0 15px;border-radius:7px}
label input:checked+span,#close{background:var(--ink);color:white}
main{padding:var(--space);padding-top:clamp(16px,2.2vw,36px)}
#all,#pair{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:26px var(--space)}
#all.solo{grid-template-columns:100%;margin:auto;max-width:1640px}
article{min-width:0}
.cap{justify-content:space-between;gap:0 14px;padding-bottom:7px}
h2{font-weight:650;font-size:1.13rem;letter-spacing:-.015em;white-space:pre-wrap;overflow-wrap:anywhere}
article p{padding:12px 0;gap:3px 1em;color:#364456}
strong{color:#922f05}
.shots{display:grid;align-items:start;gap:1.5%;grid-template-columns:minmax(0,1440fr) minmax(0,390fr)}
.shots button{cursor:zoom-in;display:block;width:100%;box-shadow:0 1px 5px #17202e17}
.shots button:disabled{cursor:default}
.shots img{display:block;width:100%;height:auto}
[data-view=desktop] .shots,[data-view=mobile] .shots{grid-template-columns:100%}
[data-view=desktop] .phone,[data-view=mobile] .wide{display:none}
[data-view=mobile] #all:not(.solo){grid-template-columns:repeat(auto-fit,minmax(min(100%,330px),1fr))}
[data-view=mobile] article,[data-view=mobile] .slot{max-width:390px;width:100%;margin-inline:auto}
[data-view=mobile] #pair{max-width:850px;margin:auto}
.slot{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:7px 10px;align-content:start}
.slot>div{min-width:0}
.slot>div+div,.slot article,.slot .cap{display:contents}
.slot .shots,.slot p{grid-column:span 2}
.slot a{max-width:6em}
select{background:white;max-width:100%;font-weight:620;padding-right:6px;border-right:9px solid white}
.slot h2{display:none}
footer{padding:0 var(--space) var(--space);color:#445360;max-width:70ch}
body:has(dialog[open]){overflow:hidden}
dialog{inset:0;width:100%;height:100%;max-width:none;max-height:none;margin:0;padding:0;border:0;color:inherit;background:var(--ground)}
dialog[open]{display:flex;flex-direction:column}
#bar{display:grid;grid-template-columns:minmax(0,1fr) auto auto;gap:10px 16px;padding:12px 20px;background:white}
#tools{gap:8px 15px}
#step{gap:4px}
#step h2{flex:1;min-width:6em;margin-left:6px}
#step button{font:26px/1 system-ui;background:var(--ground);min-width:44px}
.scale span{border:1px solid #939ba6}
.viewer{flex:1;display:grid;grid-template:minmax(0,1fr)/minmax(0,1fr);overflow:auto;min-height:0;padding:14px}
.viewer:focus-visible{outline-offset:-5px}
#detail{margin:auto;max-width:100%;max-height:100%}
dialog:has(#actual:checked) #detail{max-width:none;max-height:none}
@media (hover:hover) and (pointer:fine){
  a:hover{color:var(--accent)}
  label:hover input:not(:checked)+span{background:#d6dbe0}
  .shots button:hover{outline:2px solid #78869c;outline-offset:2px}
}
@media (prefers-reduced-motion:no-preference){
  :is(button,label span){transition:background-color .15s ease-out,color .15s ease-out}
}
@media(max-width:62rem){
  #bar{grid-template-columns:minmax(0,1fr) auto;padding:10px 12px}
  #tools{grid-column:span 2;grid-row:2;justify-content:center}
  #all,#pair{grid-template-columns:100%}
  [data-view=mobile] #pair{grid-template-columns:repeat(auto-fit,minmax(min(100%,330px),1fr))}
}
@media(max-width:44rem){
  header{column-gap:8px;padding-block:10px}
  #controls{display:contents}
  #controls [role=group]:last-child{flex-basis:100%}
  #controls label{flex:1;text-align:center}
  #controls span{width:100%;padding-inline:10px}
  #tools{gap:6px;justify-content:space-between}
  #bar{gap:5px;padding:8px}
  #bar label span,#close{padding-inline:8px}
  #step h2{font-size:1rem}
  .viewer{padding:8px}
}
@media(forced-colors:active){
  label input:checked+span{outline:2px solid Highlight;outline-offset:-3px}
}
@media print{
  header,footer,.cap a{display:none}
  article{break-inside:avoid}
}
`;
