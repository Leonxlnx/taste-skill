export const meta={
  id:'fluted-carafe',title:'Fluted carafe',kind:'component',ratio:1.26,
  tags:['still life','refraction','glassware','print'],
  use:'Lay a photograph or a poster under a ribbed glass water carafe. The image reverses inside its curved wall.',
  interaction:'Roll the carafe across the page by hand. Tap to roll it to a new location. Left and right move it. Up and down change its angle.',
  defaults:{paper:'#a8c6b0',ink:'#143935',accent:'#3ba592',images:['@prints/10'],flutes:16,diameter:.42,duration:3900}
}
export function mount(root,p,api){
  api.css(`
    canvas{display:block;width:100%;height:100%;position:absolute;inset:0;cursor:grab;touch-action:pan-y}
    canvas:active{cursor:grabbing} canvas:focus-visible{outline-offset:-6px}
  `)
  const sheet=api.el('img',{alt:'',hidden:true},root)
  const surface=api.el('canvas',{role:'group',tabindex:0,'aria-label':'Ribbed glass carafe. Drag horizontally or use left and right to roll. Use up and down to tilt.'},root)
  const c=surface.getContext('2d',{willReadFrequently:true})
  const clip=(v,l=0,h=1)=>Math.max(l,Math.min(h,v))
  const smooth=x=>{x=clip(x);return x*x*(3-2*x)}
  const peak=(x,r)=>1/(1+(x*x)/(r*r))
  const flutes=clip(Math.round(p.flutes),5,32),diam=clip(+p.diameter,.26,.56)
  let w,h,len,base,layer,mint,dark,X=.587,lean=.185
  function platen(){
    if(!sheet.naturalWidth||!c||!w||!h)return
    surface.width=w;surface.height=h
    len=Math.min(h*.929,w*1.12)
    c.fillStyle=p.paper;c.fillRect(0,0,w,h)
    const size=Math.min(.91*h/sheet.naturalHeight,.87*w/sheet.naturalWidth)
    const a=sheet.naturalWidth*size,b=sheet.naturalHeight*size
    c.save()
    c.translate(.16*(w-a)+a/2,h*.506);c.rotate(-.07)
    c.shadowBlur=len*.023;c.shadowColor='rgba(12,32,28,.26)';c.shadowOffsetX=len*.009;c.shadowOffsetY=len*.014
    c.drawImage(sheet,-a/2,-b/2,a,b)
    c.restore()
    try {base=c.getImageData(0,0,w,h).data} catch {base=null;return}
    const rgb=color=>{c.fillStyle=color;c.fillRect(0,0,1,1);return c.getImageData(0,0,1,1).data}
    mint=rgb(p.accent);dark=rgb(p.ink)
    layer=c.createImageData(w,h)
    render()
  }
  // Rim lip, short throat, sloping shoulder and thick heel cut from one profile.
  function profile(t){
    if(t<0||t>1)return 0
    if(t<.055)return .422+.058*Math.sqrt(Math.max(0,1-((t-.0275)/.0275)**2))
    if(t<.2)return .41+.012*Math.sin((t-.055)*21)
    if(t<.392)return .41+.59*smooth((t-.2)/.192)
    if(t>.94)return .77+.23*Math.sqrt(Math.max(0,1-((t-.94)/.06)**2))
    return 1
  }
  function render(){
    if(!base)return
    const dst=layer.data
    dst.set(base)
    const ca=Math.cos(lean),sa=Math.sin(lean),R=len*diam/2,cx=w*X
    const roll=(X-.5)*w/R,extent=R+Math.abs(sa)*len*.5+len*.17
    const start=Math.max(0,Math.floor(cx-extent)),end=Math.min(w,Math.ceil(cx+extent))
    const n=Math.ceil(len*2)+1,widths=new Float32Array(n)
    for(let i=0;i<n;i++)widths[i]=R*profile(i/(n-1))
    for(let y=0;y<h;y++)for(let x=start;x<end;x++){
      const dx=x-cx,dy=y-h*.5,u=dx*ca+dy*sa,v=(dy*ca-dx*sa)/len+.5
      const r=widths[clip((v*(n-1))|0,0,n-1)],key=4*(y*w+x)
      if(Math.abs(u)>=r||v<0||v>1){
        const z=clip(v-.04),outside=Math.abs(u-len*.074)-widths[Math.round(z*(n-1))]
        const blur=.068*len
        const shade=clip(.57-.49*outside/blur)*clip((v+.04)*15)*clip((1.09-v)*17)
        if(shade>0){
          const k=shade*shade*.33
          for(let l=0;l<3;l++)dst[key+l]=base[key+l]*(1-k)+dark[l]*k
        }
        continue
      }
      const q=u/r,m=Math.abs(q),z=Math.sqrt(1-q*q)
      const wall=1-smooth((m-.87)/.09)
      const mouth=peak(v-.016,.011)+peak(v-.049,.006)
      const heel=peak(v-.958,.022)+peak(v-.987,.009)
      const relief=smooth((v-.397)/.066)*smooth((.933-v)/.047)
      const phase=(Math.asin(q)+roll)*flutes
      const ridges=relief*Math.cos(phase)
      const section=(.48+r/R*.52)*(.6+.4*wall)
      // The cylinder reverses one axis. Rib normals add smaller local inversions.
      const bend=-u*(.96+.77*m*m)*section+.136*R*relief*Math.sin(phase)
      const rise=R*(.05*q*q+.26*peak(v-.285,.047)-.23*heel+.14*mouth)
      const along=len*(v-.5)+rise
      const sx=clip(cx+bend*ca-along*sa,0,w-1)
      const sy=clip(h*.5+bend*sa+along*ca,0,h-1)
      const src=4*(Math.round(sx)+w*Math.round(sy))
      const fresnel=1-z
      const transmission=clip(.87-.36*fresnel-.22*heel-.19*mouth+.19*ridges-.53*peak(m-.951,.028))
      const highlight=peak(q+.60-.04*Math.sin(v*9),.044)*.57+peak(q-.87,.021)*.79+
        peak(q+.895,.017)*.9+peak(q+.48,.19)*.14+peak(q-.29,.17)*.09+
        (.44+.39*m)*(peak(v-.006,.003)+peak(v-.043,.003)+peak(v-.943,.004)+peak(v-.985,.003))+
        (.22+.23*m)*relief*peak(Math.sin(phase*.5-.8),.135)+peak(v-.331-.034*q,.013)*.34
      const tint=.145+.32*fresnel+.08*heel+.12*mouth
      const k=clip(highlight)
      for(let l=0;l<3;l++){
        const color=base[src+l]*transmission+mint[l]*tint+dark[l]*(1-wall)*.32
        dst[key+l]=color*(1-k)+k*255
      }
    }
    c.putImageData(layer,0,0)
  }
  function seek(t){X=.587-.278*Math.sin(Math.PI*t*2);lean=.185+.079*Math.sin(t*9.425);render()}
  function play(){api.tween(p.duration,seek)}
  function roll(to,duration){
    const from=X,target=clip(to,.09,.91)
    api.tween(duration,t=>{X=from+(target-from)*(1-(1-t)**3);render()})
  }
  let hold=null,queued
  api.on(surface,'pointerdown',e=>{
    if(hold||e.button)return
    api.stop();surface.setPointerCapture(e.pointerId)
    hold={id:e.pointerId,x:e.clientX,from:X,last:e.clientX,time:e.timeStamp,speed:0,moved:false}
  })
  api.on(surface,'pointermove',e=>{
    if(hold?.id!==e.pointerId)return
    const a=surface.getBoundingClientRect().width,dx=e.clientX-hold.x
    if(Math.abs(dx)>3)hold.moved=true
    hold.speed=clip((e.clientX-hold.last)/Math.max(4,e.timeStamp-hold.time)/a,-.003,.003)
    hold.last=e.clientX;hold.time=e.timeStamp
    X=clip(hold.from+dx/a,.09,.91)
    if(!queued)queued=api.frame(()=>{queued();queued=null;render()})
  })
  api.on(surface,'pointerup',e=>{
    if(hold?.id!==e.pointerId)return
    const box=surface.getBoundingClientRect()
    if(!hold.moved)roll((e.clientX-box.left)/box.width,480)
    else roll(X+hold.speed*Math.max(0,86-(e.timeStamp-hold.time)),425)
    hold=null
  })
  api.on(surface,'lostpointercapture',e=>{if(hold?.id===e.pointerId)hold=null})
  api.on(surface,'keydown',e=>{
    if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return
    api.stop();e.preventDefault()
    if(e.key==='ArrowLeft'||e.key==='ArrowRight')X=clip(X+(e.key==='ArrowLeft'?-.06:.06),.09,.91)
    else lean=clip(lean+(e.key==='ArrowUp'?-.07:.07),-.56,.56)
    render()
  })
  api.on(sheet,'load',platen)
  api.resize((a,b)=>{
    const d=Math.min(1.6,root.ownerDocument.defaultView.devicePixelRatio||1,Math.sqrt(468000/Math.max(1,a*b)))
    w=Math.max(2,Math.round(a*d));h=Math.max(2,Math.round(b*d));platen()
  })
  if(p.images?.[0])sheet.src=p.images[0]
  return {seek,play}
}
