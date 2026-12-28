// The controls change the same object that is downloaded. The letters
// or silhouette are local. File selection never submits a form.
export function page(head,script){
 return head+`
<title>Solid · Taste Skill</title>
<style>
*{box-sizing:border-box}
:root{color:#191a1c;background:#fbfbfa;--key:#2042ed;--edge:#dbdcdc;font:500 100%/1.26 system-ui,sans-serif;color-scheme:light}
body,h1,p,fieldset{margin:0}fieldset{border:0;min-width:0;padding:0}
button,input,select{font:inherit;color:inherit;min-width:0;cursor:pointer}
button,select{min-height:42px}
button,input,select,.browse{border:1px solid var(--edge);background:#fff;border-radius:9px}
button,.browse,select,input{touch-action:manipulation}
button,.browse{font-weight:620;padding:.64em .9em;line-height:1.04;letter-spacing:-.02em}
button:not(:disabled):hover,.browse:hover{background:#e8eaff;border-color:#bbc1ee;color:#1530c5}
button:active{transform:translateY(1px)}
button:disabled{opacity:.55;cursor:wait}
button[aria-pressed=true],.save #png{background:#191a1c;color:white;border-color:#191a1c}
button[aria-pressed=true]:hover,.save #png:not(:disabled):hover{background:var(--key);border-color:var(--key)}
:focus-visible,.browse:focus-within{outline:2px solid white;outline-offset:1px;box-shadow:0 0 0 5px var(--key)}
body{container-type:inline-size}
main{display:grid;grid-template-columns:minmax(0,1fr) clamp(24.75rem,30vw,32rem)}
.stage{position:sticky;top:0;align-self:start;display:grid;grid-template-rows:auto minmax(0,1fr) auto;height:100vh;height:100dvh;background:radial-gradient(ellipse at 50% 40%,#fff,#eaeaea 69%,#e0e1e3);min-width:0}
.stage[data-back=dark]{background:radial-gradient(ellipse at 40% 40%,#3f4249,#111214);color:#fff;color-scheme:dark}
.stage[data-back=grid]{background:conic-gradient(#ededec 25%,#fff 0 50%,#ededec 0 75%,#fff 0) 0 0/24px 24px}
header,.bottom{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;padding:clamp(1.05rem,2.4vw,3rem);gap:1rem}
h1{font-size:clamp(1.85rem,3vw,3rem);font-weight:730;letter-spacing:-.069em;line-height:1}
header button{background:transparent;border-color:transparent;padding:.54em;display:inline-flex;align-items:center;gap:.45em;font-size:1rem;margin-right:-.45em}
header button:hover{color:#101010}
#surface{display:block;width:100%;height:100%;min-height:0;cursor:grab;touch-action:pan-y;user-select:none;outline-offset:-6px}
#surface:focus-visible{outline:3px solid var(--key);box-shadow:none}
#surface:active{cursor:grabbing}
.bottom{line-height:1.25}
.bottom>span{display:flex;gap:.16em}
.bottom button{padding:0;min-height:44px;width:44px;display:grid;place-items:center;background:none;border-color:transparent}
.bottom button:before{content:'';display:block;width:27px;height:27px;border-radius:50%;border:1px solid #0003;background:var(--bg)}
.bottom button[aria-pressed=true]:before{box-shadow:0 0 0 2px #fff,0 0 0 4px var(--key)}
#issue{position:absolute;bottom:15%;left:50%;transform:translateX(-50%);background:#fff;color:#8f153b;font-weight:600;max-width:min(26em,95%);padding:.7em 1em;border-radius:.42em}
#issue:empty{display:none}
aside{min-width:0;container:rail/inline-size;display:flex;flex-direction:column;justify-content:center;min-height:100svh;gap:clamp(1.1rem,3.8vh,3rem);border-left:1px solid var(--edge);padding:clamp(1.2rem,2vw,2.15rem);font-size:1rem}
.settings{display:grid;gap:clamp(1.06rem,2.6vh,1.96rem)}
h2,legend{margin:0 0 .63rem;font:650 1.09rem/1.2 system-ui;letter-spacing:-.035em;padding:0}
.head,.save,.family,.relief,.options{display:flex;gap:.52em;align-items:center}
.head,.options{justify-content:space-between}
input[type=text]{cursor:text;padding:.62em;font-size:1.36rem;letter-spacing:-.02em;width:100%;flex:1}
#title:invalid{border-color:#e38679}
.browse{cursor:pointer;position:relative;font-size:.94rem;display:grid;align-items:center;min-height:50px;text-align:center;padding-inline:.74em}
.browse input{position:absolute;inset:0;width:100%;height:100%;opacity:0}
[hidden]{display:none!important}
.family{margin-top:.6em}
.family button{flex:1;display:grid;align-content:center;place-items:center;font-size:.85rem;min-height:78px;row-gap:.3rem}
.family b{font-size:1.85rem;line-height:1;font-synthesis:none}
.family button:nth-child(3) b{font-size:1.48rem}
.relief button{flex:1 1 0;padding-inline:.43em;font-size:.94rem}
.colors{display:flex;align-items:center;gap:.16em;flex-wrap:wrap;justify-content:space-between;color:#15161a}
.colors button,.colors .tone{display:grid;place-items:center;position:relative;border:0;background:none;color:inherit;min-width:34px;min-height:42px;padding:0;cursor:pointer}
.colors canvas,.colors .tone i{pointer-events:none;width:clamp(27px,2.3vw,34px);height:auto;aspect-ratio:1;border-radius:50%}
.colors .tone i{background:conic-gradient(#ff3c46,#e8fb47,#29eda7,#1f54fa,#d853e8,#ff3c46);border:1px solid #0001}
.colors .tone input{position:absolute;inset:0;opacity:0;width:100%;height:100%}
.colors button[aria-pressed=true] canvas,.colors .tone[aria-current=true] i{box-shadow:0 0 0 2px white,0 0 0 4px var(--key)}
.colors .tone:focus-within{outline:2px solid var(--key)}
.finish{float:right;font-weight:510}
fieldset legend{width:100%}
.wire{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:.45em;font-weight:650}
.wire label{display:flex;align-items:center;gap:.5em;min-height:42px;cursor:pointer}
.wire #lines{margin:0;width:1.15em;height:1.15em;accent-color:var(--key)}
.wire #stroke{padding:1px 3px;width:3em;height:36px}
.adjust label{display:grid;grid-template-columns:3.71em minmax(0,1fr) 3.25em;align-items:center;gap:.9em;line-height:1.14;min-height:42px;letter-spacing:-.02em}
input[type=range]{width:100%;padding:0;margin:0;height:38px;accent-color:var(--key);border:0}
output{text-align:right;font-variant-numeric:tabular-nums}
.options{margin-bottom:.65em}
.options select{padding-inline:.38em;font-weight:570;background:transparent}
.save button{flex:1;min-height:48px}
.save #pack{flex:1.76}
.faded{font-size:.9375rem;line-height:1.28;color:#555969;margin-top:.78em}
.faded a{color:inherit;text-underline-offset:.19em}
@media(min-width:881px) and (max-height:850px){
  aside{gap:1.18em;padding:1.28rem 1.5rem}.settings{gap:1.12em}.family button{min-height:67px} .adjust label{min-height:37px}.adjust input{height:34px}
}
@container (max-width:55em){
 main{display:block}
 .stage{height:clamp(14.8rem,41svh,32rem);z-index:3;box-shadow:0 3px 14px #0000000c}
 header,.bottom{padding:.49rem 1.05rem}
 header h1{font-size:1.78rem}
 .bottom{font-size:.93rem}
 aside{max-width:35rem;margin:auto;min-height:0;padding:1.36rem 1.22rem 2.4rem;gap:1.4rem;border-left:0}
 .settings{gap:1.4rem}
 .adjust label{min-height:46px}
 aside :is(button,input,select,summary){scroll-margin-block-start:calc(clamp(14.8rem,41svh,32rem) + 1rem)}
 .colors{display:grid;grid-template-columns:repeat(9,1fr)}
}
@container rail (max-width:22em){
 .colors{display:grid;grid-template-columns:repeat(5,1fr);gap:.52em}
 .head,.family,.relief,.options,.save{flex-wrap:wrap;gap:.45em}
 .relief button{flex:1 1 43%}
 .head input{flex:1 1 49%}
 .family button,.save button{padding-inline:.4em}
}
@container rail (max-width:16.5em){
 .family button{flex:1 0 100%;grid-template-columns:1fr 1.5fr;gap:.4em}
 .save button,.save #pack{flex:1 1 100%}
 .adjust label{grid-template-columns:1fr auto;gap:.1em .6em;margin-top:.7em}
 .adjust input{grid-row:2;grid-column:1/-1}
 .adjust output{grid-row:1;grid-column:2}
 .head input[type=text]{flex-basis:100%}
 .colors{grid-template-columns:repeat(auto-fit,minmax(42px,1fr))}
 .colors button,.colors .tone{height:46px}
 #issue{width:calc(100% - 1rem)}
}
@container rail (max-width:12em){
 .family button{display:flex;flex-direction:column}
 .relief button{flex:1 1 100%}
 .settings legend .finish{display:block;float:none}
}
@container (max-width:18.5em){
 aside{padding-inline:.57em;overflow-wrap:anywhere}
 .stage{position:relative;height:max(17rem,84svh)}
 header,.bottom{gap:.42rem;padding:.24rem .77rem}
 .bottom>span{display:flex;flex-wrap:wrap}
 header h1{font-size:1.55rem}
}
@media(max-height:460px){
 .stage{height:max(18rem,88svh);position:relative}
 header,.bottom{gap:.4rem;padding:.24rem .77rem}
}
@media(max-height:540px){.stage{position:relative}}
@container (max-width:22rem){
 aside{padding-inline:1rem}
}
@container (max-width:18.5em){aside{padding-inline:.55rem}}
@media(prefers-reduced-motion:no-preference){
 .colors button,.browse,button{transition:background-color .17s,color .17s,transform .28s}
 .colors button:hover{transform:translateY(-3px)}
}
@media(forced-colors:active){
 button,.browse{border:1px solid ButtonText}
 [aria-pressed=true],.colors .tone[aria-current=true]{outline:2px solid Highlight;outline-offset:-4px}
}
</style></head>
<body>
<main>
<section class="stage" data-back="paper" aria-label="Object">
  <header><h1>3D lettering</h1><button id="reset">
    <svg aria-hidden="true" width="17" height="17" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9a7 7 0 1 1 1 5M3 3v6h6"/></svg>
    Reset</button>
  </header>
  <canvas id="surface" tabindex="0" role="slider" aria-label="Turn the object" aria-valuemin="-180" aria-valuemax="180" aria-describedby="gesture"></canvas>
  <p role="alert" id="issue"></p>
  <div class="bottom">
   <p role="status" id="gesture">Making the shape…</p>
   <span role="group" aria-label="Preview background">
    <button data-background="paper" aria-pressed="true" aria-label="Light" style="--bg:#fafafa"></button>
    <button data-background="dark" aria-pressed="false" aria-label="Dark" style="--bg:#222"></button>
    <button data-background="grid" aria-pressed="false" aria-label="Transparent" style="--bg:conic-gradient(from 90deg,#bbb 25%,white 25% 50%,#bbb 50% 75%,white 75%) 0 0/12px 12px"></button>
   </span>
  </div>
</section>
<aside aria-label="Controls">
 <div class="settings">
  <fieldset>
   <legend>Word or mark</legend>
   <div class="head">
    <input id="title" type="text" aria-label="Word" maxlength="24" autocomplete="off" spellcheck="false">
    <label class="browse">Load PNG<input id="mask" type="file" accept="image/png" aria-label="Use a transparent PNG"></label>
    <button id="letters" hidden>Use text</button>
   </div>
   <div class="family" role="group" aria-label="Typeface"></div>
  </fieldset>
  <fieldset><legend>Shape</legend><div class="relief"></div></fieldset>
  <fieldset><legend>Finish <span class="finish"></span></legend>
   <div class="colors"></div>
  </fieldset>
  <fieldset class="adjust"><legend>Angle and light</legend></fieldset>
  <div>
   <div class="wire">
    <label><input id="lines" type="checkbox" aria-controls="pen">Contour lines</label>
    <input id="stroke" type="color" value="#2138dd" aria-label="Line color" hidden>
   </div>
   <div id="pen" class="adjust" hidden>
    <label>Reveal<input type="range" min="0" max="100" step="1" value="50" id="reveal"><output for="reveal" id="amount"></output></label>
    <p class="faded">Slide to reveal the finish. The PNG and starter keep the lines. The GLB uses the finish alone.</p>
   </div>
  </div>
 </div>
 <div>
   <div class="options">
    <label for="pixels">PNG size</label>
    <select id="pixels"></select>
   </div>
   <div class="save"><button id="png" disabled>PNG</button><button id="glb" disabled>GLB</button><button id="pack" disabled>React + JS</button></div>
   <p class="faded" id="detail">The PNG keeps the lighting. The 3D model uses the light in your scene. The starter includes a transparent PNG.</p>
   <p role="status" id="status"></p><details class="faded"><summary>Font licences</summary><pre id="notices" style="white-space:pre-wrap;overflow-wrap:anywhere;max-height:14rem;overflow:auto" tabindex="0"></pre></details>
 </div>
</aside>
</main><script>`+script+`</script></body></html>`
}

// Runs in the local document below the packaged geometry functions.
export function edit(initial,file,assets){
  const one=selector=>document.querySelector(selector)
  const all=selector=>[...document.querySelectorAll(selector)]
  const board=one('.stage'),canvas=one('#surface')
  const word=one('#title'),input=one('#mask'),type=one('.family'),swatches=one('.colors')
  const size=one('#pixels'),issue=one('#issue'),gesture=one('#gesture'),status=one('#status')
  const saves=all('.save button'),controls=new Map()
  const paint=picture(canvas)
  const state={...initial}
  const letterModes=['Soft','Block','Grooves','Foil']
  const actions=['turn','lift','lean','depth','light']
  let mark=file,mesh,form=0,last,editing,stamp=0,decode=0,timer=0,frame=0,settle=0
  let width=0,height=0,down,busy=false,valid=false
  const allowed=()=>{for(const button of saves)button.disabled=!valid||busy||!!editing}
  const notice=data=>{status.textContent=data}
  const press=(el,on)=>el.setAttribute('aria-pressed',String(on))
  const label=()=>{gesture.textContent=mesh?'Drag to turn':'Making the shape…'}
  const resetError=()=>{issue.textContent='';word.removeAttribute('aria-invalid')}
  const changed=()=>{stamp++;notice('');resetError()}
  function button(selector,label,key,fn){
    const el=document.createElement('button')
    el.textContent=label
    el.dataset.option=key
    el.addEventListener('click',fn)
    one(selector).append(el)
    return el
  }
  function draw(fast=false){
    if(!mesh||!width||!height)return
    const limit=paint.accelerated?1800000:fast?172000:1040000
    const ratio=Math.min(Math.max(1.15,devicePixelRatio),Math.sqrt(limit/(width*height)),3900/Math.max(width,height))
    paint.draw(mesh,{...state,size:.884},Math.max(1,Math.round(width*ratio)),Math.max(1,Math.round(height*ratio)))
    canvas.dataset.state=String(last)
  }
  function show(moving=false){
    cancelAnimationFrame(frame);clearTimeout(settle)
    frame=requestAnimationFrame(()=>{
      draw(moving)
      if(!paint.accelerated&&moving)settle=setTimeout(()=>draw(),137)
    })
  }
  new ResizeObserver(([entry])=>{
    width=entry.contentRect.width;height=entry.contentRect.height
    show()
  }).observe(canvas)
  const load=new Map()
  for(const [i,id] of faces.entries()){
    const weight=i===2?400:780
    const family='TasteSolid'+i
    const f=new FontFace(family,'url(data:font/woff2;base64,'+assets.fonts[i]+')',{weight:i===2?'400':'100 900'})
    load.set(id,f.load().then(font=>{document.fonts.add(font);return true},()=>false))
    const b=button('.family',i===1?'Bricolage':bases[i],id,()=>rebuild({face:id}))
    b.title=bases[i];b.setAttribute('aria-label',bases[i])
    const sample=document.createElement('b')
    sample.setAttribute('aria-hidden','true')
    sample.style.fontFamily=family
    sample.style.fontWeight=String(weight)
    sample.textContent='Aa'
    b.prepend(sample)
  }
  for(const [i,id] of profiles.entries())button('.relief',letterModes[i],id,()=>rebuild({cut:id}))
  for(const [id,title] of surfaces.entries()){
    const el=button('.colors','',id,()=>finish(id))
    el.setAttribute('aria-label',title);el.title=title
    const disk=canvasOf(96,96)
    disk.getContext('2d').putImageData(new ImageData(booth(id,96).pixels,96,96),0,0)
    disk.setAttribute('aria-hidden','true')
    el.append(disk)
  }
  const tone=document.createElement('label')
  tone.className='tone';tone.title='Use a brand color'
  const ink=document.createElement('input'),chip=document.createElement('i')
  ink.type='color';ink.setAttribute('aria-label',tone.title);ink.value='#2042ed'
  tone.append(chip,ink);swatches.append(tone)
  ink.oninput=ink.onchange=()=>finish(ink.value)
  function finish(tint){
    state.tint=tint;stamp++;notice('')
    sync();show()
  }
  function axis(key,value){
    const [min,max]=axes[key]
    state[key]=Math.max(min,Math.min(max,value))
    stamp++;notice('');sync();show(true)
  }
  for(const key of actions){
    const row=document.createElement('label')
    const range=document.createElement('input'),amount=document.createElement('output')
    const [min,max]=axes[key]
    const name=key==='lift'?'Tilt':key==='lean'?'Roll':key.charAt(0).toUpperCase()+key.slice(1)
    Object.assign(range,{id:key,type:'range',min,max,step:key==='depth'?.01:1})
    range.setAttribute('aria-label',name)
    range.oninput=()=>axis(key,+range.value)
    amount.setAttribute('aria-hidden','true')
    row.append(name,range,amount);one('.adjust').append(row)
    controls.set(key,[range,amount])
  }
  for(const s of [...new Set([640,1024,1600,2048,2400,initial.size])].sort((a,b)=>a-b)){
    size.add(new Option(s+' px',s))
  }
  size.onchange=()=>{state.size=Number(size.value);stamp++;notice('')}
  for(const el of all('[data-background]')){
    el.onclick=()=>{
      board.dataset.back=el.dataset.background
      for(const b of all('[data-background]'))press(b,b===el)
    }
  }
  const lines=one('#lines'),stroke=one('#stroke'),reveal=one('#reveal'),amount=one('#amount')
  function trace(){
    if(lines.checked){
      state.wire=stroke.value
      state.reveal=Number(reveal.value)/100
    }else{
      delete state.wire
      delete state.reveal
    }
    stamp++;notice('');sync();show(true)
  }
  lines.onchange=stroke.oninput=reveal.oninput=trace
  function sync(){
    lines.checked=!!state.wire
    stroke.hidden=one('#pen').hidden=!lines.checked
    if(state.wire){
      stroke.value=state.wire
      reveal.value=String(Math.round(state.reveal*100))
      amount.value=reveal.value+'%'
      reveal.setAttribute('aria-valuetext',amount.value+' material')
    }
    if(document.activeElement!==word&&word.value!==state.text&&word.getAttribute('aria-invalid')!=='true')word.value=state.text
    type.hidden=!!mark;word.hidden=!!mark;one('#letters').hidden=!mark
    for(const el of all('.family button'))press(el,el.dataset.option===state.face)
    for(const el of all('.relief button'))press(el,el.dataset.option===state.cut)
    for(const el of all('.colors button'))press(el,Number(el.dataset.option)===state.tint)
    const custom=typeof state.tint==='string'
    one('.finish').textContent=custom?state.tint.toUpperCase():surfaces[state.tint]
    tone.setAttribute('aria-current',String(custom))
    if(custom){ink.value=state.tint;chip.style.background=state.tint}
    else chip.style.background=''
    for(const [key,[el,out]] of controls){
      const suffix=key==='depth'?'×':'°'
      el.value=state[key];out.value=el.value+suffix
      el.setAttribute('aria-valuetext',out.value)
    }
    canvas.setAttribute('aria-valuenow',state.turn)
    canvas.setAttribute('aria-valuetext',state.turn+' degrees')
    size.value=String(state.size)
    allowed()
  }
  async function rebuild(change={},wait=0){
    decode++
    clearTimeout(timer)
    editing?.cancel()
    editing=null
    changed()
    const ticket=++form
    valid=false
    allowed()
    try{
      const data={...state,...change,text:mark?state.text:word.value}
      Object.assign(state,recipe(data))
      sync()
    }catch(error){
      word.setAttribute('aria-invalid','true')
      issue.textContent=error.message
      label()
      return
    }
    timer=setTimeout(async()=>{
      gesture.textContent='Making the shape…'
      try{
        const data={...state}
        if(!mark&&!await load.get(data.face))throw Error('The typeface did not load.')
        const mask=await(mark?cutout(mark):letter(data,assets.fonts))
        if(ticket!==form)return
        const work=editing=build(mask,data.cut,false)
        const made=await work.result
        if(ticket!==form||!made)return
        mesh=made
        last=ticket
        valid=true
        canvas.dataset.letters=mark?'mark':state.text
        canvas.dataset.cut=state.cut
        show()
      }catch(error){
        if(ticket!==form)return
        issue.textContent=error.message
        if(!mark)word.setAttribute('aria-invalid','true')
      }finally{
        if(ticket===form){editing=null;label();allowed()}
      }
    },wait)
  }
  word.addEventListener('compositionend',()=>rebuild())
  word.oninput=e=>{if(!e.isComposing)rebuild({},135)}
  word.onblur=()=>{if(!word.hasAttribute('aria-invalid'))word.value=state.text}
  one('#letters').onclick=()=>{
    mark=null;word.value=state.text
    rebuild()
    word.focus()
  }
  input.onchange=async()=>{
    const file=input.files[0]
    input.value=''
    if(!file)return
    const id=++decode
    const reader=new FileReader()
    try{
      if(file.size>12582912||file.size<33)throw Error('Choose a transparent PNG under 12 MiB.')
      const b=new DataView(await file.slice(0,32).arrayBuffer())
      if(b.getUint32(0)!==0x89504e47||b.getUint32(4)!==0x0d0a1a0a||b.getUint32(16)*b.getUint32(20)>16000000)
        throw Error('Use a transparent PNG below 16 megapixels.')
      const uri=await new Promise((ok,no)=>{
        reader.onload=()=>ok(reader.result)
        reader.onerror=()=>no(Error('Choose another image.'))
        reader.readAsDataURL(new Blob([file],{type:'image/png'}))
      })
      await cutout(uri)
      if(id!==decode)return
      mark=uri
      rebuild()
    }catch(error){if(id===decode)issue.textContent=error.message}
  }
  one('#reset').onclick=()=>{
    mark=file;word.value=initial.text
    delete state.wire;delete state.reveal
    stroke.value=stroke.defaultValue;reveal.value=reveal.defaultValue
    Object.assign(state,initial);rebuild()
  }
  canvas.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0)return
    down=[e.clientX,e.clientY,state.turn,state.lift,e.pointerId]
    canvas.setPointerCapture(e.pointerId)
  }
  canvas.onpointermove=e=>{
    if(!down||down[4]!==e.pointerId)return
    if(e.pointerType!=='touch')state.lift=Math.max(-65,Math.min(65,Math.round(down[3]+(e.clientY-down[1])*.41)))
    const a=down[2]+Math.round((e.clientX-down[0])*325/Math.max(250,width))
    axis('turn',((a+180)%360+360)%360-180)
  }
  canvas.onlostpointercapture=canvas.onpointerup=canvas.onpointercancel=()=>{down=null;show()}
  canvas.onkeydown=e=>{
    const delta=e.shiftKey?15:3
    const v={ArrowRight:state.turn+delta,ArrowLeft:state.turn-delta,ArrowUp:state.turn+delta,
      ArrowDown:state.turn-delta,End:180,Home:-180}
    if(!Object.hasOwn(v,e.key))return
    e.preventDefault();axis('turn',v[e.key])
  }
  function save(blob,name){
    const link=document.createElement('a')
    link.href=URL.createObjectURL(blob)
    link.download=name
    document.body.append(link);link.click();link.remove()
    setTimeout(()=>URL.revokeObjectURL(link.href),30000)
  }
  for(const button of saves)button.onclick=async()=>{
    if(!valid||busy)return
    const kind=button.id,ticket=stamp
    const settings={...state}
    const upload=mark
    busy=true;allowed();notice('Preparing the file…')
    try{
      await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
      const mask=await(upload?cutout(upload,true):letter(settings,assets.fonts,true))
      const high=await build(mask,settings.cut,true).result
      if(ticket!==stamp)return
      if(kind==='glb'){
        save(new Blob([exportGLB(high,settings)],{type:'model/gltf-binary'}),'mark.glb')
      }else{
        const drawn=still(high,settings)
        if(kind==='png'){
          const file=await new Promise(resolve=>drawn.toBlob(resolve))
          if(!file)throw Error('Choose a smaller PNG size.')
          if(ticket!==stamp)return
          save(file,'mark.png')
        }else{
          const low=await(upload?cutout(upload):letter(settings,assets.fonts))
          if(ticket!==stamp)return
          const art={width:drawn.width,height:drawn.height,png:drawn.toDataURL(),stencil:keep(low)}
          save(bundle(project(settings,art,assets)),'solid.zip')
        }
      }
      notice('Download started.')
    }catch{if(ticket===stamp)notice('Could not export. Try a smaller size or a shorter word.')}
    finally{busy=false;allowed()}
  }
  one('#notices').textContent=assets.notices
  word.value=initial.text
  sync()
  rebuild()
}
