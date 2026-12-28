// A static offline document. Add only known HTML and a single script
// block whose exact bytes are hashed by editorHead().
export function page(head,script){
  const step=(id,label,min,max,interval=1)=>
    '<label class="row"><span>'+label+'</span><output id="'+id+'-out" for="'+id+'"></output>'+
    '<input type="range" id="'+id+'" min="'+min+'" max="'+max+'" step="'+interval+'"></label>'
  const choose=(id,label)=>'<label class="file">'+label+
    '<input id="'+id+'" type="file" accept="image/png,image/webp,image/jpeg,image/avif"></label>'
  const names=['Top left','Top right','Bottom right','Bottom left']
  return head+`
<title>Decal · Taste Skill</title>
<style>
*{box-sizing:border-box}
:root{color:#1b1b1c;background:#fff;--edge:#dbdbda;--soft:#ededea;--tag:#2843d5;color-scheme:light;font:500 100%/1.26 system-ui,sans-serif}
body,fieldset,p,h1{margin:0}
[hidden]{display:none!important}
button,label.file,select,input{font:inherit;color:inherit;min-width:0;cursor:pointer;touch-action:manipulation;accent-color:var(--tag);letter-spacing:-.02em}
button,label.file,select,input:not([type=range],[type=file]){min-height:42px;padding:.62em .91em;line-height:1.04;background:white;border-radius:9px;border:1px solid var(--edge)}
button,label.file{text-align:center;font-weight:625}
input[type=text]{cursor:text}
label.file{position:relative;display:grid;place-items:center;overflow:hidden}
label.file input{position:absolute;inset:0;width:100%;height:100%;opacity:0}
button:hover:enabled,label.file:hover{background:#e8eaff;color:#1b32b1;border-color:#c5cbf1}
button:active:enabled{transform:translateY(1px)}
button:disabled,.inactive{opacity:.54;cursor:default}
.primary,button[aria-pressed=true]{color:white;background:#1b1b1c;border-color:#1b1b1c}
.primary:hover:enabled,button[aria-pressed=true]:hover:enabled{color:white;background:var(--tag);border-color:var(--tag)}
:focus-visible,label.file:focus-within{outline:2px solid white;outline-offset:1px;box-shadow:0 0 0 5px var(--tag)}
main{display:grid;grid-template-columns:minmax(0,1fr) clamp(24.25rem,29vw,30rem)}
main>*{min-width:0}
.stage{display:grid;position:sticky;align-self:start;top:0;grid-template-rows:auto minmax(0,1fr) auto;min-height:28rem;height:100vh;height:100dvh;background:#e8e8e5}
header,.meta{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:.8rem;padding:clamp(1rem,2.1vw,2.55rem)}
h1{font-size:clamp(1.9rem,3vw,2.8rem);letter-spacing:-.066em;font-weight:715;line-height:1}
.meta{font-size:.93rem;color:#414144}
.meta p{max-width:48ch}
.status{color:#3f4253;min-height:1.25em;font-size:.94rem;overflow-wrap:anywhere}
.status.error{color:#9e291c}
#space{display:grid;place-items:center;min-height:0;min-width:0;margin:20px;position:relative}
#blank{display:grid;place-items:center;text-align:center;gap:1.25rem;width:min(95%,29rem);padding:clamp(1rem,6vw,5rem) 1rem;border:1px dashed #aaa9a8;border-radius:1rem}
#surface{position:absolute;isolation:isolate;box-shadow:0 12px 35px -16px #0005;background:conic-gradient(#ededec 25%,#fff 0 50%,#ededec 0 75%,#fff 0) 0 0/24px 24px}
#surface[data-ground=paper]{background:white}
#surface[data-ground=dark]{background:#161617}
#surface>canvas,#surface>svg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
#surface>svg{overflow:visible}
#surface polygon{fill:none;stroke-width:1.5;stroke:#252628;vector-effect:non-scaling-stroke}
#surface polygon+polygon{stroke:white;stroke-dasharray:6 6}
#surface .knob{cursor:grab;position:absolute;display:grid;place-items:center;margin:-20px 0 0 -20px;border:0;padding:0;width:40px;height:40px;min-height:0;touch-action:none;background:transparent;border-radius:50%;transform:none}
#surface .knob:after{content:"";width:13px;height:13px;border-radius:50%;background:#fff;border:3px solid var(--tag);box-shadow:0 0 0 1px #fff,0 1px 5px #0005}
#surface .knob:hover:after,#surface .knob:active:after{background:var(--tag)}
#surface .knob:active{cursor:grabbing}
#surface[data-edit=no] :is(button,svg){display:none}
aside{display:flex;flex-direction:column;gap:1.5rem;padding:clamp(1.12rem,2vw,2.35rem)}
aside>*{min-width:0}
fieldset{border:0;min-width:0;padding:0}
legend{font-weight:680;letter-spacing:-.036em;font-size:1.16rem;padding:0;margin-bottom:.62em;max-width:100%}
.flex{display:flex;gap:.42rem;flex-wrap:wrap}
.flex>*{flex:1 1 5em}
header .flex{max-width:100%}header .flex>*{flex:1 1 auto}
.stack,.saves{display:grid;grid-template-columns:minmax(0,1fr);gap:.66rem}
.stack>*,.saves>*{min-width:0}
.saves{border-top:1px solid var(--edge);padding-top:1.15rem}
label.row{display:grid;align-items:center;grid-template-columns:minmax(0,1fr) auto;gap:.13em .6em;min-width:0}
label.row span{letter-spacing:-.02em}
label.row output{font-variant-numeric:tabular-nums;color:#4f5053;font-size:.94em}
.row input[type=range]{grid-column:1/-1;width:100%;margin:0;height:1.62rem}
.line{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:.56em .7em}
.line>input:not([type=checkbox]){flex:1 1 6rem;max-width:100%}
.line>input[type=color]{height:42px;max-width:6rem;padding:.2rem}
.check{display:flex;gap:.55rem;align-items:center;cursor:pointer;min-height:2em}
.check input{min-width:1.13rem;height:1.13rem;margin:0}
input[readonly]{width:100%;font-variant-numeric:tabular-nums}
small{font-size:.9em;color:#505056}
summary{cursor:pointer;letter-spacing:-.025em}
details[open] summary{margin-bottom:1em}
aside,.meta,header{overflow-wrap:anywhere}
@media(max-width:53rem),(max-height:28rem){
  main{display:block}
  .stage{position:relative;min-height:auto;height:auto;grid-template-rows:auto auto auto}
  #space{height:clamp(205px,66vw,420px)}
  #space:has(#surface[hidden]){min-height:14rem}
  header,.meta{padding:.95rem 1rem}
  aside{gap:1.4rem}
  #surface .knob{margin:-18px 0 0 -18px;width:36px;height:36px}
}
</style></head>
<body><main>
<section class="stage" aria-label="Preview">
<header><h1>Decal</h1><div class="flex">
<button id="edit" aria-pressed="false" disabled>Corners</button>
<button id="reset" disabled>Reset</button></div></header>
<div id="space"><div id="blank">
  <p>Start with a photo of a flat surface.</p><button class="primary" id="start">Choose photo</button>
</div>
<div id="surface" hidden>
<canvas id="photo" aria-label="Base photo"></canvas><canvas id="print" aria-label="Placed artwork"></canvas>
<svg aria-hidden="true" preserveAspectRatio="none"><polygon/><polygon/></svg>
${names.map((n,i)=>'<button class="knob" aria-label="'+n+' corner" title="'+n+'" aria-describedby="hint" data-i="'+i+'"></button>').join('')}
</div></div>
<div class="meta"><p id="hint">Everything stays in this tab.</p>
<select aria-label="Preview background" id="ground"><option value="grid">Grid</option><option value="paper">White</option><option value="dark">Dark</option></select></div>
</section>
<aside aria-label="Print settings">
<fieldset><legend>Images</legend>
<div class="flex">${choose('pick','Photo')}${choose('design','Artwork')}</div></fieldset>
<fieldset id="place"><legend>Placement</legend>
<div class="stack"><div class="flex" id="modes">
<button data-key="flat">Flat</button><button data-key="ink">Ink</button><button data-key="label">Label</button>
</div>
<p id="info"></p>
<label class="line"><span>Surface ratio</span><input id="ratio" type="text" placeholder="Auto or 3:2" aria-label="Surface width to height, for example 3:2"></label>
<label class="check"><input id="fill" type="checkbox">Stretch to the corners</label>
<div id="scale" class="stack">
${step('size','Size',1,100)}${step('x','Across',0,100)}${step('y','Down',0,100)}${step('tilt','Tilt',-180,180)}
</div></div>
</fieldset>
<fieldset id="curl" hidden><legend>Paper</legend><div class="stack">
<label class="line">Edge color<input type="color" id="edge"></label>
${step('border','Border',0,25,.1)}
<label class="check"><input id="open" type="checkbox">Keep holes open</label>
${step('direction','Roll angle',-180,180)}${step('radius','Bend radius',1.2,40,.1)}
${step('progress','Preview only',0,100)}
</div></fieldset>
<details id="more"><summary>Corners in the original photo</summary>
<div class="stack">
<label for="coords">From top left, clockwise</label>
<input type="text" id="coords" aria-describedby="units" disabled>
<small id="units">Drag a corner or enter four x,y pairs.</small>
<button id="center" disabled>Center the surface</button>
<label for="mount">Fitted artwork for mount.mjs</label>
<input readonly id="mount" type="text" aria-label="Artwork corners">
</div>
</details>
<div class="saves">
<p role="status" id="status" class="status"></p>
<div class="flex"><button id="still" class="primary" disabled>Save PNG</button><button id="code" disabled>React + JS</button></div>
<button id="label" disabled>Save artwork</button>
<small>The PNG shows the finished print. Keep this editor private. It can contain the original images.</small>
</div>
</aside>
</main><script>${script}</script></body></html>`
}

// Functions embedded by the build. They run in the same scope as
// the projection and encoding methods, with no external resources.
export function mount(input,first,second,kit){
  const element=id=>document.getElementById(id)
  const surface=element('surface'),space=element('space'),canvas=element('print')
  const near=element('status'),plane=element('photo')
  const corners=[...surface.querySelectorAll('button')]
  const modes=[...document.querySelectorAll('[data-key]')]
  const steps=['x','y','size','tilt','border','direction','radius','progress']
  const degrees=k=>k==='tilt'||k==='direction'
  const ratio=n=>Number(n.toFixed(4))
  const list=pins=>pins?.flat().map(ratio).join(',')||''
  const driver=proof(canvas)
  const status=(msg='',warning=false)=>{
    near.classList.toggle('error',warning)
    near.textContent=msg
  }
  let state=prepare(input),photo,art,layer,raf=0,timer,pins=true,amount=1,hold,exporting=false
  const serial=[0,0],busy=[false,false]
  let fault=''
  const working=()=>busy[0]||busy[1]
  function controls(){
    for(const id of ['edit','reset','center','coords'])element(id).disabled=!photo||working()
    for(const id of ['still','code','label'])element(id).disabled=!!fault||!photo||!layer||working()||exporting
    surface.setAttribute('aria-busy',String(working()))
  }
  function display(){
    const show=pins&&photo
    surface.dataset.edit=show?'yes':'no'
    element('edit').setAttribute('aria-pressed',String(!!show))
    element('hint').textContent=!photo?'Everything stays in this tab.':show?
      'Drag the corners. Arrow keys move one pixel, Shift moves ten.':
      photo.w+' × '+photo.h+' px'
    if(!photo)return
    const scale=Math.min(space.clientWidth/photo.w,space.clientHeight/photo.h)
    surface.style.width=photo.w*scale+'px'
    surface.style.height=photo.h*scale+'px'
    const box=frameFor(photo,state)
    surface.querySelector('svg').setAttribute('viewBox','0 0 '+box.w+' '+box.h)
    for(const polygon of surface.querySelectorAll('polygon'))polygon.setAttribute('points',list(box.pins))
    corners.forEach((corner,i)=>{
      const [x,y]=box.pins[i]
      corner.style.left=x*100/box.w+'%'
      corner.style.top=y*100/box.h+'%'
      corner.setAttribute('aria-description',Math.round(x)+', '+Math.round(y)+' pixels')
    })
    if(document.activeElement!==element('coords'))element('coords').value=list(box.pins)
  }
  function refresh(){
    for(const b of modes)b.setAttribute('aria-pressed',String(b.dataset.key===state.mode))
    element('info').textContent={
      flat:'Cover a panel with a print.',
      ink:'Let a light surface show through the ink.',
      label:'Cut around transparent artwork. Roll it onto the photo.'
    }[state.mode]
    element('curl').hidden=state.mode!=='label'
    element('scale').hidden=state.fill
    element('ratio').disabled=state.fill
    element('ratio').value=state.ratio?String(ratio(state.ratio)):''
    for(const name of ['open','fill'])element(name).checked=state[name]
    element('edge').value=state.edge
    for(const name of steps){
      const value=name==='progress'?amount:state[name]
      const n=ratio(value*(degrees(name)?1:100))
      element(name).value=n
      element(name+'-out').value=n+(degrees(name)?'°':'%')
    }
    element('label').textContent=state.mode==='label'?'Save label PNG':'Save artwork'
    display()
    controls()
  }
  function problem(error){
    fault=error.message||'Try another image.'
    canvas.hidden=true
    element('mount').value=''
    controls()
    status(fault,true)
  }
  function preview(full){
    if(!photo||!layer)return
    const spec=frameFor(photo,state)
    try{
      const k=Math.min(devicePixelRatio||1,(full?2100:driver.accelerated?1340:500)/
                        Math.max(1,surface.clientWidth,surface.clientHeight))
      driver.draw(spec,Math.max(2,Math.round(surface.clientWidth*k)),Math.max(2,Math.round(surface.clientHeight*k)),amount)
      const frame=placement(spec,layer.width,layer.height)
      element('mount').value=list(frame.corners)
      canvas.style.mixBlendMode=state.mode==='ink'?'multiply':'normal'
      canvas.hidden=false
      if(fault)status()
      fault=''
      controls()
    }catch(error){problem(error)}
  }
  function queue(){
    if(!raf)raf=requestAnimationFrame(()=>{raf=0;preview(false)})
    clearTimeout(timer)
    timer=setTimeout(()=>preview(true),160)
  }
  function update(recut=false){
    clearTimeout(timer)
    if(recut&&art){
      try{
        layer=pixels(art,state)
        driver.upload(layer)
        fault=''
      }catch(error){layer=undefined;problem(error)}
    }
    refresh()
    queue()
  }
  function move(i,x,y){
    if(!photo)return
    const {w,h,pins}=frameFor(photo,state)
    const next=pins.map((q,j)=>i===j?[ratio(Math.max(0,Math.min(w,x))),ratio(Math.max(0,Math.min(h,y)))]:q)
    try{quad(w,h,next)}catch{return}
    state.pins=next
    display()
    queue()
  }
  for(const [i,b] of corners.entries()){
    b.onpointerdown=e=>{
      if(!photo||e.button!==0||hold)return
      b.setPointerCapture(e.pointerId)
      const r=surface.getBoundingClientRect()
      const [x,y]=frameFor(photo,state).pins[i]
      hold={id:e.pointerId,x:x-(e.clientX-r.left)*photo.w/r.width,y:y-(e.clientY-r.top)*photo.h/r.height}
    }
    b.onpointermove=e=>{
      if(!hold||hold.id!==e.pointerId)return
      const r=surface.getBoundingClientRect()
      move(i,hold.x+(e.clientX-r.left)*photo.w/r.width,hold.y+(e.clientY-r.top)*photo.h/r.height)
    }
    b.onlostpointercapture=()=>{hold=undefined}
    b.onkeydown=e=>{
      const arrow={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key]
      if(!photo||!arrow)return
      e.preventDefault()
      const [x,y]=frameFor(photo,state).pins[i],k=e.shiftKey?10:1
      move(i,x+arrow[0]*k,y+arrow[1]*k)
    }
  }
  element('mount').onfocus=e=>e.target.select()
  element('edit').onclick=()=>{pins=!pins;display()}
  element('ground').onchange=e=>{surface.dataset.ground=e.target.value}
  element('center').onclick=()=>{delete state.pins;pins=true;update()}
  element('coords').onchange=e=>{
    if(!photo)return
    const n=e.target.value.split(',').map(s=>s.trim()===''?NaN:Number(s))
    try{
      if(n.length!==8)throw Error('Use four x,y pairs.')
      const p=[0,2,4,6].map(i=>n.slice(i,i+2))
      quad(photo.w,photo.h,p)
      state.pins=p
      pins=true
      status()
      update()
    }catch(error){
      e.target.value=list(frameFor(photo,state).pins)
      status(error.message,true)
    }
  }
  element('reset').onclick=()=>{
    state=prepare(input)
    if(photo!==initialPhoto)delete state.pins
    amount=1
    pins=true
    status()
    update(true)
  }
  for(const k of ['open','fill'])element(k).onchange=e=>{state[k]=e.target.checked;update(k==='open')}
  element('edge').onchange=e=>{state.edge=e.target.value;update(true)}
  element('ratio').onchange=e=>{
    const v=e.target.value.trim()
    if(!v){delete state.ratio;update();return}
    const n=v.split(':').map(Number)
    try{
      if(!n.every(x=>Number.isFinite(x)&&x>0)||n.length>2)throw Error('Enter two positive lengths, such as 3:2.')
      state=prepare({...state,ratio:n[0]/(n[1]??1)})
      status()
      update()
    }catch(error){refresh();status(error.message,true)}
  }
  for(const name of steps){
    element(name).oninput=e=>{
      const n=Number(e.target.value)/(degrees(name)?1:100)
      if(name==='progress')amount=n
      else state[name]=n
      update(name==='border')
    }
  }
  for(const b of modes)b.onclick=()=>{
    amount=1
    state.mode=b.dataset.key
    update(true)
  }
  let initialPhoto
  const warnings=['','']
  async function change(index,src,original=false){
    const stamp=++serial[index]
    busy[index]=true
    warnings[index]=''
    controls()
    status('Reading image…')
    let url
    try{
      if(src instanceof File){
        const mime=src.type.split('/')[1]
        if(!src.size||src.size>12*2**20||!isStill(new Uint8Array(await src.slice(0,20).arrayBuffer()),mime))
          throw Error('Use a JPG, WebP, PNG or AVIF up to 12 MiB.')
        src=url=URL.createObjectURL(src)
      }
      const pic=await pictureOf(src,index?1800:state.max)
      if(stamp!==serial[index])return
      if(index===0){
        if(original&&input.pins)quad(pic.w,pic.h,input.pins)
        photo=pic
        if(original)initialPhoto=pic
        else delete state.pins
        pins=!original||!input.pins
        element('blank').hidden=true
        surface.hidden=false
        plane.width=photo.canvas.width
        plane.height=photo.canvas.height
        plane.getContext('2d').drawImage(photo.canvas,0,0)
      }else art=pic
      update(index===1)
    }catch(error){if(stamp===serial[index])warnings[index]=error.message}
    finally{
      if(url)URL.revokeObjectURL(url)
      if(stamp===serial[index]){
        busy[index]=false
        controls()
        if(!working()){
          const issue=warnings.filter(Boolean).join(' ')||fault
          status(issue||(!photo?'Choose a photo.':!art?'Choose artwork.':''),!!issue)
        }
      }
    }
  }
  element('start').onclick=()=>element('pick').click()
  for(const [index,name] of ['pick','design'].entries()){
    element(name).onchange=e=>{
      const file=e.target.files[0]
      e.target.value=''
      if(file)change(index,file)
    }
  }
  function save(blob,name){
    const a=document.createElement('a')
    a.href=URL.createObjectURL(blob)
    a.download=name
    document.body.append(a)
    a.click()
    a.remove()
    setTimeout(()=>URL.revokeObjectURL(a.href),60000)
  }
  for(const key of ['still','code','label'])element(key).onclick=async()=>{
    if(exporting||!photo||!layer)return
    exporting=true
    controls()
    const source=photo,imprint=layer,options=prepare(state)
    status('Preparing download…')
    try{
      if(key==='code'){
        const data=proofOf(source,imprint,options,false)
        save(bundle(printKit(data,kit)),'decal.zip')
      }else{
        const result=key==='still'?together(source,imprint,options):inkCanvas(imprint)
        const blob=await new Promise(r=>result.toBlob(r,'image/png'))
        if(!blob)throw Error('Use a smaller artwork.')
        save(blob,key==='label'?'decal.png':'still.png')
      }
      status('Download requested.')
    }catch(error){status(error.message,true)}
    finally{exporting=false;controls()}
  }
  const resize=()=>{display();queue()}
  if('ResizeObserver' in window)new ResizeObserver(resize).observe(space)
  else window.addEventListener('resize',resize)
  refresh()
  if(first)change(0,first,true)
  if(second)change(1,second,true)
}
