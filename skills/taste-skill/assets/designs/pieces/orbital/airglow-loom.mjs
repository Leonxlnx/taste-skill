export const meta = {
  id:'airglow-loom',title:'Airglow loom',kind:'component',ratio:1.72,
  tags:['airglow','pixel stretch','photography','lettering','horizontal bands'],
  use:'Pull a continuous ribbon of color out of the atmosphere in Don Pettit’s orbital photograph. Each strand comes from the edge of the opening.',
  interaction:'Move the opening with a swipe, a tap or the horizontal arrows. Drag vertically or use Up and Down to change its width.',
  defaults:{paper:'#0d111d',ink:'#ecefea',accent:'#ffffdf',font:'Archivo, Arial, sans-serif',
    images:['@cosmos/8'],text:'Airglow',duration:4000}
}

export function mount(root,p,api){
  api.css(`
    .light{position:absolute;inset:0;cursor:ew-resize;user-select:none;touch-action:pan-y;overflow:hidden}
    .light:focus-visible{outline:2px solid var(--accent);outline-offset:-5px}
    .light canvas,.lettering{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
    .lettering{mix-blend-mode:difference}
    .lettering text{font-family:var(--font);font-weight:620;letter-spacing:-.078em;fill:var(--ink)}
  `)
  const stage=api.el('div',{class:'light',role:'slider',tabindex:'0','aria-label':p.text+' ribbon position. Use Up and Down to change the opening.','aria-valuemin':'0','aria-valuemax':'100'},root)
  const img=api.el('img',{src:p.images[0],alt:'',hidden:true,draggable:false},root)
  const canvas=api.el('canvas',{'aria-hidden':'true'},stage),g=canvas.getContext('2d')
  const words=api.svg('svg',{class:'lettering','aria-hidden':'true'},stage)
  const title=api.svg('text',{lengthAdjust:'spacingAndGlyphs'},words,p.text)
  let W=1,H=1,center=.34,opening=.53,drag,landscape=true
  const clamp=x=>Math.max(0,Math.min(1,x))
  function expose(x,aperture){
    center=clamp(x);opening=Math.min(.91,Math.max(.14,aperture))
    stage.setAttribute('aria-valuenow',Math.round(center*100))
    stage.setAttribute('aria-valuetext',Math.round(center*100)+'% across, '+Math.round(opening*100)+'% open')
    const iw=img.naturalWidth,ih=img.naturalHeight
    const width=W*(landscape?.49:.78)
    const typeSize=Math.min(width*2.35/Math.max(4,Array.from(p.text).length),H*.255)
    title.setAttribute('textLength',width)
    title.setAttribute('x',W*(.049+(1-center)*(landscape?.412:.124)))
    title.setAttribute('y',typeSize*.74+H*.09)
    title.setAttribute('font-size',typeSize)
    if(iw<1||ih<1)return
    const k=Math.max(W/iw,H/ih),sw=W/k,sh=H/k
    const sx=(iw-sw)*(.38+.24*center),sy=(ih-sh)*.56
    g.drawImage(img,sx,sy,sw,sh,0,0,W,H)
    // Extend only the sample at each edge. The open part remains geometrically intact.
    const step=Math.max(1,Math.round(H/590))
    const sample=Math.min(sw*.006,Math.max(1,1.3/k))
    for(let row=0;row<H;row+=step){
      const v=row/H,ph=v*Math.PI
      const u=.19+.62*center+.095*Math.sin(2.2*ph-1.6*center)-.077*Math.sin(.82*ph+center)
      const half=opening*(.36+.207*Math.sin(ph)**2)
      const start=Math.round(W*clamp(u-half))
      const end=Math.round(W*clamp(u+half+.049*Math.sin(3.2*ph+center)))
      const y=sy+row/k,dy=Math.min(step,H-row)/k
      if(start>0)g.drawImage(img,sx+start/k,y,sample,dy,0,row,start,step)
      if(end<W)g.drawImage(img,sx+end/k-sample,y,sample,dy,end,row,W-end,step)
    }
  }
  api.resize((w,h)=>{
    const d=Math.min(1.7,1680/Math.max(1,w),1170/Math.max(1,h))
    W=canvas.width=Math.max(1,Math.round(w*d));H=canvas.height=Math.max(1,Math.round(h*d))
    words.setAttribute('viewBox','0 0 '+W+' '+H)
    landscape=w>=h
    expose(center,opening)
  })
  api.on(img,'load',()=>expose(center,opening))
  api.on(stage,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop();stage.setPointerCapture(e.pointerId)
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,center,opening,b:stage.getBoundingClientRect()}
  })
  api.on(stage,'pointermove',e=>{
    if(drag?.id!==e.pointerId)return
    expose(drag.center+(e.clientX-drag.x)/(.62*drag.b.width),drag.opening+(drag.y-e.clientY)/drag.b.height)
  })
  api.on(stage,'pointerup',e=>{
    if(drag?.id!==e.pointerId)return
    if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<4){
      const x=center,target=clamp(((e.clientX-drag.b.left)/drag.b.width-.16)/.62)
      api.tween(590,v=>expose(x+(target-x)*(1-(1-v)**3),opening))
    }
    drag=null
  })
  api.on(stage,'lostpointercapture',()=>{drag=null})
  api.on(stage,'keydown',e=>{
    const v={ArrowRight:[center+.05,opening],ArrowLeft:[center-.05,opening],ArrowUp:[center,opening+.06],ArrowDown:[center,opening-.06],Home:[0,opening],End:[1,opening]}[e.key]
    if(!v)return
    e.preventDefault();api.stop();expose(...v)
  })
  function seek(t){expose(.34+.45*(.5-.5*Math.cos(t*Math.PI)),.53-.265*Math.sin(1.35*Math.PI*t))}
  return {seek,play:()=>api.tween(p.duration,seek)}
}
