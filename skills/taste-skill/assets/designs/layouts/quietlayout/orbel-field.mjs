export const meta={
  id:'orbel-field',title:'Orbel • Optical proof',kind:'layout',brand:'Orbel',role:'feature',ratio:1.55,
  parts:['scheimpflug'],tags:['lens','focus','photography','loupe'],
  use:'Place a narrow strip of focus across a photograph and inspect the original detail at the same point through a movable loupe.',
  interaction:'Draw a focus line outside the loupe or tilt with the arrow keys. Drag the glass, or focus it and use the arrows. Adjust its magnification on the scale. Space on the photograph compares the full image.',
  defaults:{brandName:'Orbel',paper:'#171919',ink:'#f6f7f5',accent:'#ffcf52',font:'"Manrope",system-ui,sans-serif',images:['@coast/4','@alpine/2','@city/3'],
    points:['59.7% 49.5%','47.4% 58.7%','53.1% 52.1%'],
    subjects:['Surfer off Malé','Hiker above the Aletsch Glacier','Spiral stairwell'],tilt:-7,aperture:.88,focalWidth:.128,zoom:2.5,duration:5400}
}

const limit=(n,a,b)=>Math.max(a,Math.min(b,n))
export function mount(root,p,api){
  const brandName=String(p.brandName??'').trim()||meta.brand
  api.css(`
    .proof{position:absolute;inset:0;--u:min(1cqw,1.58cqh);user-select:none;background:var(--paper)}
    .photo{position:absolute;inset:0 0 17.4%;overflow:hidden}
    .film,.line{position:absolute;inset:0;width:100%;height:100%}
    .line{pointer-events:none}
    .loupe{position:absolute;top:0;left:0;cursor:grab;touch-action:none;border-radius:50%;box-shadow:0 .6cqh 1.6cqh #0005,0 1.8cqh 3.5cqh #0004,0 0 0 1px #121513;
      background:repeating-conic-gradient(#10120f 0deg .31deg,transparent .52deg 1.6deg),conic-gradient(#8b8b8a,#3a3b39 19%,#aeaead 27%,#454746 40%,#232423 55%,#afaeab 78%,#434443 89%,#b4b6b4)}
    .loupe:active{cursor:grabbing}
    .loupe:focus-visible{outline:2px solid var(--accent);outline-offset:.25em}
    .loupe::before{content:'';position:absolute;inset:1.25%;background:conic-gradient(#494c4a,#161916 32%,#0a0c0a 60%,#30332f);border-radius:50%;box-shadow:inset 0 1px #ffffff42}
    .glass{position:absolute;inset:5.8%;border-radius:50%;overflow:hidden;pointer-events:none;box-shadow:0 0 0 1px #000b,0 0 0 2px #ffffff26}
    .glass img{position:absolute;left:0;top:0;max-width:none;transform-origin:0 0}
    .glass::after{content:'';position:absolute;inset:0;border-radius:50%;box-shadow:inset 0 0 1cqh #060e0e80,inset .1cqh .2cqh .12cqh #e3f7ff6b;background:linear-gradient(143deg,#ffffffe0 -8%,transparent 26%,transparent 75%,#ffffff24)}
    .index{position:absolute;inset:1.75% auto auto 50%;background:var(--accent);width:1.2%;height:3.2%;transform:translateX(-50%)}
    .table{position:absolute;inset:82.6% 0 0;display:grid;align-items:center;grid-template-columns:24% 43% 33%;padding-inline:4.7%;box-shadow:inset 0 1px #ffffff26,inset 0 .45cqh 1.8cqh #0001}
    .make{font-size:calc(3.2 * var(--u));letter-spacing:-.069em;font-weight:720;line-height:1;display:flex;align-items:center;gap:.22em}
    .make svg{width:.98em;height:.98em;color:var(--accent)}
    .control{display:flex;align-items:center;gap:1em;line-height:1;font-size:calc(1.37 * var(--u));font-variant-numeric:tabular-nums}
    button{color:inherit;background:none;border:0;padding:0;cursor:pointer}
    .toggle{display:grid;place-items:center;width:2.4em;height:2.4em;flex:none;color:var(--accent)}
    .toggle svg{width:1.6em;height:1.6em}
    .toggle[aria-pressed=false]{color:var(--ink);opacity:.69}
    .toggle:hover{color:var(--ink)}
    output{font-size:1.04em;font-weight:590;min-width:3.05em;letter-spacing:-.03em}
    .rule{position:relative;flex:1;height:2.8em}
    .marks{position:absolute;inset:0 .43em}
    .marks i{position:absolute;top:41%;width:1px;height:18%;background:currentColor;opacity:.46}
    .marks i.long{top:23%;height:54%;opacity:.9}
    input{position:absolute;inset:0;height:100%;width:100%;margin:0;appearance:none;background:none;cursor:ew-resize}
    input::-webkit-slider-thumb{appearance:none;box-sizing:border-box;width:.85em;height:2.32em;border-radius:.2em;background:linear-gradient(90deg,#fffe,transparent 19%),var(--accent);box-shadow:0 .14em .35em #000a}
    input::-moz-range-thumb{box-sizing:border-box;border:0;width:.85em;height:2.32em;border-radius:.2em;background:var(--accent)}
    .strip{display:flex;justify-content:flex-end;align-items:center;gap:.67em;font-size:calc(1 * var(--u))}
    .frame{position:relative;width:6.25em;aspect-ratio:1.44;padding:.26em;border-radius:.38em}
    .frame img{position:absolute;inset:.26em;display:block;width:calc(100% - .52em);height:calc(100% - .52em);object-fit:cover;border-radius:.17em;opacity:.63}
    .frame:hover img,.frame[aria-pressed=true] img{opacity:1}
    .frame[aria-pressed=true]{box-shadow:inset 0 0 0 max(1px,.12em) var(--ink)}
    button:focus-visible,input:focus-visible{outline-color:var(--accent)}
    @container(max-aspect-ratio:6/5){
      .make{font-size:4.15cqw}
      .control{font-size:1.7cqw;gap:.56em}
      .strip{font-size:1.25cqw}
      .table{padding-inline:4%}
    }
    @container(max-aspect-ratio:4/5){
      .photo{bottom:23%}
      .table{inset:77% 0 0;grid-template-columns:40% 60%;grid-template-rows:50% 50%;padding:1.2cqh 6% 1.7cqh}
      .make{font-size:min(7cqw,4.6cqh)}
      .control{grid-area:2/1/3/3;font-size:min(4cqw,2.4cqh);gap:.95em}
      .strip{font-size:min(2.27cqw,1.5cqh)}
      .toggle{justify-items:start;width:1.82em}
      output{text-align:right}
    }
  `)
  const stage=api.el('div',{class:'proof'},root)
  const photo=api.el('div',{class:'photo'},stage)
  const film=api.el('div',{class:'film'},photo)
  const choices=(p.images?.length?p.images:meta.defaults.images).slice(0,3)
  // Source coordinates, independent of the current crop and loupe zoom.
  const point=i=>{
    const xy=String(p.points?.[i]??'').trim().split(/\s+/).map(v=>parseFloat(v)/100)
    return [0,1].map(k=>Number.isFinite(xy[k])?limit(xy[k],0,1):.5)
  }
  const focus=i=>{
    const [x,y]=point(i)
    return limit(y-(x-.5)*Math.tan(p.tilt*Math.PI/180)*1.8,0,1)
  }
  const child=api.part('scheimpflug',film,{paper:p.paper,ink:p.ink,accent:p.accent,images:[choices[0]],focusY:focus(0),tilt:p.tilt,aperture:p.aperture,focalWidth:p.focalWidth})
  const line=api.svg('svg',{class:'line','aria-hidden':true},photo)
  const stroke=api.svg('path',{stroke:'var(--accent)','stroke-dasharray':'4 4',fill:'none','stroke-width':1.5},line)
  const loupe=api.el('div',{class:'loupe',role:'slider',tabindex:0,'aria-label':'Loupe centre. Use arrow keys to move.','aria-valuemin':0,'aria-valuemax':100},photo)
  const glass=api.el('div',{class:'glass'},loupe)
  const lens=api.el('img',{alt:'',draggable:false},glass)
  const mark=api.el('div',{class:'index'},loupe)
  const table=api.el('div',{class:'table'},stage)
  const brand=api.el('div',{class:'make'},table)
  const logo=api.svg('svg',{viewBox:'0 0 32 32',fill:'none',stroke:'currentColor','stroke-width':3.1,'aria-hidden':true},brand)
  for(const [cx,r] of [[16,14],[18.4,8.2],[20.7,2.3]])api.svg('circle',{cx,cy:16,r},logo)
  const lettering=api.el('span',{},brand,brandName)
  if(brandName!==meta.brand){
    // Keep the lens mark circular, with space for two lines beside the filmstrip.
    brand.style.width='93%'
    brand.style.minWidth='0'
    logo.style.flex='none'
    lettering.style.overflowWrap='anywhere'
    lettering.style.textWrap='balance'
    function fitName(){
      brand.style.fontSize=''
      const limit=table.clientHeight*(stage.clientWidth<=stage.clientHeight*.8?.33:.72)
      if(!limit||lettering.offsetHeight<=limit)return
      let hi=parseFloat(root.ownerDocument.defaultView.getComputedStyle(brand).fontSize),lo=1
      for(let j=0;j<7;j++){
        const mid=(lo+hi)/2
        brand.style.fontSize=mid+'px'
        if(lettering.offsetHeight>limit)hi=mid
        else lo=mid
      }
      brand.style.fontSize=lo+'px'
    }
    api.resize(fitName)
    root.ownerDocument.fonts?.ready.then(()=>{if(!api.signal.aborted)fitName()})
  }
  const controls=api.el('div',{class:'control'},table)
  const toggle=api.el('button',{class:'toggle',type:'button','aria-label':'Show loupe','aria-pressed':true,title:'Hide loupe'},controls)
  const sym=api.svg('svg',{viewBox:'0 0 28 28',fill:'none',stroke:'currentColor','stroke-width':2,'stroke-linecap':'round','aria-hidden':true},toggle)
  api.svg('circle',{cx:11.5,cy:11.5,r:8.5},sym)
  api.svg('path',{d:'M18 18l7 7M8 11.5h7M11.5 8v7'},sym)
  const rule=api.el('div',{class:'rule'},controls)
  const marks=api.el('div',{class:'marks','aria-hidden':true},rule)
  for(let i=0;i<=60;i++){
    const tick=api.el('i',{class:i%10===0?'long':''},marks)
    tick.style.left=(i/60*100)+'%'
  }
  const rack=api.el('input',{type:'range',min:1,max:4,step:.1,'aria-label':'Loupe magnification'},rule)
  const value=api.el('output',{'aria-live':'off'},controls)
  const strip=api.el('div',{class:'strip',role:'group','aria-label':'Photographs'},table)
  let w=1,h=1,r=1,selected=0,grab=null,lineStart=null,zoom=limit(Math.round((Number(p.zoom)||2.5)*10)/10,1,4)
  // Centre the glass over a source feature, accounting for the editor's cover crop.
  let center=null,anchor=null,phase=0
  function aim(){
    const coords=point(selected)
    const iw=lens.naturalWidth||w,ih=lens.naturalHeight||h
    const scale=Math.max(w/iw,h/ih)
    return [.5+(coords[0]-.5)*scale*iw/w-.24*Math.sin(phase*2*Math.PI),.5+(coords[1]-.5)*scale*ih/h+.34*Math.sin(phase*Math.PI)**2]
  }
  function show(visible){
    loupe.hidden=!visible
    toggle.setAttribute('aria-pressed',String(visible))
    toggle.title=visible?'Hide loupe':'Show loupe'
  }
  function place(next){
    const x=limit(next[0]*w,r,w-r),y=limit(next[1]*h,r,h-r)
    center=[x/w,y/h]
    const iw=lens.naturalWidth||w,ih=lens.naturalHeight||h
    const fit=Math.max(w/iw,h/ih)
    const ox=(w-iw*fit)/2,oy=(h-ih*fit)/2
    loupe.style.transform='translate('+(x-r)+'px,'+(y-r)+'px)'
    lens.style.width=iw*fit+'px'
    lens.style.height=ih*fit+'px'
    lens.style.transform='translate('+(r*.884-(x-ox)*zoom)+'px,'+(r*.884-(y-oy)*zoom)+'px) scale('+zoom+')'
    mark.style.transform='translateX(-50%) rotate('+((zoom-2.5)*62)+'deg)'
    mark.style.transformOrigin='50% '+(r*.965)+'px'
    const [a,b]=center.map(n=>Math.round(n*100))
    loupe.setAttribute('aria-valuenow',a)
    loupe.setAttribute('aria-valuetext',a+'% across, '+b+'% down')
    rack.value=String(zoom)
    rack.setAttribute('aria-valuetext',zoom.toFixed(1)+' times')
    value.textContent=zoom.toFixed(1)+'×'
  }
  const frames=choices.map((src,i)=>{
    const label=String(p.subjects?.[i]||'Photograph '+(i+1))
    const button=api.el('button',{type:'button',class:'frame',title:label,'aria-label':label,'aria-pressed':i===0},strip)
    api.el('img',{src,alt:'',draggable:false},button)
    api.on(button,'click',()=>{
      api.stop()
      selected=i
      phase=0;anchor=null
      lens.src=src
      child.update({images:[src],focusY:focus(i)})
      frames.forEach((v,k)=>v.setAttribute('aria-pressed',String(i===k)))
      place(aim())
      root.dispatchEvent(new CustomEvent('select',{detail:{index:i},bubbles:true,composed:true}))
    })
    return button
  })
  api.on(rack,'input',()=>{
    api.stop();zoom=Number(rack.value);show(true);place(center)
  })
  api.on(toggle,'click',()=>{api.stop();show(loupe.hidden)})
  const local=e=>{
    const box=photo.getBoundingClientRect()
    return [(e.clientX-box.left)/Math.max(1,box.width),(e.clientY-box.top)/Math.max(1,box.height)]
  }
  api.on(loupe,'pointerdown',e=>{
    if(e.button||grab)return
    api.stop()
    loupe.setPointerCapture(e.pointerId)
    grab={id:e.pointerId,from:local(e),at:center}
  })
  api.on(loupe,'pointermove',e=>{
    if(grab?.id!==e.pointerId)return
    anchor=grab.at.map((x,i)=>x+local(e)[i]-grab.from[i])
    place(anchor)
  })
  api.on(loupe,'lostpointercapture',()=>{grab=null})
  api.on(loupe,'keydown',e=>{
    const k=e.shiftKey?.08:.02
    const a={ArrowLeft:[-k,0],ArrowRight:[k,0],ArrowUp:[0,-k],ArrowDown:[0,k]}[e.key]
    if(!a&&e.key!=='Home')return
    api.stop();e.preventDefault()
    phase=0
    anchor=a?center.map((x,i)=>x+a[i]):null
    place(anchor||aim())
  })
  api.on(film,'pointerdown',e=>{
    if(e.button||!e.isPrimary)return
    api.stop();lineStart=local(e)
  })
  api.on(film,'pointermove',e=>{
    if(!lineStart||!e.isPrimary)return
    const [x,y]=local(e),[a,b]=lineStart
    stroke.setAttribute('d','M'+(w*a)+' '+(h*b)+'L'+(w*x)+' '+(h*y))
  })
  for(const type of ['pointerup','pointercancel','lostpointercapture'])api.on(film,type,()=>{lineStart=null;stroke.setAttribute('d','')})
  api.on(film,'keydown',api.stop)
  function size(){
    w=Math.max(1,photo.clientWidth);h=Math.max(1,photo.clientHeight)
    r=Math.min(w*.195,h*.185)
    loupe.style.width=loupe.style.height=2*r+'px'
    place(anchor||aim())
  }
  api.resize(size)
  api.on(lens,'load',size)
  lens.src=choices[0]
  function seek(t){
    child.seek(t)
    phase=t;anchor=null
    place(aim())
  }
  return {seek,play(){api.tween(p.duration,seek)}}
}
