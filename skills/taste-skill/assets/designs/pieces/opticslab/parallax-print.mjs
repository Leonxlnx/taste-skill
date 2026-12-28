export const meta = {
  id:'parallax-print', title:'Parallax print', kind:'component',
  tags:['lenticular','optics','comparison','photography'],
  use:'Interlace two photographic treatments beneath the same sheet of cylindrical lenses.',
  interaction:'Tilt with a horizontal drag or the arrow keys. Tap to turn the sheet to the other view.',
  ratio:1.32,
  defaults:{images:['@fashion/0','@fashion/4'], paper:'#171819', ink:'#131017',
            accent:'#fff7db', lenses:57, zoom:[1,1], focalWidths:[.5,.5], focalHeights:[.45,.285], duration:4100}
}

export function mount(root,p,api) {
  api.css(`
    .parallax-sheet{position:absolute;inset:0;display:block;width:100%;height:100%;
      background:var(--paper);cursor:ew-resize;touch-action:pan-y;outline:none}
    .parallax-sheet:focus-visible{outline:2px solid var(--accent);outline-offset:-4px}
  `)
  const sheet=api.el('canvas',{class:'parallax-sheet',role:'slider',tabindex:0,
    'aria-label':'Lenticular print angle','aria-orientation':'horizontal',
    'aria-valuemin':0,'aria-valuemax':100},root)
  const c=sheet.getContext('2d')
  const plates=[api.el('canvas'),api.el('canvas')]
  const photos=[api.el('img'),api.el('img')]
  const loaded=[false,false]
  const clamp=x=>Math.max(0,Math.min(1,x))
  const smooth=x=>x*x*(3-2*x)
  let W=0,H=0,step=0,margin=0,turn=.467,press=null
  const pair=p.images||[]

  function print(){
    if(!W||!H)return
    for(let i=0;i<2;i++){
      const plate=plates[i]
      plate.width=W+margin*2
      plate.height=H
      const ctx=plate.getContext('2d')
      ctx.fillStyle=i?p.paper:p.ink;ctx.fillRect(0,0,plate.width,H)
      if(!loaded[0]&&!loaded[1])continue
      const photo=photos[loaded[i]?i:1-i]
      const f=Math.max(plate.width/photo.naturalWidth,H/photo.naturalHeight)
      const w=f*photo.naturalWidth,h=f*photo.naturalHeight
      if(i&&(!pair[1]||pair[1]===pair[0]||!loaded[1])){ctx.translate(plate.width,0);ctx.scale(-1,1)}
      const sourceIndex=loaded[i]?i:1-i
      const focal=clamp(Number(p.focalHeights?.[sourceIndex]??.5))
      // Register both exposures at the same physical feature as the print changes size.
      const zoom=Math.max(1,Math.min(4,Number(p.zoom?.[sourceIndex])||1))
      const across=clamp(Number(p.focalWidths?.[sourceIndex]??.5))
      const top=Math.max(H-h,Math.min(0,H*.405-h*focal))-h*(zoom-1)*focal
      const left=Math.max(plate.width-w,Math.min(0,plate.width*.5-w*across))-w*(zoom-1)*across
      ctx.drawImage(photo,left,top,w*zoom,h*zoom)
    }
    look(turn)
  }

  function look(v){
    turn=clamp(v)
    sheet.setAttribute('aria-valuenow',String(Math.round(turn*100)))
    if(!W||!H)return
    // Close viewing gives every cylinder a different incident angle.
    // The flip travels through the sheet while its highlight travels over it.
    const facing=2*turn-1
    const light=clamp(.39+.28*facing)
    const glint=c.createLinearGradient(0,0,step,0)
    for(const [x,a] of [[0,.01],[.075,.18],[.16,.025],[light-.06,.06],[light,.34],
                         [light+.06,.09],[.86,.02],[.94,.09],[1,.015]]){
      glint.addColorStop(x,'rgba(255,255,255,'+a+')')
    }
    const edge=c.createLinearGradient(0,0,step,0)
    edge.addColorStop(0,'rgba(4,7,10,.29)')
    edge.addColorStop(.085,'rgba(4,7,10,.02)')
    edge.addColorStop(.7,'rgba(4,7,10,.01)')
    edge.addColorStop(.97,'rgba(4,7,10,.21)')
    edge.addColorStop(1,'rgba(4,7,10,.34)')
    for(let x=0;x<W;x+=step){
      const offset=(x+step*.5)/W-.5
      const angle=facing-.94*offset
      const second=smooth(clamp(.5+angle*2.7))
      const seam=Math.round(step*second)
      const shift=step*angle*.53
      const lens=x+margin+step*.5+shift
      // Only a narrow strip under the lens is visible. Its two interlaced
      // source frames are refracted toward opposite edges of that strip.
      if(seam>0)c.drawImage(plates[1],lens-step*.28,0,seam*.79,H,x,0,seam,H)
      if(seam<step)c.drawImage(plates[0],lens-step*.5+seam*.79,0,
        (step-seam)*.79,H,x+seam,0,step-seam,H)
      c.save()
      c.translate(x,0)
      c.fillStyle=edge;c.fillRect(0,0,step,H)
      c.globalAlpha=.52+.48*Math.exp(-angle*angle*3)
      c.fillStyle=glint;c.fillRect(0,0,step,H)
      c.restore()
    }
    const width=W*.21, center=W*(.5+.81*facing)
    const shine=c.createLinearGradient(center-width,0,center+width,H*.045)
    shine.addColorStop(0,'rgba(255,255,255,0)')
    shine.addColorStop(.52,p.accent)
    shine.addColorStop(1,'rgba(255,255,255,0)')
    c.save()
    c.globalCompositeOperation='screen'
    c.globalAlpha=.16;c.fillStyle=shine;c.fillRect(0,0,W,H)
    c.restore()
  }

  api.resize((w,h)=>{
    if(!(w>0&&h>0))return
    const scale=Math.min(2,globalThis.devicePixelRatio||1,1536/Math.max(w,h))
    sheet.width=W=Math.max(2,Math.round(w*scale))
    sheet.height=H=Math.max(2,Math.round(h*scale))
    step=Math.max(4,Math.round(W/Math.min(190,Math.max(12,+p.lenses||57))))
    margin=step*2
    print()
  })
  photos.forEach((image,i)=>{
    api.on(image,'load',()=>{loaded[i]=true;print()})
    if(pair[i])image.src=pair[i]
  })
  function change(target){
    const from=turn
    api.tween(670,t=>look(from+(target-from)*smooth(t)))
  }
  api.on(sheet,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop();sheet.setPointerCapture(e.pointerId)
    press={x:e.clientX,from:turn,w:sheet.getBoundingClientRect().width}
  })
  api.on(sheet,'pointermove',e=>{
    if(press&&e.isPrimary)look(press.from+1.32*(e.clientX-press.x)/press.w)
  })
  api.on(sheet,'pointerup',e=>{
    if(!press||!e.isPrimary)return
    if(Math.abs(e.clientX-press.x)<4)change(press.from>=.5?0:1)
    press=null
  })
  api.on(sheet,'pointercancel',()=>{press=null})
  api.on(sheet,'keydown',e=>{
    const action={ArrowLeft:turn-.05,ArrowDown:turn-.05,ArrowRight:turn+.05,ArrowUp:turn+.05,
      Home:0,End:1,Enter:turn>=.5?0:1,' ':turn>=.5?0:1}[e.key]
    if(action==null)return
    e.preventDefault();api.stop()
    if(e.key===' '||e.key==='Enter')change(action)
    else look(action)
  })
  function seek(t){look(.5+.5*Math.sin(Math.PI*2*t-Math.asin(.066)))}
  return {seek,play:()=>api.tween(p.duration,seek)}
}
