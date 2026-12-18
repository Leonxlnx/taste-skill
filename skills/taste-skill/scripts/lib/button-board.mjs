// Compare the native control in context, then seek through the browser's
// transitions. Only the small fragment and its CSS leave the workbench.
import './help.mjs';
import { createHash } from 'node:crypto';
import { actionPress } from './button-actions.mjs';
import { inkPress } from './button-ink.mjs';
import { buttonKit } from './button-shapes.mjs';
import { buttonFit,purpose } from './button-fit.mjs';
import { pressTools } from './button-source.mjs';
import { paintTools } from './paint-engine.mjs';
import { bundle } from './style-export.mjs';

function workbench(initial,explicit,tools,fit,purpose,bundle){
  const el=id=>document.getElementById(id);
  const fields=el('fields'),shape=el('shape'),sample=el('sample'),zoom=el('zoom'),area=el('area');
  const mode=()=>el('modes').querySelector(':checked').value;
  const colors=['color','paper'],reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const dense=initial.kind==='dashboard',initialShape=initial.style;
  const slider=el('time'),play=el('play'),space=el('space');
  const names={
    solid:'Solid',quiet:'Outline',key:'Keycap',cuff:'Double rim',print:'Second sheet',
    fold:'Page corner',oval:'Oval',cut:'Cut corners',cushion:'Cushion',underline:'Underline',
    ticket:'Ticket stub',sound:'Sound wave',letter:'Envelope',bag:'Shopping bag',
    stack:'Photo stack',door:'Door',date:'Calendar',
    tray:'Download tray',book:'Bookmark',compare:'Compare views',route:'Folding map',swatch:'Swatches',
    splice:'Diagonal wipe',iris:'Iris',curtain:'Curtain'
  };
  const neutral=['solid','quiet','key','cuff','print','fold','oval','cut','cushion','underline','splice','iris','curtain'];
  const styles=dense?neutral.slice(0,3):Object.keys(names);
  for(const name of styles)shape.add(new Option(names[name],name));
  let current,previous=[],jobs=[],frame,receipt,elapsed=0,run=initial.seed;
  const auto=label=>{
    const candidates=fit(initial.kind,'',label)({});
    const idea=purpose(label);
    return candidates.includes(idea)?idea:neutral.includes(initialShape)?initialShape:'solid';
  };
  function announce(message=''){
    clearTimeout(receipt);
    el('status').textContent=message;
    if(message)receipt=setTimeout(()=>announce(),4200);
  }
  function size(){
    const b=sample.firstElementChild;
    if(!current||!b)return;
    const room=area.clientWidth;
    if(!room)return;
    for(const option of zoom.options)option.disabled=room<144*Number(option.value);
    if(zoom.selectedOptions[0].disabled)zoom.value=room>=288?'2':'1';
    const scale=+zoom.value;
    const full=space.value===space.max;
    const max=Math.max(1,Math.floor(room/scale));
    space.min=Math.min(max,144);
    space.max=max;
    space.disabled=max<=144;
    if(full)space.value=max;
    const width=+space.value;
    sample.style.width=width+'px';
    sample.style.transform='scale('+scale+')';
    area.style.height=Math.ceil(sample.offsetHeight*scale)+'px';
    el('width').textContent=width+' px';
    el('dimensions').textContent=b.offsetWidth+' × '+b.offsetHeight+' px';
    const node=(b.firstElementChild||b).firstChild,range=document.createRange();
    const words=node.data.matchAll(/[\p{L}\p{M}\d’']+/gu);
    el('split').hidden=![...words].some(({0:word,index:i})=>{
      if(!/[a-zÀ-ɏͰ-ԯ\d]/i.test(word))return false;
      range.setStart(node,i);
      range.setEnd(node,i+word.length);
      return new Set([...range.getClientRects()].filter(r=>r.width).map(r=>Math.round(r.y))).size>1;
    });
  }
  function stop(){
    cancelAnimationFrame(frame);
    frame=0;
    play.textContent='Replay';
  }
  function seek(t){
    elapsed=Math.max(0,Math.min(+slider.max,t));
    for(const a of jobs){
      a.pause();
      a.currentTime=Math.min(elapsed,a.effect.getComputedTiming().endTime);
    }
    slider.value=String(elapsed);
    el('clock').textContent=elapsed+' ms';
  }
  function watch(at=0){
    stop();
    if(reduced.matches||!jobs.length)return;
    seek(at);
    const start=performance.now()-at;
    const tick=t=>{
      seek(Math.round(t-start));
      if(elapsed<+slider.max)frame=requestAnimationFrame(tick);
      else stop();
    };
    play.textContent='Pause';
    frame=requestAnimationFrame(tick);
  }
  function pose(b,state){
    stop();
    jobs=[];
    const clock=state==='hover'||state==='press';
    if(clock){
      const read=()=>b.getAnimations({subtree:true});
      read();
      b.dataset.over='';
      if(state==='press'){
        for(const a of read())a.finish();
        read();
        b.dataset.down='';
      }
      jobs=read().filter(a=>Number.isFinite(a.effect?.getComputedTiming().endTime));
    }
    const duration=Math.max(0,...jobs.map(a=>a.effect.getComputedTiming().endTime));
    el('transport').hidden=!clock||!duration;
    el('available').hidden=clock&&duration>0;
    el('reduced').hidden=!clock||!reduced.matches;
    if(duration){
      slider.max=String(Math.ceil(duration));
      watch();
    }
  }
  function render(){
    stop();
    announce();
    const link=el('link').checked;
    el('destination').hidden=!link;
    el('off').closest('label').hidden=link;
    if(link&&mode()==='off')el('live').checked=true;
    const label=el('label').value;
    const suggestion=auto(label);
    shape.options[0].text='Auto · '+names[suggestion];
    const style=shape.value||suggestion;
    try{
      current=tools.buttonFiles({
        label,style,kind:initial.kind,suffix:el('suffix').value,href:link?el('href').value:undefined,
        color:el('color').value,paper:el('paper').value
      });
    }catch(error){
      current=null;
      el('split').hidden=true;
      el('error').textContent=error.message;
      el('save').disabled=true;
      el('snippet').textContent='';
      return;
    }
    el('error').textContent='';
    el('save').disabled=false;
    const {pair,files,name}=current;
    el('stage').style.background=pair.page;
    const css=files['button.css'],state=mode(),live=state==='live'||state==='off';
    el('style').textContent=live?css:css
      .replaceAll('(hover: hover) and (pointer: fine)','(min-width: 0px)')
      .replaceAll(':hover','[data-over]').replaceAll(':active','[data-down]');
    const b=document.createElement(link?'a':'button');
    if(link)b.href='#sample';
    else {b.type='button';b.disabled=state==='off'}
    b.className=name;
    const text=document.createTextNode(label.trim());
    if(current.span)b.appendChild(document.createElement('span')).append(text);
    else b.append(text);
    b.addEventListener('click',e=>{
      e.preventDefault();
      announce(link?'Link pressed. Preview stays here.':'Press registered. Connect the command in your project.');
    });
    sample.replaceChildren(b);
    size();
    pose(b,state);
    el('snippet').textContent=files['button.html'].trim();
    el('ratio').textContent='Label contrast '+pair.ratio+' to 1';
    el('swatch').style.background=pair.label;
    el('labelColor').textContent=pair.label.toUpperCase();
    el('adjusted').textContent=pair.adjusted?'Using '+pair.surface.toUpperCase()+' for contrast.':'';
    el('next').disabled=new Set(fit(initial.kind,'',label)({})).size<2;
  }
  function fill(){
    previous=[];
    run=initial.seed;
    el('live').checked=true;
    el('label').value=initial.label;
    shape.value=explicit?initialShape:'';
    el(initial.href===undefined?'command':'link').checked=true;
    el('href').value=initial.href||'';
    el('suffix').value=initial.suffix||'';
    el('extras').open=!!initial.suffix;
    for(const k of colors){
      el(k).value=initial[k].toUpperCase();
      el(k+'Well').value=initial[k];
    }
    zoom.value=innerWidth<740?'1':'2';
    space.value=space.max;
    render();
  }
  fields.addEventListener('input',e=>{
    const key=e.target.id;
    for(const k of colors){
      if(key===k+'Well')el(k).value=e.target.value.toUpperCase();
      if(key===k){
        try{el(k+'Well').value=tools.cssColor(e.target.value)}catch{/* incomplete hex */}
      }
    }
    render();
  });
  el('modes').onchange=render;
  el('next').onclick=()=>{
    const label=el('label').value;
    const pool=[...new Set(fit(initial.kind,'',label)({}))];
    previous.push(shape.value||auto(label));
    previous=previous.slice(1-pool.length);
    const available=pool.filter(x=>!previous.includes(x));
    run=(Math.imul(run,1664525)+1013904223)>>>0;
    shape.value=available[Math.floor(run/4294967296*available.length)];
    render();
  };
  el('reset').onclick=fill;
  play.onclick=()=>frame?stop():watch(elapsed>=+slider.max?0:elapsed);
  slider.oninput=()=>{stop();seek(+slider.value)};
  zoom.onchange=size;
  space.oninput=size;
  el('save').onclick=()=>{
    if(!current)return;
    const a=document.createElement('a');
    a.href=URL.createObjectURL(bundle(current.files));
    a.download='button.zip';
    a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),8000);
    announce('Download requested. The ZIP contains button.html and button.css.');
  };
  reduced.addEventListener('change',render);
  window.addEventListener('resize',size);
  new ResizeObserver(size).observe(area);
  fill();
}

export function pressBoard(config,explicit){
  const json=JSON.stringify(config).replaceAll('<','\\u003c').replaceAll('&','\\u0026');
  const script=(
    '(()=>{const purpose='+purpose+';const kit=('+buttonKit+')('+inkPress+','+actionPress+');\n'+
    '('+workbench+')('+json+','+!!explicit+',('+pressTools+')(kit,('+paintTools+')()),'+buttonFit+',purpose,'+bundle+');})();'
  ).replaceAll('\r\n','\n');
  const hash=createHash('sha256').update(script).digest('base64');
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'sha256-${hash}'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Button press</title>
<style>
*{box-sizing:border-box}
:root,.board{color:#1d2123;background:#fff;font:16px/1.36 system-ui,sans-serif;--line:#d5d9db;--deep:#202426;--muted:#525b62;--acid:#fe5e2c}
body,h1,p,fieldset{margin:0}
.board{min-height:100svh;max-width:1840px;margin:auto;padding:0 clamp(16px,3.8vw,72px)}
[hidden],p:empty{display:none!important}
:focus-visible{outline:3px solid #166cca;outline-offset:3px}
header,.pair,.bar,.flow,.rail,footer,.caps{display:flex;align-items:center}
header,.bar,footer,.caps{justify-content:space-between}
header{height:clamp(82px,12vh,118px);gap:24px}
.pair{gap:12px}
h1{font-size:clamp(23px,2.1vw,36px);line-height:1;font-weight:710;letter-spacing:-.048em}
svg{display:block;flex:none}
button,input,select{color:inherit;font:inherit}
button,select,input[type=color],input[type=range],.tabs label{cursor:pointer}
.tool,.entry,select,.tabs,.chip{border:1px solid var(--line);border-radius:10px;min-height:44px;background:white}
.tool,.tabs label{display:flex;align-items:center;justify-content:center;gap:8px;font-weight:560}
.tool{padding:10px 16px}
#save{background:var(--deep);color:#fff;border-color:transparent;box-shadow:inset 0 1px 1px #ffffff38,0 1px 2px #14151712}
#save:disabled{opacity:.55;cursor:default}
.tool:active:enabled{box-shadow:inset 0 2px 3px #1c232522}
#save:active:enabled{box-shadow:inset 0 3px 4px #000b}
main{display:grid;grid-template-columns:minmax(0,1fr) clamp(324px,26vw,412px);gap:clamp(24px,3.9vw,76px)}
#display{position:relative;min-width:0;display:grid;grid-template-columns:minmax(0,1fr);grid-template-rows:auto minmax(min-content,1fr) auto;overflow:hidden;border:1px solid var(--line);border-radius:19px;align-self:start;min-height:clamp(495px,67vh,850px)}
.bar,footer{padding:16px 21px;gap:14px;min-height:76px}
.tabs{display:flex;position:relative;align-items:stretch;padding:3px;background:#eff1f2;border-color:transparent;gap:2px;min-width:0}
fieldset{padding:0;border:none}
.tabs label{position:relative;flex:1;padding:5px 16px;color:var(--muted);font-size:15px;min-width:0;border-radius:7px}
.tabs label:has(:checked){background:white;box-shadow:0 1px 4px #0002,inset 0 0 0 1px #0000000a;color:var(--deep)}
.tabs input{position:absolute;inset:0;width:100%;height:100%;opacity:0;margin:0;cursor:pointer}
.tabs label:has(:focus-visible),.well:focus-within{outline:3px solid #166cca;outline-offset:3px}
select{appearance:none;min-width:0;width:100%;padding:9px 36px 9px 12px}
.select{position:relative;display:block;flex:1;min-width:0}
.select:after{position:absolute;pointer-events:none;right:17px;top:calc(50% - 6px);content:"";width:7px;height:7px;border:solid currentColor;border-width:0 1.7px 1.7px 0;transform:rotate(45deg)}
#zoom{width:93px;font-weight:550}
.scale{color:var(--muted);font-size:15px}
#stage{min-height:300px;display:grid;align-items:center;position:relative;padding:64px clamp(18px,4.5vw,86px);background:#eee}
#area{display:flex;justify-content:center;align-items:flex-start;min-width:0}
#sample{text-align:center;flex:none;transform-origin:center top;overflow-wrap:anywhere}
#area:empty{min-height:20px}
#dimensions{font-variant-numeric:tabular-nums;font-size:14px}
.measure{position:absolute;bottom:15px;left:50%;transform:translateX(-50%);white-space:nowrap;display:flex;align-items:center;padding:5px 11px;background:#fffffff5;border-radius:6px;color:#434849;gap:10px}
.rail{gap:18px;min-width:0;flex:1;white-space:nowrap}
.rail label{font-weight:550}
#clock{min-width:60px;font-variant-numeric:tabular-nums;text-align:right}
.rail output{text-align:right;font-size:15px;font-variant-numeric:tabular-nums;min-width:60px;color:var(--muted)}
input[type=range]{accent-color:#272a2b;margin:0;min-width:30px;flex:1;height:32px}
#play{min-width:93px}
#time{accent-color:#be390e}
#fields{min-width:0;align-content:start;display:grid;gap:23px}
.caption,summary{display:block;font-weight:610;letter-spacing:-.015em}
.caption{margin-bottom:9px}
.entry{display:block;width:100%;min-width:0;padding:10px 12px}
#label{font-size:19px;min-height:50px}
.grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}
.chip{display:flex;align-items:center;gap:1px}
.chip input[type=text]{min-width:0;width:100%;border:0;background:none;text-transform:uppercase;font:500 15px/1 ui-monospace,Consolas,monospace;padding:11px 6px}
.well{width:29px;height:29px;margin:6px 0 6px 8px;position:relative;flex:none;border-radius:6px;overflow:hidden}
input[type=color]{position:absolute;inset:-8px;margin:0;padding:0;border:0;width:46px;height:46px}
.ratio{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;color:var(--muted);font-size:15px;margin-top:12px}
#labelColor{font:500 15px/1 ui-monospace,Consolas,monospace}
#swatch{border-radius:50%;height:16px;width:16px;box-shadow:inset 0 0 0 1px #0002}
#adjusted,#status{margin-top:12px}
#reduced,#adjusted,#status,#clock,small{color:var(--muted);font-size:15px}
#status{min-height:24px;overflow-wrap:anywhere}
#error{color:#a3220f;font-weight:550}
#snippet{font:15px/1.55 ui-monospace,Consolas,monospace;overflow-wrap:anywhere;white-space:pre-wrap;display:block;color:#2d373e}
details{border-top:1px solid var(--line);padding-top:18px}
details summary{display:list-item;cursor:pointer}
details[open]>*+*{margin-top:16px;display:block}
small{display:block;margin-top:9px}
@media (hover:hover) and (pointer:fine){
 .tool:enabled:hover,.tabs label:has(:not(:checked)):hover{background:#e8ebec;color:var(--deep)}
 #save:enabled:hover{background:#393d3f}
 .chip:hover,.entry:hover,select:hover{border-color:#9ca4a7}
}
@media (prefers-reduced-motion:no-preference){
 .tool,.entry,.chip,select{transition:background-color .15s,box-shadow .16s,border-color .16s}
}
@media (max-width:1120px){
 .tabs label{padding-inline:10px}
 .scale>span{display:none}
 .bar,footer{padding:12px 14px;min-height:68px}
 main{gap:24px}
 .tool{padding-inline:13px}
}
@media(max-width:930px){
 .board{max-width:760px;padding-bottom:38px}
 main{grid-template-columns:minmax(0,1fr);gap:26px}
 #display{min-height:0}
 #stage{min-height:clamp(220px,32vh,410px)}
 #fields{grid-template-columns:1fr 1fr;gap:18px 22px}
 #fields>*,#fields>.span{min-width:0}
 #fields>.span{grid-column:1/-1}
 #fields>.tabs{align-self:end}
}
@media(max-width:640px){
 .board{padding-inline:15px}
 header{height:78px;gap:8px}
 .pair{gap:9px}
 h1{font-size:23px}
 header svg{width:31px;height:auto}
 #save>svg,.wide{display:none}
 .tool{font-size:15px;padding-inline:12px}
 #reset{border-color:transparent;padding-inline:6px}
 #fields{grid-template-columns:minmax(0,1fr);gap:18px}
 #shape{font-size:15px}
 .bar,footer{gap:6px;padding:10px;min-height:64px}
 .rail{font-size:15px;gap:10px}
 .rail label,.rail output{font-size:14px}
 footer{flex-wrap:wrap}
 #modes{flex:1}
 #modes label{flex:1 1 auto}
 .scale{position:absolute;bottom:72px;right:9px;z-index:1}
 #zoom{min-height:36px}
 .measure{left:10px;transform:none}
 .tabs label{padding:5px 4px;font-size:14px}
 #zoom{font-size:14px;width:73px;padding:6px 23px 6px 8px}
 .select:after{right:13px}
 #display{border-radius:15px}
 #stage{padding:55px 18px 67px}
 #stage{min-height:205px}
 .measure{bottom:11px}
}
@media(max-width:390px){
 .bar{flex-wrap:wrap}
 h1{font-size:20px}
 header .pair{gap:5px}
 header svg{width:25px}
 .well{width:23px;height:24px;margin-left:6px}
 .chip input[type=text]{font-size:14px}
 .grid{gap:8px}
}
@media(forced-colors:active){
 .tabs label:has(:checked){outline:2px solid Highlight}
 #swatch{border:1px solid}
}
</style><style id="style"></style></head>
<body><div class="board">
<header>
 <div class="pair">
 <svg width="48" height="42" viewBox="0 0 48 42" aria-hidden="true">
 <path fill="#aa3010" d="M1 22q0-5 5-6l26-4 14 2v10q0 4-5 6L20 41q-3 1-7-1l-9-5q-3-1-3-5Z"/>
 <path fill="#ed501b" d="m18 30-2 11Q12 40 4 35q-3-2-3-5v-8l13 1Z"/>
 <path fill="#ff713b" d="M2 19 29 5q3-1 6 0l9 5q5 4 0 8L19 31q-3 1-6-1l-9-5q-5-3-2-6Z"/>
 <path fill="#ff9867" d="m5 17 2-4 21-11q4-2 7 0l6 4 2 6-24 13H9Z"/>
 <path fill="#ff6329" d="M6 17 30 5l11 1 2 6v3L17 29q-2 1-6-1l-5-3Z"/>
 <path fill="#ff8956" d="M6 15 29 3q2-1 5 0l6 3q3 2 0 4L17 23q-2 1-5 0l-6-3q-4-3 0-5Z"/>
 <path fill="none" stroke="#57200b" stroke-width="2.1" d="m11 16 4 2 19-10"/>
 </svg>
 <h1>Button press</h1>
 </div>
 <div class="pair"><button class="tool" id="reset">Reset</button><button class="tool" id="save" disabled>
 <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.75" aria-hidden="true"><path d="M9 1v10m-4-4 4 4 4-4M2 11v4h14v-4"/></svg>Save ZIP</button></div>
</header>
<main>
 <div>
 <section id="display" aria-label="Button preview">
  <div class="bar">
    <fieldset id="modes" class="tabs" aria-label="Preview state">
      <label><input id="live" type="radio" name="mode" value="live" checked>Live</label>
      <label><input type="radio" name="mode" value="hover">Hover</label>
      <label><input type="radio" name="mode" value="press">Pressed</label>
      <label><input type="radio" id="off" name="mode" value="off">Disabled</label>
    </fieldset>
    <div class="scale pair"><span>Zoom</span><div class="select"><select id="zoom" aria-label="Preview zoom"><option value="1">100%</option><option value="2">200%</option><option value="3">300%</option></select></div></div>
  </div>
  <div id="stage">
    <div id="area"><div id="sample"></div></div>
    <div class="measure"><output id="dimensions" aria-label="Button size"></output></div>
  </div>
  <footer>
    <div id="available" class="rail"><label for="space">Available width</label><input type="range" min="136" max="720" value="720" id="space"><output id="width" for="space"></output></div>
    <div id="transport" class="rail" hidden><button class="tool" id="play">Replay</button>
    <input type="range" min="0" max="230" id="time" aria-label="Time in the transition"><span id="clock"></span></div>
    <span id="reduced" hidden>Reduced motion</span>
  </footer>
 </section>
 <div role="status" id="status"></div>
 </div>
 <div id="fields">
    <div><label><span class="caption">Label</span><input id="label" aria-describedby="split" placeholder="Enter an action" class="entry" maxlength="80" autocomplete="off"></label>
      <small id="split" role="status" hidden>A word breaks here. Shorten the label or give it more room.</small></div>
    <fieldset class="tabs" aria-label="Action type">
     <label><input type="radio" name="type" id="command" checked>Button</label>
     <label><input type="radio" name="type" id="link">Link</label>
    </fieldset>
    <label id="destination" class="span" hidden><span class="caption">Destination</span><input id="href" class="entry" type="text" placeholder="#booking" maxlength="512" autocomplete="off"></label>
    <div class="span">
     <label class="caption" for="shape">Shape</label>
     <div class="pair"><div class="select"><select id="shape"><option value="">Auto</option></select></div>
     <button id="next" class="tool">Try another</button></div>
    </div>
    <div class="span">
     <div class="grid">
      <div><label class="caption" for="color">Button</label><div class="chip"><div class="well"><input id="colorWell" aria-label="Button color" type="color"></div><input id="color" maxlength="7" spellcheck="false" type="text" autocomplete="off"></div></div>
      <div><label class="caption" for="paper">Background</label><div class="chip"><div class="well"><input id="paperWell" aria-label="Page color" type="color"></div><input id="paper" maxlength="7" spellcheck="false" type="text" autocomplete="off"></div></div>
     </div>
     <div class="ratio"><div class="pair"><span id="swatch"></span><span id="labelColor"></span></div><span id="ratio"></span></div>
     <p id="adjusted"></p>
    </div>
    <p id="error" class="span" role="alert"></p>
    <details class="span" id="extras">
      <summary>HTML and class name</summary>
      <code id="snippet"></code>
      <label>Class suffix<input class="entry" placeholder="Optional" id="suffix" maxlength="31" autocomplete="off"></label>
      <small>Use a different suffix for each design. The ZIP includes the HTML and CSS. Connect the action in your project.</small>
    </details>
 </div>
</main>
</div><script>${script}</script>
</body></html>
`;
}
