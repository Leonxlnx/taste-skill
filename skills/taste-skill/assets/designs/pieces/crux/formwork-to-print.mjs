export const meta={
  id:'formwork-to-print',title:'Formwork to print',kind:'component',ratio:1.55,
  tags:['scroll','design process','posters','architecture','photography','printmaking','cutout'],
  use:'Trace a photograph from its architectural context to its placement on a finished print in a series.',
  interaction:'Pull from left to right to crop and mount the print. Tap to stop on the cutout. Arrow keys move the crop and Enter replays.',
  defaults:{paper:'#a3a6a4',ink:'#141414',accent:'#d92a17',images:['@city/1','@prints/0','@prints/1','@prints/8','@city/0','@city/6'],duration:5100}
}
export function mount(root,p,api){
  api.css(`
    .platen{position:absolute;inset:0;cursor:ew-resize;touch-action:pan-y pinch-zoom;user-select:none;isolation:isolate;
      background:linear-gradient(127deg,#fff3,transparent 58%,#0002)}
    .platen:focus-visible{outline:2px solid var(--accent);outline-offset:-4px}
    .platen div,.platen img{display:block;position:absolute;pointer-events:none;left:0;top:0}
    .context,.flat{width:100%;height:100%;overflow:hidden}
    .context img,.folio img,.flat img{width:100%;height:100%;object-fit:cover}
    .context{background:var(--ink)}
    .flat{background:#eeede5}
    .folio{background:#eeede5;box-shadow:0 .25cqh .25cqh #0005,0 .7cqh 1.3cqh #0002,.7cqh 1.8cqh 3.6cqh #0003}
    .block{background:var(--accent)}
    .flat .facade{height:auto;object-fit:fill;max-width:none;transform-origin:0 0}
  `)
  const stage=api.el('div',{class:'platen',role:'slider',tabindex:0,'aria-label':'Make an architectural print','aria-valuemin':0,'aria-valuemax':100},root)
  const photo=(i,parent,cls)=>api.el('img',{src:p.images[i%p.images.length],class:cls,alt:'',draggable:false},parent)
  const companions=[-1,1].map((s,i)=>{
    const sheet=api.el('div',{class:'folio'},stage)
    photo(2+i,sheet)
    return {s,sheet}
  })
  const paper=api.el('div',{class:'folio'},stage)
  const flat=api.el('div',{class:'flat'},paper)
  const proof=photo(1,flat)
  proof.style.objectPosition='50% 0%'
  const block=api.el('div',{class:'block'},flat)
  const inner=api.el('div',{class:'context'},flat)
  const views=[photo(4,inner),photo(5,inner)]
  const tower=photo(0,flat,'facade')
  const clamp=v=>Math.min(1,Math.max(0,v))
  const smooth=(a,b,t)=>{const u=clamp((t-a)/(b-a));return u*u*(3-2*u)}
  const mix=(a,b,u)=>a+(b-a)*u
  const pose=(el,x,y,w,h,angle)=>{
    el.style.width=w+'px';el.style.height=h+'px'
    el.style.transform='translate3d('+(x-w*.5)+'px,'+(y-h*.5)+'px,0) rotate('+angle+'deg)'
  }
  let w=1,h=1,time=0,grab
  function seek(t){
    time=t
    stage.setAttribute('aria-valuenow',Math.round(t*100))
    const strip=smooth(.03,.41,t),paste=smooth(.23,.71,t),pan=smooth(.48,.84,t),fan=smooth(.64,.99,t)
    const reveal=smooth(.55,.74,t)
    const d=Math.min(h*.828,w*.835),dw=.8*d
    const pw=mix(w,dw,pan),ph=mix(h,d,pan)
    const angle=-4.5*Math.sin(Math.PI*pan)+2.35*fan
    pose(paper,w*.5,h*(.5-.048*Math.sin(Math.PI*pan)),pw,ph,angle)
    const spread=Math.min(.276*w,.745*dw)
    for(const {s,sheet} of companions){
      const pop=smooth(s<0?.58:.64,s<0?.91:.985,t)
      pose(sheet,w*.5+s*spread*pop,h*(.51+.032*s*pop),dw*.942,d*.942,s*(1+7*pop)-2)
      sheet.style.opacity=smooth(.56,.675,t)
    }
    const edge=100*(1-strip)
    inner.style.clipPath='inset(0 '+(100-edge)+'% 0 0)'
    views.forEach((v,i)=>{
      const x=i===0?0:50
      v.style.width='51%';v.style.left=x+'%'
      v.style.transform='scale('+(1.07+.28*strip)+') translateX('+((i?1:-1)*strip*13)+'%)'
    })
    // The facade and block end on the same baseline as the printed artwork.
    const bh=mix(.75,.376,paste)*ph
    block.style.width=(.216+.34*(1-paste))*pw+'px';block.style.height=bh+'px'
    block.style.transform='translate3d('+mix(.26,.205,paste)*pw+'px,'+mix(.125,.539,paste)*ph+'px,0)'
    block.style.opacity=1-reveal
    proof.style.clipPath='inset(0 0 '+(100*(1-smooth(.34,.69,t)))+'% 0)'
    const fullW=Math.min(1.03*w,Math.max(.60*w,.747*h))
    const tw=mix(fullW,.654*pw,paste),th=mix(Math.max(.94*ph,fullW/.75),.696*ph,paste)
    const tx=mix((pw-fullW)*.5,.414*pw,paste)
    const ty=mix(.065*ph,.307*ph,paste)-ph*.046*Math.sin(paste*Math.PI)
    tower.style.width=tw+'px';tower.style.height=th+'px'
    tower.style.transform='translate3d('+tx+'px,'+ty+'px,0)'
    const crop=1-smooth(.06,.31,t)
    tower.style.clipPath='polygon(0 '+(28*(1-crop))+'%,50% '+(2.9*(1-crop))+'%,100% '+(26*(1-crop))+'%,100% 100%,0 100%)'
    tower.style.opacity=1-smooth(.69,.75,t)
  }
  api.resize((width,height)=>{w=Math.max(1,width);h=Math.max(1,height);seek(time)})
  function play(){api.tween(p.duration,seek)}
  api.on(stage,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop();stage.setPointerCapture(e.pointerId)
    grab={id:e.pointerId,x:e.clientX,t:time,moved:false}
  })
  api.on(stage,'pointermove',e=>{
    if(grab?.id!==e.pointerId)return
    const distance=e.clientX-grab.x
    if(Math.abs(distance)>3)grab.moved=true
    if(grab.moved)seek(clamp(grab.t+distance/(w*.73)))
  })
  api.on(stage,'pointerup',e=>{
    if(grab?.id!==e.pointerId)return
    if(!grab.moved){
      const start=time,end=start<.4?.41:start<.99?1:0
      api.tween(1650,u=>seek(mix(start,end,smooth(0,1,u))))
    }
    grab=null
  })
  api.on(stage,'lostpointercapture',()=>grab=null)
  api.on(stage,'keydown',e=>{
    if(e.key===' '||e.key==='Enter'){e.preventDefault();play();return}
    const step={ArrowLeft:-.04,ArrowRight:.04,ArrowUp:.04,ArrowDown:-.04,Home:-1,End:1}[e.key]
    if(step==null)return
    e.preventDefault();api.stop();seek(clamp(time+step))
  })
  return {seek,play}
}
