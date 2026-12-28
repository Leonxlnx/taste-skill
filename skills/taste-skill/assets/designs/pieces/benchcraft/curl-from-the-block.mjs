export const meta = {
  "id": "curl-from-the-block",
  "title": "Curl from the block",
  "kind": "component",
  "tags": [
    "woodworking",
    "ribbon",
    "grain",
    "sculpture"
  ],
  "use": "Unroll a continuous shaving at the tip of a carving knife. The grain wraps around each turn.",
  "interaction": "Pull left from the edge of the tool to grow the curl. A tap or the arrow keys change the length.",
  "ratio": 1.55,
  "defaults": {
    "paper": "#1e1411",
    "ink": "#481e0c",
    "accent": "#ffdea2",
    "images": [
      "@assembly/6",
      "@material/9"
    ],
    "duration": 3100
  }
}

export function mount(root,p,api){
  api.css(`
    .cut{position:absolute;inset:0;cursor:ew-resize;touch-action:pan-y;user-select:none;isolation:isolate}
    .cut:focus-visible{outline:2px solid var(--accent);outline-offset:-4px}
    .cut img,.cut canvas{position:absolute;display:block;width:100%;height:100%;inset:0;pointer-events:none}
    .cut img{object-fit:cover;object-position:44% 63%;transform-origin:0 63%;transform:scale(1.42)}
    .cut canvas{filter:drop-shadow(.55cqw 1.4cqh 1.1cqmin #13040175)}
  `)
  const files=(p.images||[]).filter(Boolean)
  const stage=api.el('div',{class:'cut',tabindex:0,role:'slider','aria-label':'Wood shaving length','aria-valuemin':0,'aria-valuemax':100},root)
  api.el('img',{src:files[0],alt:'',draggable:false},stage)
  const paper=api.el('canvas',{'aria-hidden':true},stage)
  const ctx=paper.getContext('2d')
  const board=api.el('canvas',{width:1536,height:176})
  const grain=board.getContext('2d')
  const photo=api.el('img',{hidden:'',alt:''},root)
  function resaw(){
    grain.fillStyle=p.accent
    grain.fillRect(0,0,1536,176)
    if(photo.naturalWidth){
      grain.save()
      grain.globalAlpha=.83
      // Crop across a group of real annual rings before wrapping the veneer.
      grain.drawImage(photo,0,photo.naturalHeight*.21,photo.naturalWidth,photo.naturalHeight*.46,0,0,1536,176)
      grain.restore()
    }
    const falloff=grain.createLinearGradient(0,0,0,176)
    for(const [u,col] of [[0,'#fff9'],[.04,'#fff2'],[.6,'#a0350700'],[1,'#48110049']])falloff.addColorStop(u,col)
    grain.fillStyle=falloff
    grain.fillRect(0,0,1536,176)
    render(length)
  }
  let w=1,h=1,length=.83,hold
  function render(u){
    length=Math.max(0,Math.min(1,u))
    stage.setAttribute('aria-valuenow',Math.round(length*100))
    ctx.clearRect(0,0,w,h)
    const span=Math.min(w,h*1.52)
    const R=span*(.119+length*.06)
    const originX=.6248*w,originY=.63*h
    const lead=Math.min(w*.372,span*.36)*(.26+length*.74)
    const slices=Math.round(36+length*142)
    const sweep=Math.PI*(.34+4.42*length)
    const pitch=span*.047
    // A slowly tightening helix viewed almost end on. Its projected width reverses at the two tangencies.
    function pos(u){
      const size=span*(.028+.134*Math.min(1,u*5))
      if(u<=.23){
        const z=u/.23
        return [originX-lead*z,originY+span*.082*(1-(1-z)**2),size*.69,size*.84]
      }
      const theta=(u-.23)*sweep/.77
      const rad=R*Math.exp(-theta*.123)
      return [originX-lead-rad*Math.sin(theta)+pitch*theta*.12,originY+span*.082-R+rad*Math.cos(theta)-pitch*theta*.15,size*.69,size*.84]
    }
    let a=pos(0)
    for(let i=1;i<=slices;i++){
      const b=pos(i/slices)
      const dx=b[0]-a[0],dy=b[1]-a[1],vx=(a[2]+b[2])*.5,vy=(a[3]+b[3])*.5
      const slope=Math.atan2(dy,dx)
      const normal=Math.cos(slope)*.79-Math.sin(slope)*.61
      const gloss=Math.pow(Math.max(0,Math.sin(slope-.2)),6)
      const sx=(i-1)*1536/slices
      ctx.save()
      ctx.setTransform(dx,dy,vx,vy,a[0]-vx*.5,a[1]-vy*.5)
      ctx.drawImage(board,sx,0,1536/slices,176,-.04,0,1.1,1)
      ctx.fillStyle=normal>0?p.ink:p.accent
      ctx.globalAlpha=normal>0?.14+.48*normal:.11
      ctx.fillRect(-.04,0,1.1,1)
      ctx.fillStyle='#fffae5'
      ctx.globalAlpha=.38*gloss
      ctx.fillRect(-.04,0,1.1,1)
      ctx.restore()
      for(const sign of [-.5,.5]){
        ctx.beginPath()
        ctx.moveTo(a[0]+a[2]*sign,a[1]+a[3]*sign)
        ctx.lineTo(b[0]+b[2]*sign,b[1]+b[3]*sign)
        ctx.strokeStyle=sign<0?p.accent:p.ink
        ctx.lineWidth=Math.max(.65,span*.0016)
        ctx.stroke()
      }
      a=b
    }
  }
  api.resize((width,height)=>{
    const d=Math.min(2,1550/Math.max(1,width,height))
    w=paper.width=Math.max(1,Math.round(width*d))
    h=paper.height=Math.max(1,Math.round(height*d))
    render(length)
  })
  resaw()
  api.on(photo,'load',resaw)
  if(files.length)photo.src=files[1%files.length]
  api.on(stage,'pointerdown',e=>{
    if(e.button!==0||!e.isPrimary)return
    api.stop()
    hold={id:e.pointerId,x:e.clientX,u:length}
    stage.setPointerCapture(e.pointerId)
  })
  api.on(stage,'pointermove',e=>{
    if(hold?.id===e.pointerId)render(hold.u+(hold.x-e.clientX)/Math.max(1,stage.clientWidth*.55))
  })
  api.on(stage,'pointerup',e=>{
    if(hold?.id===e.pointerId&&Math.abs(hold.x-e.clientX)<4){
      const a=length,b=a>.7?.08:1
      api.tween(990,t=>render(a+(b-a)*t*t*(3-2*t)))
    }
    hold=null
  })
  api.on(stage,'lostpointercapture',()=>{hold=null})
  api.on(stage,'keydown',e=>{
    const goal={ArrowLeft:length+.07,ArrowUp:length+.07,ArrowRight:length-.07,ArrowDown:length-.07,Home:0,End:1}[e.key]
    if(typeof goal==='number'){api.stop();e.preventDefault();render(goal)}
  })
  function seek(t){
    const u=t<.36?t/.36:(t-.36)/.64
    const s=.5-.5*Math.cos(Math.PI*u)
    render(t<.36?.83-.79*s:.04+.96*s)
  }
  return {seek,play(){api.tween(p.duration,seek)}}
}
