// An optional two-ink print for an existing schedule. Data stays in the page.
// The library preview is independent of the exported section template.
import './help.mjs';

export function setPrint(book){
  if(book.motif==='art/lineup/5'&&book.ending==='imprint')
    return {'print.html':sample(),'print.css':css,'print.js':js};
}

const js=String.raw`/* Defer. Tag one existing button[aria-pressed] or checkbox per set.
   data-ts-set="1 1110 1150" means stage 1, 18:30 to 19:10 in minutes.
   Leave names, times and conflict handling in the real timetable. */
(()=>{
  const host=document.querySelector('[data-ts-print]');
  if(!host||host.firstElementChild||host.textContent.trim())return;
  const items=document.querySelectorAll('[data-ts-set]');
  if(items.length<2||items.length>32)return;
  const marks=[];
  for(const item of items){
    const value=item.getAttribute('data-ts-set').trim().match(/^([1-4])\s+(\d{1,4})\s+(\d{1,4})$/);
    if(!value||!item.matches('button[aria-pressed="true"],button[aria-pressed="false"],input[type=checkbox]'))return;
    const [lane,start,end]=value.slice(1).map(Number);
    if(end<=start||end>2880||marks.some(m=>lane===m.lane&&m.end>start&&m.start<end))return;
    marks.push({item,lane,start,end});
  }
  marks.sort((a,b)=>a.start-b.start||a.lane-b.lane);
  const min=marks[0].start,span=Math.max(...marks.map(m=>m.end))-min;
  const tracks=[...new Set(marks.map(m=>m.lane))].sort();
  const gap=tracks.length===2 ? .37 : .69;
  const h=244/(1+gap*(tracks.length-1));
  function tag(name,attrs,parent){
    const el=document.createElementNS('http://www.w3.org/2000/svg',name);
    for(const k of Object.keys(attrs))el.setAttribute(k,attrs[k]);
    if(parent)parent.append(el);
    return el;
  }
  const print=tag('svg',{viewBox:'-4 -9 1208 262','aria-hidden':'true',preserveAspectRatio:'none'});
  // Width measures time. Ink and height separate the stages.
  // Leave quiet gaps unprinted, even when nothing is selected.
  function score(form,w){
    const H=h/2,W=w/2;
    const count=Math.max(6,Math.min(19,Math.round(w/10)));
    const paths=[];
    for(let j=0;j<count;j++){
      const t=j/(form===5?count:count-1),r=t-.5;
      const oval=(x,y,a,b)=>['M',x-a,y,'a',a,b,0,1,1,a*2,0,'a',a,b,0,1,1,-a*2,0,'Z'];
      let line;
      if(form===0)line=oval(w*(.16+.68*t),H+h*.13*Math.cos(t*Math.PI),w*(.15-.06*Math.sin(t*Math.PI)),h*(.27+.09*t));
      if(form===1)line=oval(w*(.95-.45*t),H+h*.09*(1-t),w*(.05+.43*t),h*(.08+.39*t));
      if(form===2)line=['M',0,h*t,'C',w*.32,h*t,w*.48,H+h*r*.24,w,h*(1-t)];
      if(form===3)line=['M',0,h*t,'C',w*(.06+.48*t),h*t,w*(.94-.48*t),h,w*(.94-.48*t),h];
      if(form===4)line=['M',w*t,0,'C',w*t,h*.68,w*(1-t),H,w*(1-t),h];
      if(form===5)line=oval(W+w*.24*Math.cos(2*Math.PI*t),H+h*.29*Math.sin(2*Math.PI*t),w*.23,h*.19);
      paths.push(...line);
    }
    return paths.map(v=>typeof v==='number'?Math.round(v*10)/10:v).join(' ');
  }
  // The drawing follows time, not DOM order. Use the whole bill to
  // choose the rhythm and vary shapes before repeating a form.
  const used=new Set();
  const pace=marks.reduce((v,m,i)=>v+(i+1)*(m.end-m.start),0);
  for(const m of marks){
    if(used.size===6)used.clear();
    const overlap=marks.reduce((v,s)=>s===m?v:Math.max(v,Math.min(m.end,s.end)-Math.max(m.start,s.start)),0);
    let form=(m.lane+Math.floor((pace+m.end-m.start+overlap)/5))%6;
    while(used.has(form))form=(form+1)%6;
    used.add(form);
    const x=(m.start-min)*1200/span,w=(m.end-m.start)*1200/span;
    const track=tracks.indexOf(m.lane);
    const y=track*h*gap;
    const flip=(m.end-m.start)%10<5;
    const cell=tag('g',{transform:'translate('+(flip?x+w:x)+' '+y+') scale('+(flip?-1:1)+' 1)'},print);
    const sheet=tag('g',{},cell);
    sheet.style.setProperty('--ts-lag',Math.floor(x/60)+'%');
    const ink=track%2?'accent':'ink';
    m.mark=tag('path',{d:score(form,w),'stroke-width':Math.min(5.4,w*.05,h*.028),
      stroke:'var(--ts-print-'+ink+',currentColor)',fill:'none'},sheet);
  }
  function update(){
    const active=m=>m.item.checked===true||m.item.getAttribute('aria-pressed')==='true';
    const chosen=marks.some(active);
    for(const m of marks){
      const state=active(m)?'on':chosen?'rest':'bill';
      if(m.mark.dataset.tsNote!==state)m.mark.dataset.tsNote=state;
    }
  }
  update();
  host.append(print);
  const observer=new MutationObserver(update);
  for(const item of items){
    observer.observe(item,{attributeFilter:['aria-pressed']});
    item.addEventListener('change',update);
  }
  window.addEventListener('pageshow',update);
  document.addEventListener('reset',()=>requestAnimationFrame(update));
})();
`;

const css=`/* Inherit the page ink or set --ts-print-ink and --ts-print-accent. */
[data-ts-print]:empty { display:none }
[data-ts-print] > svg { display:block; width:100%; height:auto; aspect-ratio:4.7; overflow:hidden; pointer-events:none }
[data-ts-print] :is(g > g,path) { transform-box:fill-box; transform-origin:center }
[data-ts-print] [data-ts-note=bill] { transform:scaleY(.82) }
[data-ts-print] [data-ts-note=rest] { transform:scaleY(.48); opacity:.36 }
@media (max-width:640px) { [data-ts-print] > svg { aspect-ratio:3 } }
@media screen and (prefers-reduced-motion:no-preference) {
  [data-ts-print] path { transition:transform 420ms cubic-bezier(.27,.75,.19,1),opacity 260ms }
  @supports (animation-timeline:view()) {
    [data-ts-print] { view-timeline:--ts-program; view-timeline-inset:0 }
    [data-ts-print] g > g {
      animation:ts-tune linear both;
      animation-timeline:--ts-program;
      animation-range:entry var(--ts-lag) entry 94%;
    }
    @keyframes ts-tune { from { transform:scale(.74,.16) } to { transform:none } }
  }
}
@media (forced-colors:active) { [data-ts-print] { display:none } }
`;

function sample(){
  const time=m=>Math.floor(m/60)+':'+String(m%60).padStart(2,'0');
  const sets=[[2,1050,1100,'Sun Parlour'],[1,1110,1165,'Two Yards'],[2,1145,1190,'May Ash'],
    [1,1200,1260,'Brass Hat'],[2,1245,1290,'Long Parade'],[1,1305,1375,'Day Trip']];
  return `<!doctype html>
<html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Set times at Kiln Yard</title><link rel="stylesheet" href="print.css"><script defer src="print.js"></script>
<style>
*{box-sizing:border-box}
body{margin:auto;width:min(90%,80rem);padding:clamp(2rem,4vw,4rem) 0;font:1rem/1.35 Arial,sans-serif;background:#fff9eb;color:#171518}
h1{font-size:clamp(2.5rem,8vw,7.5rem);letter-spacing:-.075em;line-height:1;margin:0}
p{font-size:clamp(1rem,1.4vw,1.3rem);margin:.65em auto 0;text-wrap:balance}
form{display:flex;gap:1em;justify-content:space-between;margin:clamp(2rem,4vw,4rem) 0;align-items:start}
fieldset{width:clamp(38%,34rem,45%);min-width:0;border:none;padding:0;margin:0}
legend{font-size:1.05rem;font-weight:bold;padding:0;margin-bottom:.5em}
label{display:flex;align-items:center;gap:1em;cursor:pointer;padding:.6em 0;min-height:44px}
label:has(:checked) strong{font-weight:bold}
strong{font-weight:inherit;margin-right:auto;font-size:clamp(1.25rem,2.2vw,2.25rem);letter-spacing:-.04em}
input{width:1.3rem;height:1.3rem;accent-color:currentColor;flex:none;margin:0}
span{min-width:6.25em;text-align:end;font-variant-numeric:tabular-nums}
[data-ts-print]{--ts-print-ink:#e23811;--ts-print-accent:#352cd1}
@media(max-width:54rem){form{display:block}fieldset{width:100%;margin-bottom:1em}}
@media(max-width:25rem){label{gap:.5em}strong{font-size:1rem}span{font-size:.875rem}}
</style>
<main>
<header><h1>Kiln Yard</h1><p>Choose your sets for Saturday.</p></header>
<form>
${['Foundry','Courtyard'].map((name,i)=>`<fieldset><legend>${name}</legend>
${sets.filter(s=>s[0]===i+1).map(([stage,start,end,title])=>`<label>
<input type="checkbox" data-ts-set="${stage} ${start} ${end}">
<strong>${title}</strong> <span>${time(start)}–${time(end)}</span>
</label>`).join('\n')}
</fieldset>`).join('\n')}
</form>
</main>
<footer data-ts-print></footer>
</html>
`;
}
