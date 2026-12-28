export const meta={
  id:'gallery-return',title:'Gallery return',kind:'text',
  tags:['anamorphosis','architecture','perspective','installation'],
  use:'Paint a single exhibition title across the wall and floor of a gallery.',
  interaction:'Move sideways to cross the room. Tap or press Enter for a tracking shot. The arrow keys step between viewpoints.',
  ratio:1.75,defaults:{text:'VOID',paper:'#f4f3ec',ink:'#18201e',accent:'#2646e4',font:'Anton, Impact, sans-serif',duration:3900}
}

export function mount(root,p,api){
  const title=String(p.text||'VOID').trim()||'VOID'
  api.css('button{display:block;width:100%;height:100%;padding:0;border:none;background:none;touch-action:pan-y;cursor:ew-resize;outline-offset:-4px!important}canvas{display:block;width:100%;height:100%}')
  const stage=api.el('button',{type:'button','aria-label':'Walk past '+title},root)
  const canvas=api.el('canvas',{'aria-hidden':'true'},stage), c=canvas.getContext('2d')
  const mask=api.el('canvas'), m=mask.getContext('2d')
  let u=.24,w,h,body,cap
  function prepare(W,H){
    if(!W||!H)return
    const scale=Math.min(2,1550/W,1200/H)
    w=canvas.width=Math.round(W*scale)
    h=canvas.height=Math.round(H*scale)
    const face='400 160px '+p.font
    m.font=face
    const glyph=m.measureText(title)
    const span=Math.max(1,glyph.actualBoundingBoxLeft+glyph.actualBoundingBoxRight)
    const tall=Math.max(1,glyph.actualBoundingBoxAscent+glyph.actualBoundingBoxDescent)
    body=Math.max(1,Math.min(.716*w,h*.82*span/tall))
    cap=Math.max(1,Math.min(h*.702,body*tall/span*1.44))
    mask.width=Math.ceil(1.34*body)
    mask.height=2*Math.ceil(1.2*cap)
    // Resizing the mask resets its context, including the measured typeface.
    m.font=face
    m.scale(mask.width/span,mask.height*.5/tall)
    for(const [offset,color] of [[0,p.ink],[tall,p.paper]]){
      m.fillStyle=color
      m.fillText(title,glyph.actualBoundingBoxLeft,glyph.actualBoundingBoxAscent+offset)
    }
    walk(u)
  }
  function polygon(fill,...points){
    c.fillStyle=fill;c.beginPath();c.moveTo(...points[0]);points.slice(1).forEach(pt=>c.lineTo(...pt));c.closePath();c.fill()
  }
  function walk(x){
    u=Math.min(1,Math.max(0,x))
    if(!w||!h)return
    const a=2*u-1
    const share=.616-.129*Math.cos(Math.PI*u*2), upper=cap*share, depth=cap*(1-share)*1.24
    const seam=h*.50+(upper-depth)*.5
    const center=w*.5+a*body*.064, left=center-body*.5
    const shift=-a*body*.114, expand=.123+.208*(1-share)
    const cut=mask.height*.5*share
    c.save()
    c.clearRect(0,0,w,h)
    c.translate(w*.5,seam);c.transform(1,a*Math.min(.086,.176*h/w),0,1,-w*.5,0)
    c.fillStyle=p.paper;c.fillRect(0,-h,w,h+1)
    c.fillStyle=p.accent;c.fillRect(0,0,w,h)
    const shade=c.createLinearGradient(0,-.52*h,0,.49*h)
    shade.addColorStop(0,'rgba(24,21,30,.02)');shade.addColorStop(.493,'rgba(24,21,30,.095)')
    shade.addColorStop(.512,'rgba(7,15,37,.32)');shade.addColorStop(.67,'rgba(7,15,37,.06)')
    shade.addColorStop(1,'rgba(255,255,255,.025)')
    c.fillStyle=shade;c.fillRect(0,-h,w,h*2)
    c.drawImage(mask,0,0,mask.width,cut,left,-upper,body,upper+.35)
    // Project successive rows onto the floor. Their shared vanishing point
    // stays fixed as the camera travels past the painted letterforms.
    const bottom=mask.height*.5-cut
    for(let i=0;i<depth;i++){
      const q=i/depth, v=q*(1+expand)/(1+q*expand)
      const width=body*(1+q*expand), y=mask.height*.5+cut+v*bottom
      const next=Math.min(1,(i+1)/depth), len=bottom*(next*(1+expand)/(1+expand*next)-v)
      c.drawImage(mask,0,y,mask.width,Math.max(.15,len),center-width*.5+shift*q,i,width,1)
    }
    c.fillStyle='rgba(10,14,24,.38)';c.fillRect(0,-1,w,1.8)
    // Hard sunlight breaks at exactly the same line as the paint.
    const edge=(.238-.14*a)*w
    polygon('rgba(10,16,35,.122)',[0,-h],[edge+.48*h,-h],[edge,0],[edge-.8*h,h],[0,h])
    const bar=.031*w
    polygon('rgba(10,16,35,.116)',[edge+.48*h+bar,-h],[edge+.48*h+bar*1.3,-h],[edge+bar*1.3,0],[edge+bar*1.3-.8*h,h],[edge+bar-.8*h,h],[edge+bar,0])
    c.restore()
  }
  function seek(t){walk(.24+.71*Math.sin(t*Math.PI)**2-.209*Math.sin(2*t*Math.PI))}
  const play=()=>api.tween(p.duration,seek)
  let down=null,dragged=false
  api.on(stage,'pointerdown',e=>{if(e.button!==0)return;api.stop();down=e.clientX;dragged=false;stage.setPointerCapture(e.pointerId)})
  api.on(stage,'pointermove',e=>{
    if(down===null||!stage.hasPointerCapture(e.pointerId))return
    if(Math.abs(e.clientX-down)>3)dragged=true
    if(dragged){const r=stage.getBoundingClientRect();walk((e.clientX-r.left)/Math.max(1,r.width))}
  })
  api.on(stage,'lostpointercapture',()=>{down=null})
  api.on(stage,'click',e=>{if(!e.detail||!dragged)play()})
  api.on(stage,'keydown',e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();api.stop();walk(u+(e.key==='ArrowRight'?.09:-.09))}})
  let measured=[0,0]
  api.resize((w,h)=>{measured=[w,h];prepare(w,h)})
  root.ownerDocument.fonts?.load('400 160px '+p.font,title).then(()=>{if(!api.signal.aborted)prepare(...measured)}).catch(()=>{})
  return {seek,play}
}
