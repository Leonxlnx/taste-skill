// Offline workbench. The editor uses the same layout, paths and CSS as sign.mjs.
import './help.mjs';
import { signProfile } from './sign-profile.mjs';
import { ruler, rulerCSS, rulerHTML } from './sign-ruler.mjs';
import { createHash } from 'node:crypto';
import { alphabet } from './sign-glyphs.mjs';
import { stamp } from './sign-stamp.mjs';
import { signMaker } from './sign-draw.mjs';
import { signTools } from './sign-source.mjs';
import { signMotion } from './sign-motion.mjs';
import { paintTools } from './paint-engine.mjs';
import { buttonCSS } from './button-shapes.mjs';
import { bundle } from './style-export.mjs';

function workbench(initial,tools,motion,bundle){
  const q=id=>document.getElementById(id);
  const el=document.querySelector('form').elements;
  const name=q('name'),layout=q('layout'),preview=q('preview'),paper=q('paper'),ink=q('ink');
  const range=q('width'),area=q('area'),cover=q('cover'),save=q('save'),status=q('status');
  let config,out,dispose,handle,words,desired=Infinity;

  const edge=ruler(q,render);
  const colors=[ink,paper],swap=q('swap'),issue=q('colorIssue');
  for(const picker of colors)picker.hidden=picker.type!=='color';
  const hex=picker=>q(picker.id+'Hex');

  function measure(){
    const available=Math.max(1,Math.floor(area.clientWidth-2*parseFloat(getComputedStyle(cover).paddingLeft)));
    const width=Math.min(desired,available);
    range.max=available;
    range.value=width;
    preview.style.width=width+'px';
    cover.style.width=width===available?'100%':'fit-content';
    const value=width+' px';
    range.setAttribute('aria-valuetext',value);
    q('pixels').textContent=value;
    q('fit').disabled=desired===Infinity;
    const samples=tools.cuts.map(id=>{
      const pane=q('tile-'+id),style=getComputedStyle(pane);
      const width=pane.clientWidth-2*parseFloat(style.paddingLeft);
      const height=pane.clientHeight-2*parseFloat(style.paddingTop);
      const list=[...pane.children];
      const best=list.slice(0,-1).find(svg=>{
        const box=svg.viewBox.baseVal;
        const h=Math.min(height,parseFloat(getComputedStyle(svg).maxHeight));
        return Math.min(width/box.width,h/box.height)*100>=15;
      });
      return {list,best};
    });
    const full=samples.every(s=>s.best);
    for(const {list,best}of samples){
      const chosen=full?best:list.at(-1);
      for(const svg of list)svg.toggleAttribute('hidden',svg!==chosen);
    }
    const visible=[...preview.querySelectorAll('svg')].some(s=>s.clientWidth);
    q('fallback').hidden=!out||visible;
  }

  function breaks(list){
    if(words===list.join(' '))return;
    words=list.join(' ');
    const selected=layout.value;
    layout.replaceChildren(new Option('Automatic','auto'),new Option('One line','line'));
    if(list.length>1){
      layout.add(new Option('Stack','stack'));
      for(let bits=1;bits<2**(list.length-1);bits++){
        const lines=[list[0]],split=[];
        for(let i=1;i<list.length;i++){
          if(bits&(1<<(i-1))){split.push(i);lines.push(list[i])}
          else lines[lines.length-1]+=' '+list[i];
        }
        if(lines.length<=3&&lines.every(s=>/[\p{L}0-9]/u.test(s)))
          layout.add(new Option(lines.join(' / '),split.join(',')));
      }
    }
    layout.value=selected;
    if(!layout.value)layout.value='auto';
  }

  function render(changed){
    dispose?.();
    dispose=out=null;
    status.textContent='';
    const cut=el.cut.value;
    save.disabled=true;
    q('issue').textContent='';
    name.removeAttribute('aria-invalid');
    q('join').hidden=true;
    try{
      const list=tools.text(name.value).words;
      breaks(list);
      const opts={...edge.options(cut),name:name.value,align:el.align.value,space:Number(q('space').value),motion:q('motion').checked,
        layout:layout.value,separate:!q('link').checked,ink:config.ink,paper:config.paper};
      q('join').hidden=cut!=='arch'||!list.some(s=>/AU|UA/.test(s));
      for(const id of tools.cuts){
        const trial=tools.design({...opts,cut:id});
        if(id===cut)out=trial;
        const pane=q('tile-'+id);
        pane.style.color=trial.ink;
        pane.style.backgroundColor=trial.paper;
        const letters=tools.text(name.value,id).words.map(s=>s.replace(/[^\p{L}0-9]/gu,'')).filter(Boolean);
        const sample=(letters.length>1?letters.map(s=>s[0]).join(''):letters[0]).slice(0,3);
        const first=tools.design({...opts,cut:id,name:sample,align:'center',layout:'line'});
        pane.innerHTML=trial.files['wide.svg']+(trial.files['narrow.svg']||'')+first.files['wide.svg'];
        for(const svg of pane.children){
          svg.setAttribute('aria-hidden','true');
          svg.removeAttribute('role');
          svg.querySelector('title').remove();
        }
      }
      ink.value=out.ink;
      paper.value=out.paper;
      for(const picker of colors){
        const field=hex(picker);
        if(!changed||changed===picker||(field!==document.activeElement&&field.validity.valid))field.value=picker.value;
        field.parentElement.style.setProperty('--swatch',picker.value);
      }
      const invalid=colors.some(p=>!hex(p).validity.valid);
      issue.hidden=!invalid;
      swap.disabled=invalid;
      q('spaceValue').textContent=opts.space>0?'+'+opts.space:opts.space;
      const warning=out.ratio<3;
      q('ratio').textContent=(warning?'Low contrast. ':'')+'Ink on paper '+out.ratio.toFixed(2)+' to 1';
      q('ratio').classList.toggle('warn',warning);
      cover.style.color=out.ink;
      cover.style.backgroundColor=out.paper;
      preview.innerHTML=out.files['sign.html'];
      if(opts.motion)dispose=motion(preview.firstElementChild);
      measure();
      save.disabled=invalid;
    }catch(error){
      out=null;
      name.setAttribute('aria-invalid','true');
      q('issue').textContent=error.message;
      preview.replaceChildren();
      for(const id of tools.cuts)q('tile-'+id).replaceChildren();
      q('fallback').hidden=true;
      q('ratio').textContent='';
    }
  }

  function reset(){
    config={...initial};
    edge.reset(config);
    name.value=config.name;
    el.cut.value=config.cut;
    el.align.value=config.align||'center';
    q('space').value=config.space??0;
    q('motion').checked=!!config.motion;
    q('link').checked=!config.separate;
    breaks(tools.text(config.name).words);
    layout.value=config.layout||'auto';
    if(!layout.value)layout.value='auto';
    desired=Infinity;
    render();
  }

  document.querySelector('form').addEventListener('submit',e=>e.preventDefault());
  document.querySelector('form').addEventListener('input',e=>{
    if(e.target===range){
      desired=Number(range.value)===Number(range.max)?Infinity:Number(range.value);
      measure();return;
    }
    for(const picker of colors){
      const field=hex(picker);
      if(e.target===picker||e.target===field&&field.validity.valid){
        config.ink=ink.value;config.paper=paper.value;
        config[picker.id]=e.target.value;
      }
    }
    render(e.target);
  });
  q('swap').addEventListener('click',()=>{
    config.ink=paper.value;config.paper=ink.value;render();
  });
  q('fit').addEventListener('click',()=>{desired=Infinity;measure()});
  q('reset').addEventListener('click',reset);
  save.addEventListener('click',()=>{
    if(!out||save.disabled)return;
    const link=document.createElement('a');
    try{
      const url=URL.createObjectURL(bundle(out.files));
      link.href=url;link.download='sign-'+out.cut+'.zip';
      document.body.append(link);link.click();
      setTimeout(()=>URL.revokeObjectURL(url),20000);
      status.textContent='ZIP requested';
    }catch{
      status.textContent='Download unavailable';
    }finally{link.remove();clearTimeout(handle);handle=setTimeout(()=>status.textContent='',2600)}
  });
  reset();
  new ResizeObserver(()=>requestAnimationFrame(measure)).observe(area);
}

export function signBoard(initial){
  const first=JSON.stringify(initial).replaceAll('<','\\u003c').replaceAll('&','\\u0026');
  const script=(
    '(()=>{const stamp='+stamp+';const signProfile='+signProfile+';const ruler='+ruler+';const move='+signMotion+';const maker=('+signMaker+')('+alphabet+');\n'+
    '('+workbench+')('+first+',('+signTools+')(maker,('+paintTools+')(),move),move,'+bundle+');})();'
  ).replaceAll('\r\n','\n');
  const key=createHash('sha256').update(script).digest('base64');
  const {css,cuts}=signTools(signMaker(alphabet),paintTools(),signMotion);
  const tile=id=>'<label class="choice"><input type="radio" name="cut" value="'+id+'"><span>'+id[0].toUpperCase()+id.slice(1)+'</span>'+
    '<span class="sample" id="tile-'+id+'" aria-hidden="true"></span></label>';
  const position=(id,small)=>'<label><input type="radio" name="align" value="'+id+'" aria-label="Align '+id+'">'+
    '<svg width="26" height="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 3h22M'+small+' 11h14M2 19h22"/></svg></label>';
  const color=(id,word)=>'<div class="color"><input type="color" aria-label="Choose '+id+'" id="'+id+'">'+
    '<label>'+word+'<input id="'+id+'Hex" class="hex" required pattern="#?[a-fA-F0-9]{6}" autocapitalize="off" spellcheck="false" aria-describedby="colorIssue"></label></div>';
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'sha256-${key}'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Lettering</title>
<style>
${css}
${buttonCSS('tray',{root:'.ts-button',surface:'#171916',letter:'#ffffff'})}
*{box-sizing:border-box}
:root{color:#1c1e19;background:#fff;font:1rem/1.35 system-ui,sans-serif;--line:#d3d5cf;--muted:#565b52;--focus:#0d5ed7;--inset:clamp(16px,2.4vw,48px)}
body,h1,p,fieldset,legend{margin:0;padding:0}
body{container: editor / inline-size}
form{max-width:122rem;margin:auto;display:grid;grid-template-columns:minmax(0,1fr) clamp(22rem,28vw,28rem);grid-template-rows:auto 1fr;min-height:100svh}
button,select,input{font:inherit;color:inherit;min-width:0;margin:0;accent-color:#1b211a}
button,input,select,label,summary{touch-action:manipulation}
button,select,input:not([type=text]),summary,.choice,.positions label,.switch{cursor:pointer}
button{border:0;background:transparent;padding:0;font-weight:560}
button:disabled{opacity:.52;cursor:default}
fieldset{border:0;min-width:0}
[hidden],p:empty{display:none!important}
:focus-visible{outline:3px solid var(--focus);outline-offset:3px}
header{grid-column:1/-1;display:flex;align-items:center;gap:clamp(1rem,2.3vw,2.5rem);padding:1rem var(--inset);border-bottom:1px solid var(--line);flex-wrap:wrap}
h1{font-size:clamp(1.65rem,2.45vw,2.6rem);font-weight:680;letter-spacing:-.043em;line-height:1.04;margin-right:auto}
#reset,#fit{min-height:44px}
#reset{font-weight:500}
#save{font-size:1.04rem;min-height:46px}
@media (hover:hover){:is(#reset,#fit):enabled:hover,summary:hover{text-decoration:underline;text-underline-offset:.2em}}
#status{position:fixed;z-index:4;right:var(--inset);bottom:1rem;max-width:85vw;background:#171916;color:white;padding:.65rem 1rem;border-radius:.32rem;pointer-events:none}
main{display:grid;min-width:0;grid-template-columns:minmax(0,1fr);grid-template-rows:minmax(19rem,1fr) auto auto}
#area{display:grid;grid-template-columns:minmax(0,1fr);place-items:center;min-width:0;background:#e4e6e2}
#cover{display:grid;grid-template-columns:minmax(0,1fr);max-width:100%;place-items:center;height:100%;width:100%;padding:2rem clamp(1.25rem,3.8vw,5rem);min-width:0}
#preview{max-width:100%;min-width:0;--ts-sign-height:48svh;font:600 clamp(2rem,4vw,4rem)/1.07 system-ui}
#preview *{user-select:none}
.width{display:flex;align-items:center;flex-wrap:wrap;gap:.22rem 1rem;margin:0 var(--inset);min-height:4.7rem}
.width label{font-weight:530}
output,#pixels,#spaceValue{font-variant-numeric:tabular-nums}
#pixels{color:var(--muted);min-width:4.6em;text-align:end}
#fit{min-width:44px}
input[type=range]{height:44px;width:100%;flex:1;min-width:95px}
@media(forced-colors:none){
  input[type=range]{appearance:none;background:transparent;--thumb:#1a1d1b;--track:#d2d6d1}
  input[type=range]:active{--thumb:#195e41}
  input[type=range]::-webkit-slider-runnable-track{height:4px;background:var(--track)}
  input[type=range]::-moz-range-track{height:4px;background:var(--track)}
  input[type=range]::-webkit-slider-thumb{appearance:none;width:24px;height:24px;border:0;border-radius:50%;background:var(--thumb);margin-top:-10px}
  input[type=range]::-moz-range-thumb{width:24px;height:24px;border:0;border-radius:50%;background:var(--thumb)}
  #width{--handle:linear-gradient(90deg,transparent 9px,#fff 9px 10px,transparent 10px 14px,#fff 14px 15px,transparent 15px) center / 100% 11px no-repeat var(--thumb)}
  #width::-webkit-slider-thumb{border-radius:5px;background:var(--handle)}
  #width::-moz-range-thumb{border-radius:5px;background:var(--handle)}
}
.choices{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:clamp(.65rem,1.55vw,2rem);padding:0 var(--inset) var(--inset)}
.choice{display:grid;grid-template-columns:auto 1fr;gap:.8rem .62rem;align-items:center}
.choice>input{width:1.1rem;height:1.1rem}
.choice>span{font-weight:560;min-width:0}
.choice .sample{contain:size layout;grid-row:1;grid-column:1/-1;display:grid;place-items:center;padding:clamp(.7rem,1.6vw,2rem);height:clamp(7.5rem,15.75svh,12rem)}
.sample svg{width:100%;height:100%;max-height:clamp(4.5rem,9svh,7rem);overflow:visible}
.choice:has(:checked) .sample{outline:2px solid currentColor;outline-offset:2px}
.choice:has(:focus-visible),.positions label:has(:focus-visible){outline:3px solid var(--focus);outline-offset:4px}
aside{min-width:0;display:grid;align-content:start;gap:1.5rem;padding:clamp(1.4rem,2.4vw,2.8rem) var(--inset);border-left:1px solid var(--line)}
.row{display:grid;grid-template-columns:1fr auto;align-items:center;gap:1rem}
.field>label,legend,.row label{font-weight:585}
.field{display:grid;gap:.5rem;min-width:0}
#name,select{width:100%;max-width:100%;background:#fff;font-size:1.03rem;border:1px solid #93978f;border-radius:.32rem;padding:.68em .7em;min-height:3rem}
#name{font-size:1.32rem;line-height:1.15;letter-spacing:-.016em}
#issue,#colorIssue,.warn{color:#9e2015}
.positions{display:flex;gap:.4rem}
.positions label{display:grid;place-items:center;width:44px;height:44px;border-radius:.28rem}
.positions input{opacity:0;position:absolute;width:1px;height:1px}
.positions label:has(:checked){background:#e2e4df}
.split{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:.75rem}
.swatches{display:flex;align-items:center;gap:.75rem .4rem;justify-content:space-between;flex-wrap:wrap}
#swap{height:44px;width:44px;display:grid;place-items:center}
.color,.switch{display:flex;gap:.7rem;align-items:center;min-height:44px;font-weight:560}
.color{gap:.44rem}
.color>input{width:clamp(32px,3vw,50px);height:48px;background:none;border:0;padding:0}
.color .hex{display:block;color:var(--muted);font-weight:420;width:7.8ch;border:0;border-bottom:1px solid var(--line);padding:.12rem 0;cursor:text}
.color .hex:invalid{border-color:#9e2015}
.color:has([hidden])::before{content:'';background:var(--swatch);width:32px;height:40px;border:1px solid var(--line)}
#ratio,#fallback{font-size:.98rem;margin-top:.5rem}
#ratio:not(.warn),#fallback,details p{color:var(--muted)}
.switch input{width:1.22rem;height:1.22rem;flex:none}
summary{font-weight:590;min-height:44px;align-content:center}
details p+p{margin-top:.62rem}
@container editor (max-width:70rem){
  .width{gap:.3rem .6rem}
  aside{gap:1.13rem}
}
@container editor (max-width:57rem){
  form{display:block}
  header{padding-block:.72rem;gap:.5rem 1rem}
  #save{font-size:1rem}
  main{grid-template-rows:auto auto auto auto}
  #area{min-height:clamp(12rem,31svh,28rem)}
  #cover{padding-block:1.15rem}
  #preview{--ts-sign-height:30svh}
  .width{min-height:4rem}
  .choices{gap:.72rem;padding-bottom:1.45rem}
  .choice{gap:.58rem .42rem}
  .choice .sample{height:clamp(4.35rem,12vw,6.35rem);padding:.5rem}
  .sample svg{max-height:clamp(3.35rem,9vw,4.35rem)}
  aside{border:0;border-top:1px solid var(--line);padding-block:1.45rem 2rem;gap:1.1rem;grid-template-columns:repeat(auto-fit,minmax(min(100%,19rem),1fr))}
  aside>div{min-width:0}
}
@container editor (max-width:36rem){
  .choices{grid-template-columns:1fr 1fr}
}
@container editor (max-width:30rem){
  .width{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:.22rem .72rem;padding-block:1rem .7rem}
  #width{grid-column:1;grid-row:2}
  #fit{justify-self:end}
  #save{padding-right:1em}
}
@container editor (max-width:22rem){
  header{row-gap:.3rem}
  h1{flex:1 0 100%;margin-bottom:.4rem}
  #reset{margin-right:auto}
  .choice{display:flex;flex-wrap:wrap;align-content:start}
  .choice .sample{order:-1;width:100%}
}
@container editor (max-width:18rem){
  .choices{grid-template-columns:1fr;gap:.45rem}
  .choice{display:grid;grid-template-columns:auto 1fr minmax(0,42%)}
  .choice .sample{grid-column:3;grid-row:1;height:3.3rem;padding:.27rem}
  .choice .sample svg{max-height:2.6rem}
  .width{display:flex;padding-block:.5rem}
  #width{flex-basis:60%;order:2}
  #fit{order:3}
  #pixels{min-width:0}
  .positions{gap:.15rem}
  .swatches{display:grid}
  #swap{justify-self:start}
}
@media(forced-colors:active){
  .choice:has(:checked) .sample,.positions label:has(:checked){outline:2px solid Highlight}
}
${rulerCSS}</style></head>
<body>
<form autocomplete="off">
  <header>
    <h1>Lettering</h1>
    <p id="status" role="status"></p>
    <button id="reset" type="button">Reset</button>
    <button id="save" type="button" class="ts-button" disabled>Save ZIP</button>
  </header>
  <main>
    <div id="area"><div id="cover"><div id="preview"></div></div></div>
    ${rulerHTML}
    <div class="width">
      <label for="width">Preview width</label>
      <input id="width" type="range" min="96" step="1">
      <span id="pixels"></span>
      <button id="fit" type="button">Fit</button>
    </div>
    <fieldset class="choices" aria-label="Lettering">${cuts.map(tile).join('')}</fieldset>
  </main>
  <aside aria-label="Edit lettering">
    <div class="field"><label for="name">Name</label>
      <input id="name" type="text" spellcheck="false" maxlength="64" dir="auto" aria-describedby="issue">
      <p id="issue" role="alert"></p>
      <p id="fallback" hidden>The name uses live text at this width.</p>
    </div>
    <div>
      <div class="row"><label for="space">Letter spacing</label><span id="spaceValue"></span></div>
      <input id="space" type="range" min="-3" max="12" step="1">
    </div>
    <div class="field"><label for="layout">Lines</label><select id="layout"></select></div>
    <div class="split"><span id="alignTitle">Alignment</span>
      <fieldset class="positions" aria-labelledby="alignTitle">${position('left',2)}${position('center',6)}${position('right',10)}</fieldset>
    </div>
    <div>
      <div class="swatches">
        ${color('ink','Ink')}
        <button id="swap" type="button" aria-label="Swap ink and paper"><svg width="24" height="24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8h18l-5-5M21 16H3l5 5"/></svg></button>
        ${color('paper','Paper')}
      </div>
      <p id="colorIssue" role="alert" hidden>Use six hex digits, like #2c435a.</p>
      <p id="ratio"></p>
    </div>
    <div>
      <label class="switch" id="stand"><input type="checkbox" id="upright">Stand letters upright</label>
      <label class="switch" id="join"><input type="checkbox" id="link">Join A and U</label>
      <label class="switch"><input type="checkbox" id="motion">Widen letters under the pointer</label>
    </div>
    <details><summary>Use the files</summary>
      <p>Put <b>sign.html</b> inside a heading or home link. Give it room and keep the original name. Link <b>sign.css</b> once. The drawing follows the text color.</p>
      <p>For motion, load <b>sign.js</b> with <b>defer</b>. Visitors who prefer reduced motion get the still version.</p>
      <p>The SVGs use the chosen ink on a transparent background. A second SVG is included if the words break differently in a narrow space.</p>
    </details>
  </aside>
</form>
<noscript>Open proof.html for a static comparison.</noscript>
<script>${script}</script>
</body></html>
`;
}
