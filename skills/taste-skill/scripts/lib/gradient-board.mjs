// Render in the tab without network, clipboard or project access. On export
// regenerate the exact field at its target size. Preview labels stay in HTML.
import { createHash } from 'node:crypto';

function run(initial, sizes, forms, positions, paint, focusPoint, surfaceCSS) {
  const el = id => document.getElementById(id);
  const title = s => s[0].toUpperCase()+s.slice(1).replace('-', ' ');
  const button = (text, fn) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = text;
    b.addEventListener('click', fn);
    return b;
  };
  const views = ['wide','phone'];
  let recipe, last = '', frame = 0, settle, working = false;
  const draw = (canvas,o,w,h) => {
    const { bytes, safe } = paint(o,w,h);
    canvas.width=w; canvas.height=h;
    canvas.getContext('2d').putImageData(new ImageData(bytes,w,h),0,0);
    return safe;
  };
  function availability() {
    const valid=new Set(recipe.colors).size>1;
    const button=el('export'), status=el('status');
    button.disabled=working||!valid;
    button.setAttribute('aria-busy',String(working));
    if(!working) {
      if(!valid)status.textContent='Pick two different colors.';
      else if(status.textContent.startsWith('Pick'))status.textContent='';
    }
    return valid;
  }
  function render(fast) {
    const { shape, at, ink, angle, grain, colors, seed } = recipe;
    const auto = !recipe.focus;
    const [x,y] = focusPoint(recipe, false);
    for(const [name,value] of Object.entries({at,ink,angle,grain,x,y})) el(name).value=value;
    for(const [name,value] of Object.entries({angle:angle+'°',grain,x:x+'%',y:y+'%'})) el(name+'-value').textContent=value;
    el('ink').disabled=el('outline').disabled=el('sample').disabled=at==='none';
    el('follow').checked=auto;
    el('seed').textContent='Seed '+seed;
    el('current').textContent=title(shape);
    const css = surfaceCSS(recipe);
    const valid = availability();
    if(el('css').value!==css)el('css').value=css;
    const focus = auto ? '' : ' --focus '+[x,y].join(',');
    const place = at==='none' ? '' : ' --at '+at+(ink==='auto'?'':' --ink '+ink);
    el('recipe').value=!valid?'Use at least two colors.':'node "<skill>/scripts/gradient.mjs" '+colors.join(',')+' --shape '+shape+
      ' --seed '+seed+' --angle '+angle+focus+place+(grain?' --grain '+grain:'')+(sizes.wide[0]>1440?' --large':'');
    const key=[colors.join(','),angle,seed].join('.');
    for (const [i,b] of [...el('shapes').children].entries()) {
      b.setAttribute('aria-pressed',String(forms[i]===shape));
      if (!fast && key!==last)
        draw(b.firstElementChild,{ ...recipe, at:'none', focus:null, shape:forms[i], grain:0 },176,104);
    }
    if (!fast) last=key;
    for (const [i,view] of views.entries()) {
      const canvas=el(view), wrap=canvas.parentElement, patch=canvas.nextElementSibling;
      const [width,height]=sizes[view];
      const factor=Math.min(1,(fast?[416,145]:[1176,389])[i]/width);
      const safe=draw(canvas,recipe,Math.round(width*factor),Math.round(height*factor));
      canvas.setAttribute('aria-label',title(shape)+' gradient, '+view+'. Drag or use the position controls.');
      wrap.style.aspectRatio=width+'/'+height;
      el(view+'-size').textContent=width+' × '+height;
      patch.hidden=!safe;
      el('ratio').textContent=safe ? safe.contrast+':1 inside the text area' : 'No reserved text area';
      if(safe){
        const [l,t,r,b]=safe.rect;
        patch.style.cssText='left:'+l+'%;top:'+t+'%;width:'+(r-l)+'%;height:'+(b-t)+'%;color:'+safe.ink;
        patch.classList.toggle('outline',el('outline').checked);
        patch.textContent=el('sample').value;
        const align=at.split('-')[1];
        patch.style.textAlign=align;
        patch.style.alignItems=at.startsWith('high')?'start':at.startsWith('low')?'end':'center';
        patch.style.fontSize= (i?11:5.7)+'cqw';
        let size=i?11:5.7;
        while(size>2 && (patch.scrollHeight>patch.clientHeight+1||patch.scrollWidth>patch.clientWidth+1))
          patch.style.fontSize=(size-=.5)+'cqw';
      }
    }
  }
  function update(fast=false) {
    clearTimeout(settle);
    cancelAnimationFrame(frame);
    frame=requestAnimationFrame(()=>render(fast));
    if(fast) settle=setTimeout(()=>update(),160);
  }
  function palette() {
    el('colors').replaceChildren(...recipe.colors.map((c,i)=>{
      const input=document.createElement('input');
      input.type='color'; input.value='#'+c;
      input.setAttribute('aria-label','Color '+(i+1));
      input.oninput=()=>{
        recipe.colors[i]=input.value.slice(1); el('color-list').value=recipe.colors.join(', ');
        el('color-list').setCustomValidity(''); update(true);
      };
      return input;
    }));
    el('color-list').value=recipe.colors.join(', ');
    el('color-list').setCustomValidity('');
  }
  function reset(){
    recipe={ ...initial, colors:[...initial.colors] };
    el('sample').value=''; el('outline').checked=false;
    palette(); update();
  }
  el('palette').onsubmit=e=>{
    e.preventDefault();
    const field=el('color-list');
    const next=field.value.toLowerCase().split(',').map(s=>s.trim().replace(/^#/,''));
    if(next.length<2 || next.length>6 || !next.every(c=>/^[0-9a-f]{6}$/.test(c)) || new Set(next).size<2){
      field.setCustomValidity('Enter two to six different six-digit hex colors separated by commas.');
      return field.reportValidity();
    }
    recipe.colors=next;
    palette(); update();
    el('codes').open=false;
  };
  el('color-list').oninput=e=>e.target.setCustomValidity('');
  el('reverse').onclick=()=>{recipe.colors.reverse();palette();update()};
  for (const shape of forms) {
    const b=button(title(shape),()=>{recipe.shape=shape;update()});
    const thumb=document.createElement('canvas');
    thumb.setAttribute('aria-hidden','true');
    b.prepend(thumb);
    el('shapes').append(b);
  }
  for(const id of positions) el('at').append(new Option(title(id),id));
  for (const name of ['angle','grain','x','y']) el(name).oninput=e=>{
    if(name==='x'||name==='y') recipe.focus=[+el('x').value,+el('y').value];
    else recipe[name]=+e.target.value;
    update(true);
  };
  for (const name of ['ink','at']) el(name).onchange=e=>{
    recipe[name]=e.target.value;
    if(recipe.at==='none')recipe.ink='auto';
    update();
  };
  for (const id of ['sample','outline']) el(id).oninput=()=>update();
  el('follow').onchange=e=>{
    recipe.focus=e.target.checked?null:[+el('x').value,+el('y').value];
    update();
  };
  for (const id of views){
    const canvas=el(id);
    const move=e=>{
      if(!canvas.hasPointerCapture(e.pointerId))return;
      const r=canvas.getBoundingClientRect();
      const pct=x=>Math.round(Math.max(0,Math.min(x,1))*100);
      recipe.focus=[pct((e.clientX-r.left)/r.width),pct((e.clientY-r.top)/r.height)];
      update(true);
    };
    canvas.onpointerdown=e=>{
      if(!e.isPrimary||e.button!==0)return;
      canvas.setPointerCapture(e.pointerId);move(e);
    };
    canvas.onpointermove=move;
    canvas.onpointerup=()=>update();
  }
  el('reset').onclick=reset;
  el('vary').onclick=()=>{
    recipe.seed=crypto.getRandomValues(new Uint32Array(1))[0];
    update();
  };
  function download(name,blob) {
    if(!blob)throw Error('Could not encode file.');
    const a=document.createElement('a');
    a.href=URL.createObjectURL(blob); a.download=name; a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),30000);
  }
  el('export').onclick=async () => {
    const field=el('file').value, status=el('status');
    if(working||!availability()) return;
    const focused=document.activeElement===el('export');
    working=true;
    availability();
    const current={ ...recipe, colors:[...recipe.colors] };
    status.textContent='Preparing file…';
    try {
      if(field==='css') download('surface.css',new Blob([surfaceCSS(current)],{type:'text/css'}));
      else {
        const c=document.createElement('canvas');
        await new Promise(resolve=>setTimeout(resolve,30));
        draw(c,current,...sizes[field]);
        download(field+'.png',await new Promise(resolve=>c.toBlob(resolve,'image/png')));
      }
      status.textContent='Download requested.';
    } catch { status.textContent='Export failed. Try the command below the previews.'; }
    finally {
      working=false;
      if(availability()&&focused&&document.activeElement===document.body)el('export').focus({preventScroll:true});
    }
  };
  new ResizeObserver(()=>update()).observe(el('previews'));
  reset();
}

export function editor(engine,recipe,sizes,positions) {
  const values = JSON.stringify([recipe,sizes,engine.forms,positions]).replaceAll('<','\\u003c');
  const js = (['swatches','reserve','shading','paint','focusPoint','surfaceCSS']
    .map(name=>engine[name].toString()).join('\n') +
    '\n(' + run.toString() + ')(...' + values + ',paint,focusPoint,surfaceCSS);').replace(/\r\n?/g,'\n');
  const hash = createHash('sha256').update(js).digest('base64');
  return `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'sha256-${hash}'; style-src 'unsafe-inline'; form-action 'none'; base-uri 'none'">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Gradient editor</title>
<style>
*{box-sizing:border-box}
:root{color:#1a1c1b;background:#eef0ef;font:15px/1.42 system-ui,sans-serif;--muted:#565d5c;--green:#09513d;--pad:clamp(16px,2.4vw,48px)}
body{margin:auto;max-width:2300px}
header,aside,.row,#previews,#colors,#shapes,.tools,.fields,summary{display:flex;align-items:center;gap:12px}
header{padding:16px var(--pad);background:white;justify-content:space-between}
h1,h2,p,figure{margin:0}
h1{font-size:clamp(22px,2vw,32px);line-height:1.12;letter-spacing:-.05em;font-weight:650}
h2{font-size:18px;font-weight:600;letter-spacing:-.03em}
p,details,figcaption,.muted,label,output,#status{font-size:14px;color:var(--muted)}
main{display:grid;grid-template-columns:1fr clamp(310px,24vw,380px);align-items:start}
article{min-width:0;padding:24px var(--pad) 50px}
.row{justify-content:space-between}
.tools{flex-wrap:wrap;gap:8px}
button,input,select,textarea{font:inherit;color:inherit;min-width:0;accent-color:var(--green)}
button,select,input[type=text],textarea{border-radius:7px;border:1px solid #c6cdca;background:#fff;padding:9px 13px}
button,select,label,input,summary{cursor:pointer}
input[type=text],textarea{cursor:text}
button{font-weight:550}
:focus-visible{outline:3px solid #185bd1;outline-offset:3px}
:disabled{opacity:.55;cursor:default}
.primary{color:white;background:var(--green);border-color:transparent}
.primary:enabled:active{background:#032c21;box-shadow:inset 0 2px 3px #0003}
@media(prefers-reduced-motion:no-preference){
  .primary{transition:transform 160ms cubic-bezier(.23,1,.32,1)}
  .primary:enabled:active:not(:focus-visible){transform:scale(.97);transition-duration:100ms}
}
#previews{gap:min(1.6vw,32px);align-items:start;margin:20px auto}
figure{min-width:0;flex:1.6}
figure+figure{flex:.4621}
.image{position:relative;container-type:inline-size}
canvas{display:block;width:100%;height:100%}
.image canvas{position:absolute;inset:0;touch-action:pan-y;cursor:crosshair}
.image span{position:absolute;display:grid;pointer-events:none;line-height:1;font-weight:600;letter-spacing:-.05em;overflow-wrap:anywhere;overflow:hidden}
.image span[hidden]{display:none}
.outline{outline:1.5px dashed currentColor;outline-offset:3px}
figcaption{margin-top:7px;font-size:13px;font-variant-numeric:tabular-nums}
#shapes{display:grid;grid-template-columns:repeat(8,1fr);gap:clamp(9px,1vw,22px);margin:26px 0}
#shapes button{display:grid;gap:8px;border:0;border-radius:4px;padding:0;background:transparent;font-size:14px;font-weight:500;min-width:0}
#shapes canvas{aspect-ratio:176/104;height:auto;border-radius:4px}
#shapes [aria-pressed=true]{color:var(--green);font-weight:700}
#shapes [aria-pressed=true] canvas{outline:2px solid;outline-offset:3px}
aside{background:white;border-radius:12px;margin:12px var(--pad) 32px 0;padding:22px;gap:25px;align-items:stretch;flex-direction:column;min-width:0}
section{display:grid;gap:11px;min-width:0}
#colors{gap:4px}
#colors input{height:55px;flex:1;width:1px;border:0;padding:0;border-radius:4px;background:none}
input[type=color]::-webkit-color-swatch-wrapper{padding:0}
input[type=color]::-webkit-color-swatch{border:1px solid #0002;border-radius:5px}
.link,summary{font-size:14px;border:0;background:none;color:var(--green);font-weight:600;text-align:left;padding:3px 0}
@media(hover:hover) and (pointer:fine){
  button:enabled:hover,select:enabled:hover{border-color:var(--green)}
  .primary:enabled:hover:not(:active){background:#053b2c}
  #shapes button[aria-pressed=false]:hover,.link:enabled:hover,summary:hover{text-decoration:underline;text-underline-offset:.2em}
}
#shapes button:active canvas{outline:2px solid;outline-offset:-3px}
summary{display:list-item;list-style-position:inside}
label{display:flex;align-items:center;gap:7px}
label:has(input[type=range]){display:grid;grid-template-columns:45px 1fr 43px}
input[type=range]{margin:0;width:100%}
input[type=checkbox]{margin:0;width:17px;height:17px}
input[type=text],textarea{width:100%;color:#14201f}
output{text-align:right;font-variant-numeric:tabular-nums}
textarea{display:block;font:14px/1.5 ui-monospace,monospace;resize:vertical;margin:9px 0}
#palette{margin-top:8px;display:grid;gap:9px}
.fields{align-items:flex-start}
.fields label{display:grid;flex:1}
.fields select{padding-inline:7px;color:#1a1c1b;width:100%}
.fields label:first-child{flex:1.6}
details p{max-width:67ch;margin:12px 0}
#ratio{min-height:20px}
#status{margin-top:6px;min-height:20px}
@media(min-width:1051px) and (min-height:810px){article{position:sticky;top:0}}
@media(max-width:1110px){#shapes{grid-template-columns:repeat(4,1fr);gap:15px}#previews{gap:14px}.row{flex-wrap:wrap;gap:6px}aside{padding:18px}}
@media(max-width:830px){
  main{display:block;padding:18px var(--pad) 24px}header{flex-wrap:wrap;gap:14px}
  aside{margin:20px auto 0;display:grid;grid-template-columns:1fr 1fr;gap:24px}
  aside section{align-self:start}article{display:contents}
  #previews{position:sticky;top:0;z-index:2;justify-content:center;padding-block:10px 6px;background:#eef0ef;margin:6px auto}
  figure{max-width:44svh}figure+figure{max-width:12.71svh}
  html{scroll-padding-top:min(28svh + 60px,46vw + 60px)}
  .tools{gap:6px}button,select{padding:8px}
}
@media(max-width:650px){
  aside{display:flex;margin-inline:-6px}aside section{align-self:stretch}
  #previews{gap:10px}
  #previews figure+figure figcaption{text-align:right}
  #shapes{margin:17px 0;gap:12px}#shapes button,figcaption{font-size:13px}
  .tools{width:100%}.tools select{flex:1}
  header{padding-block:12px}
}
@media(max-height:500px) and (max-width:830px){#previews{position:static}html{scroll-padding-top:0}figure,figure+figure{max-width:none}}
</style></head>
<body>
<header>
<h1>Gradient editor</h1>
<div class="tools">
<button id="reset">Reset</button>
<select aria-label="Export file" id="file"><option value="wide">Desktop PNG</option><option value="phone">Phone PNG</option><option value="css">CSS</option></select>
<button class="primary" id="export">Download</button>
</div>
</header>
<main>
<article>
<div class="row"><h2 id="current">Preview</h2><p>Drag the light or set its position with X and Y.</p></div>
<div id="previews">
<figure><div class="image"><canvas id="wide"></canvas><span></span></div><figcaption id="wide-size"></figcaption></figure>
<figure><div class="image"><canvas id="phone"></canvas><span></span></div><figcaption id="phone-size"></figcaption></figure>
</div>
<div id="shapes" role="group" aria-label="Shape"></div>
<div class="row"><p id="seed"></p><button id="vary">New variation</button></div>
<p role="status" id="status"></p>
<details><summary>Use on a page</summary>
<p>Download both PNGs and the CSS to the same folder. Link the stylesheet and give a full screen section the class <code>taste-surface</code>. Choose a text position to get the bounds in CSS. The section needs its own height.</p>
<textarea id="css" readonly rows="9" spellcheck="false" aria-label="CSS"></textarea>
<p>Set the image by section shape if it differs from the viewport. Keep text within the marked area and check the final contrast at each size. Sample words and guides stay out of the images.</p>
<p>To reproduce the files, replace &lt;skill&gt; with your installed folder. Run in a new directory to keep the first set.</p>
<textarea id="recipe" readonly rows="4" spellcheck="false" aria-label="Command"></textarea></details>
</article>
<aside aria-label="Edit the gradient">
<section><div class="row"><h2>Colors</h2><button class="link" id="reverse">Reverse</button></div>
<div id="colors"></div>
<details id="codes"><summary>Edit hex values</summary>
<form id="palette"><label for="color-list">Base to highlight, separated by commas</label>
<textarea id="color-list" rows="2" maxlength="60" spellcheck="false"></textarea><button>Apply colors</button></form></details>
</section>
<section>
<h2>Light</h2>
<label>Angle<input type="range" min="0" max="359" id="angle"><output id="angle-value" for="angle"></output></label>
<label>Grain<input type="range" min="0" max="8" id="grain"><output id="grain-value" for="grain"></output></label>
<label>X<input type="range" min="0" max="100" aria-label="Horizontal position" id="x"><output id="x-value" for="x"></output></label>
<label>Y<input type="range" min="0" max="100" aria-label="Vertical position" id="y"><output id="y-value" for="y"></output></label>
<label><input type="checkbox" id="follow">Auto position</label>
</section>
<section>
<h2>Text</h2>
<div class="fields">
<label>Position<select id="at"><option value="none">None</option></select></label>
<label>Ink<select id="ink"><option value="auto">Auto</option><option value="light">Light</option><option value="dark">Dark</option></select></label></div>
<input type="text" aria-label="Preview text" id="sample" placeholder="Preview text" maxlength="38">
<label><input type="checkbox" id="outline">Show text area</label>
<p id="ratio"></p>
</section></aside>
</main><script>${js}</script></body></html>`;
}
