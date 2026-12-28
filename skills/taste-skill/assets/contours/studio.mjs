export function page(hash,script){
 return `<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'sha256-${hash}'; style-src 'unsafe-inline'; font-src blob:; img-src blob:; base-uri 'none'; form-action 'none'">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Letter contours</title>
<style>
*{box-sizing:border-box}
body{margin:0;color:#171514;background:#f7f6f1;font:16px/1.35 system-ui,sans-serif;--g:clamp(16px,2.1vw,48px)}
h1,p,fieldset{margin:0}
h1{font-size:clamp(24px,2.3vw,34px);line-height:1;letter-spacing:-.05em}
main{display:grid;grid-template-columns:minmax(0,1fr) clamp(315px,26vw,438px);min-height:100svh}
button,label,summary,input,select{cursor:pointer}
button,input,select{font:inherit;color:inherit;min-width:0}
button,select,input:not([type=range],[type=file],[type=color]){border:1px solid #b7b7ac;background:#fffefa;padding:.55em .75em;min-height:44px;border-radius:6px;max-width:100%}
button{font-weight:550}
button:not(:disabled):hover{background:#e8e5da}
button:not(:disabled):active{transform:translateY(1px)}
button:disabled,label:has(:disabled){opacity:.5;cursor:default}
:focus-visible{outline:3px solid #462dff;outline-offset:3px}
#motion{min-width:7rem;background:#1a1918;color:white;border:0}
#motion:hover{background:#30302d}
#frame{align-self:start;position:sticky;top:0;display:grid;grid-template-rows:auto minmax(0,1fr) auto;gap:var(--g);height:100svh;padding:var(--g);min-height:26rem}
header,.exports,.pair,.playback{display:flex;align-items:center;gap:.55rem;flex-wrap:wrap}
header{justify-content:space-between}
#display{display:grid;align-content:center;min-height:0;position:relative;overflow:hidden}
canvas{display:block;width:100%;height:100%;position:absolute;inset:0;object-fit:contain}
.playback input{flex:1}
aside{background:white;padding:var(--g);display:grid;align-content:start;gap:1.55rem}
legend{font-size:1.18rem;letter-spacing:-.035em;font-weight:650;margin-bottom:.6rem;padding:0}
fieldset{border:0;padding:0;min-width:0;display:grid;gap:.75rem}
label{display:grid;gap:.25rem;font-size:.925rem;font-weight:530;min-width:0}
.pair{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:1rem}
.color{display:grid;grid-template-columns:repeat(4,1fr);gap:.68rem}
input[type=color]{border:1px solid #ccc9c0;border-radius:6px;padding:.18rem;width:100%;height:44px;background:white}
input[type=range]{accent-color:#272421;min-height:27px;margin:0;width:100%}
input[type=file]{font-size:.875rem;width:100%}input:disabled{cursor:default}
input::file-selector-button{border:0;background:#edede8;padding:.5rem .76rem;font-weight:600;cursor:pointer;border-radius:6px}
#word{font-size:1.5rem;font-weight:550;letter-spacing:-.02em;cursor:text}
#notice{font-size:.9rem;color:#484540;min-height:2.6em}
#notice[data-error]{color:#a1161c}
small{font-size:.86rem;color:#585550;display:block}
pre{font:13px/1.5 ui-monospace,monospace;white-space:pre-wrap;overflow-wrap:anywhere;user-select:all;max-width:100%}
details{min-width:0}
summary{font-weight:600}
details small{margin-top:.7rem}
@media(max-width:850px){
 main{display:block}
 #frame{height:auto;min-height:0;position:relative}
 #display{height:clamp(11rem,52vw,22rem)}
 aside{grid-template-columns:repeat(auto-fit,minmax(min(100%,276px),1fr))}
 h1{width:100%;margin-bottom:.55rem}
 .exports{width:100%}
 .exports button{flex:1;font-size:.9rem}
 details{grid-column:1/-1}
}
</style></head>
<body><main>
<section id="frame" aria-label="Lettering preview">
<header><h1>Letter contours</h1>
<div class="exports">
<button id="svg" disabled>Save SVG</button>
<button id="png" disabled>Save PNG</button>
<button id="json" disabled>Outlines</button>
</div></header>
<div id="display"><canvas id="art" width="1800" height="900" aria-label="Word preview"></canvas></div>
<div class="playback"><button id="motion" disabled>Play</button>
<input id="phase" aria-label="Progress" type="range" min="0" max="1" step=".001" value=".34"></div>
</section>
<aside aria-label="Controls">
<fieldset><legend>Type</legend>
<label>Word<input type="text" id="word" maxlength="40" value="Sound" spellcheck="false"></label>
<div class="pair">
<label>Typeface<select id="family"><option value="Arial, sans-serif">Sans</option><option value="Georgia, serif">Serif</option><option value="monospace">Mono</option></select></label>
<label>Weight<input type="range" id="weight" min="100" step="10" max="900" value="700"></label>
</div>
<label>Use a local font<input type="file" id="local" accept=".woff2,font/woff2"></label>
<small>Use a WOFF2 you have rights to. The font stays on your device.</small>
<div class="pair">
<label>Tracking<input type="range" id="tracking" min="-.09" max=".16" step=".005" value="-.05"></label>
<label>Contours<input type="range" id="steps" min="3" max="36" step="1" value="18"></label>
</div>
<div class="pair">
<label>Spread<input type="range" id="reach" min=".05" max=".85" step=".01" value=".43"></label>
<label>Spacing<input type="range" id="spacing" min=".7" max="2" step=".01" value="1.1"></label>
</div>
</fieldset>
<fieldset><legend>Form</legend>
<div class="pair">
<label>Movement<select id="style"></select></label>
<label>Line width<input type="range" id="lineWeight" min=".3" max="3.5" step=".05" value="1"></label>
</div>
<div class="pair">
<label>Depth<input type="range" id="depth" min="0" max="1.35" step=".01" value="1.1"></label>
<label>Lean<input type="range" id="turn" min="-1" max="1" step=".01" value="0"></label>
</div>
<div class="color">
<label>Face<input type="color" id="face" value="#181522"></label>
<label>Side<input type="color" id="side" value="#443bf4"></label>
<label>Line<input type="color" id="line" value="#f7f6f1"></label>
<label>Paper<input type="color" id="paper" value="#f7f6f1"></label>
</div>
<small>Paper is for preview. Both image formats have a transparent background.</small>
</fieldset>
<p role="status" id="notice"></p>
<details><summary>Use the motion on a site</summary>
<small>Save Outlines beside contour.mjs. Import the JSON in your app or serve both from your own site. Draw on a decorative canvas. Keep a readable heading in the page.</small>
<pre id="code"></pre>
<small>Drive frame with a control or scroll progress from 0 to 1. Hold a static frame for reduced motion.</small>
</details>
</aside>
</main><script>${script}</script></body></html>`
}

// Serialized into the offline page together with contour.mjs.
export function edit(start){
  const el=id=>document.getElementById(id)
  const value=id=>el(id).value
  const numbers=list=>Object.fromEntries(list.split(' ').map(id=>[id,el(id).valueAsNumber]))
  const msg=(text,bad=false)=>{
    el('notice').textContent=text
    el('notice').toggleAttribute('data-error',bad)
  }
  const canvas=el('art')
  const ctx=canvas.getContext('2d')
  const rate=el('phase')
  const move=el('motion')
  let set,art,timer,running=false,job,stamp,font,pending=0
  for(const name of styles)el('style').add(new Option(name[0].toUpperCase()+name.slice(1),name))
  el('style').value=start
  function ready(ok){
    for(const key of ['motion','svg','png','json'])el(key).disabled=!ok
  }
  // Open outlines have no side fill. Keep their ink separate from the
  // thin dividing lines on solid forms, which often match the paper.
  let hollow,divider,outline
  function adapt(){
    const next=['wake','twist'].includes(value('style'))
    if(next===hollow)return
    if(hollow===true)outline=value('line')
    else divider=value('line')
    hollow=next
    el('side').disabled=hollow
    el('line').value=hollow?(outline??(value('side')===value('paper')?value('face'):value('side'))):divider
  }
  function options(){
    return {style:value('style'),face:value('face'),line:value('line'),side:value('side'),
      ...numbers('phase turn lineWeight depth'),width:canvas.width,height:canvas.height}
  }
  function draw(){
    el('display').style.backgroundColor=value('paper')
    if(!art)return
    const opt=options()
    const phase=rate.valueAsNumber
    ctx.clearRect(0,0,canvas.width,canvas.height)
    paint(ctx,art,{...opt,turn:opt.turn+.52*Math.sin(phase*Math.PI*2)})
  }
  function code(){
    el('code').textContent=[
      "import { plate, paint } from './contour.mjs'",
      "const data = await fetch('./outlines.json').then(r => r.json())",
      'const art = plate(data.set)',
      "const c = document.querySelector('canvas[data-contours]')",
      "const g = c.getContext('2d')",
      'c.width = data.options.width',
      'c.height = data.options.height',
      'function frame(phase){',
      '  const turn = data.options.turn + .52 * Math.sin(phase * Math.PI * 2)',
      '  g.clearRect(0,0,c.width,c.height)',
      '  paint(g,art,{...data.options,turn,phase})',
      '}',
      'frame(data.options.phase)'
    ].join('\n')
  }
  function stop(){
    cancelAnimationFrame(job)
    move.textContent='Play'
    running=false
  }
  function tick(at){
    if(!running)return
    if(stamp!==undefined)rate.value=((rate.valueAsNumber+Math.min(90,at-stamp)/4400)%1).toFixed(3)
    stamp=at
    draw()
    job=requestAnimationFrame(tick)
  }
  move.onclick=()=>{
    if(running){stop();return}
    running=true
    move.textContent='Pause'
    stamp=undefined
    job=requestAnimationFrame(tick)
  }
  rate.oninput=()=>{stop();draw()}
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()})
  function compile(){
    set=art=null
    ctx.clearRect(0,0,canvas.width,canvas.height)
    const word=value('word').trim()
    canvas.setAttribute('aria-label',word||'Word preview')
    if(!word){msg('Enter a word.');return}
    try{
      const opt={family:value('family'),...numbers('steps weight tracking reach spacing')}
      set=lettering(word,opt)
      art=plate(set)
      draw()
      ready(true)
      msg('Outlines include the shapes and settings for motion. No font file is embedded.')
    }catch(error){msg(error.message,true)}
  }
  function reset(){
    clearTimeout(timer)
    stop()
    ready(false)
    msg('Preparing outlines…')
    timer=setTimeout(compile,210)
  }
  for(const id of ['word','family','steps','weight','reach','tracking','spacing'])el(id).oninput=reset
  for(const id of ['face','line','side','paper','turn','depth','lineWeight'])el(id).oninput=draw
  el('style').oninput=()=>{adapt();draw()}
  el('local').onchange=async e=>{
    const f=e.target.files[0]
    if(!f)return
    e.target.value=''
    const token=++pending
    try{
      if(f.size>4000000||!f.name.toLowerCase().endsWith('.woff2'))throw Error()
      const bytes=await f.arrayBuffer()
      if(new DataView(bytes).getUint32(0)!==0x774f4632)throw Error()
      const face=await new FontFace('LocalContour',bytes,{weight:'1 1000'}).load()
      if(token!==pending)return
      if(font)document.fonts.delete(font)
      document.fonts.add(face)
      font=face
      const menu=el('family')
      const pick=menu.options[3]||new Option(f.name,'LocalContour')
      if(menu.options.length===3)menu.add(pick)
      pick.text=f.name
      menu.value=pick.value
      reset()
    }catch{
      if(token===pending)msg('Could not load that font. Choose a valid WOFF2 under 4 MB.',true)
    }
  }
  function save(blob,name){
    if(!blob){msg('Export failed.',true);return}
    const link=document.createElement('a')
    link.download=name
    const url=link.href=URL.createObjectURL(blob)
    link.click()
    setTimeout(()=>URL.revokeObjectURL(url),12000)
  }
  el('svg').onclick=()=>{
    stop()
    const opt=options()
    opt.turn+=.52*Math.sin(opt.phase*Math.PI*2)
    save(new Blob([printSVG(set,opt)],{type:'image/svg+xml'}),'contours.svg')
  }
  el('png').onclick=()=>{
    stop()
    canvas.toBlob(b=>save(b,'contours.png'))
  }
  el('json').onclick=()=>{
    stop()
    save(new Blob([JSON.stringify({set,options:options()})],{type:'application/json'}),'outlines.json')
  }
  code()
  adapt()
  compile()
}
