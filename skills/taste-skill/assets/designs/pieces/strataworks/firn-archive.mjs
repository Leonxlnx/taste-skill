export const meta={
  id:'firn-archive',title:'Firn archive',kind:'component',ratio:1.75,
  tags:['glaciology','depth','microscopy','snow'],
  use:'Pair each interval of a cut ice core with a magnified view of its pore structure. Depths are editable examples.',
  interaction:'Pull the core sideways through the reading point. Use arrows to visit neighboring samples.',
  defaults:{paper:'#e1f4fe',ink:'#0a2468',accent:'#006cce',font:'Space Grotesk, Arial, sans-serif',duration:5500,unit:'m',
    samples:[{depth:2,material:'Packed snow',air:.82,note:'Wide gaps separate the grains.'},{depth:21,material:'Firn',air:.61,note:'The grains touch, but air can still pass between them.'},{depth:53,material:'Dense firn',air:.32,note:'The passages between grains narrow.'},{depth:85,material:'Glacial ice',air:.11,note:'Isolated bubbles hold small samples of air.'}]}
}
export function mount(root,p,api){
  const samples=p.samples?.length?p.samples:meta.defaults.samples,n=samples.length,clamp=x=>Math.max(0,Math.min(1,x))
  const stage=api.el('div',{class:'reader',role:'slider',tabindex:'0','aria-label':'Ice core sample','aria-valuemin':1,'aria-valuemax':n},root)
  const cv=api.el('canvas',{'aria-hidden':true},stage),c=cv.getContext('2d')
  const txt=api.el('div',{class:'readout','aria-hidden':true},stage)
  const line=api.el('div',{class:'depth'},txt),sub=api.el('span',{class:'material'},txt),copy=api.el('div',{class:'note'},txt)
  api.css(`
  .reader,.reader canvas{position:absolute;inset:0;width:100%;height:100%}
  .reader{touch-action:pan-y;cursor:grab;user-select:none;outline-offset:-3px}
  .reader:active{cursor:grabbing}
  .readout{position:absolute;left:6.5%;width:35%;top:32%;transform:translateY(-50%)}
  .depth{font-weight:500;line-height:1;letter-spacing:-.08em;font-size:min(12cqw,20cqh);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .material{color:var(--accent);display:block;font-weight:600;letter-spacing:-.045em;font-size:min(3.55cqw,5.8cqh);line-height:1.05;margin:1.6cqh 0 2cqh;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .note{font:400 min(1.86cqw,3.2cqh)/1.31 "DM Sans",sans-serif;max-width:24ch;text-wrap:pretty;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:3;overflow:hidden}
  @container(aspect-ratio < 1.18){.readout{left:7%;width:86%;top:80%}.depth{font-size:min(16cqw,10cqh);float:left;width:42%}.material,.note{margin:0 0 .7cqh 44%;max-width:none}.material{font-size:min(5.5cqw,3.65cqh)}.note{font-size:min(3.7cqw,2.38cqh);-webkit-line-clamp:4}}
  `)
  let seed=846,rand=()=>((seed=seed*16807%2147483647)/2147483647)
  const grains=Array.from({length:355},()=>[rand()*2.2-1.1,rand()*2.2-1.1,rand(),rand()*Math.PI,rand()*.45+.55])
  const dust=Array.from({length:160},()=>[rand(),rand(),rand(),rand()])
  let W,H,step,index=-1,position=(n-1)*.66,drag
  function grad(x,y,u,v,palette){
    const g=c.createLinearGradient(x,y,u,v)
    for(const [t,col] of palette)g.addColorStop(t,col)
    return g
  }
  function disk(x,y,r,fill){c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=fill;c.fill()}
  function drawLens(x,y,r,air){
    c.save();c.translate(x,y);c.scale(r,r)
    disk(0,0,1.02,'#fff')
    disk(0,0,1,grad(-.68,-.68,.74,.72,[[0,'#d0ecff'],[.47,p.accent],[1,p.ink]]))
    c.clip()
    // Polygonal ice grain boundaries, seen through the circular sample aperture.
    for(let i=0;i<36;i++){
      const [x,y,j,a]=grains[i]
      c.beginPath();c.moveTo(x,y)
      c.lineTo(x+.44*Math.cos(a+i),y+.44*Math.sin(a+i))
      c.lineTo(x+.54*Math.cos(a+i+1.05),y+.54*Math.sin(a+i+1.05))
      c.closePath();c.lineWidth=.003
      c.fillStyle=j>.35?'#fff':'#071e67';c.globalAlpha=.07+j*.11;c.fill()
      c.globalAlpha=.23;c.strokeStyle='#c9faff';c.stroke()
    }
    for(const [u,v,q,a,o] of grains){
      const size=.005+q**2*.035+air*(.065+.137*q)
      c.beginPath();c.ellipse(u,v,size,size*(.58+o*.38),a,0,Math.PI*2)
      c.globalAlpha=.5+o*.44;c.fillStyle=air>.6?'#ebfaff':'#b0e1fc';c.fill()
      c.strokeStyle='#ffffff';c.lineWidth=.004;c.stroke()
      c.beginPath();c.ellipse(u+size*.1,v+size*.16,size*.79,size*(.31+.46*o),a,0,Math.PI*2)
      c.fillStyle=p.ink;c.globalAlpha=(1-air)*.61;c.fill()
      c.globalAlpha=.87;disk(u-size*.36,v-size*.37,size*.27,'#fff')
    }
    c.globalAlpha=1
    const lens=c.createRadialGradient(0,0,.62,0,0,1.01)
    lens.addColorStop(0,'#ffffff00');lens.addColorStop(.79,'#ffffff10');lens.addColorStop(.95,'#d7f6ff99');lens.addColorStop(1,'#ffffff')
    disk(0,0,1,lens);c.restore()
  }
  function show(v){
    position=Math.max(0,Math.min(n-1,v))
    const i=Math.round(position),a=Math.floor(position),b=Math.min(n-1,a+1),f=position-a
    const air=clamp((Number(samples[a].air)||0)*(1-f)+(Number(samples[b].air)||0)*f)
    if(i!==index){
      const last=index;index=i;const s=samples[i]
      line.textContent=s.depth+' '+p.unit;sub.textContent=s.material;copy.textContent=s.note
      stage.setAttribute('aria-valuenow',i+1);stage.setAttribute('aria-valuetext',line.textContent+' · '+s.material)
      if(last>=0)root.dispatchEvent(new CustomEvent('select',{detail:{index:i},bubbles:true,composed:true}))
    }
    const tall=W/H<1.18
    const x=W*(tall?.5:.695),y=H*(tall?.553:.75),r=Math.min((tall?.38:.23)*W,(tall?.202:.278)*H)
    const h=Math.min(W*.225,H*(tall?.115:.167)),top=y-h/2,ly=H*(tall?.241:.33)
    c.clearRect(0,0,W,H)
    drawLens(x,ly,r,air)
    c.beginPath();c.moveTo(x,ly+r);c.lineTo(x,top);c.lineWidth=1.25;c.strokeStyle=p.accent;c.stroke()
    const base=grad(0,top,0,top+h,[[0,'#f8feff'],[.09,'#85cdf4'],[.25,'#efffff'],[.44,'#c7eafb'],[.79,p.accent],[.91,p.ink],[1,'#9cc9e2']])
    for(let j=0;j<n;j++){
      const mx=x+(j-position)*step,l=mx-step*.5,air=clamp(+samples[j].air||0)
      if(l>W||l+step<0)continue
      c.fillStyle=base;c.fillRect(l,top,step-.8,h)
      c.fillStyle='#fff';c.globalAlpha=air*.84;c.fillRect(l,top,step-.8,h)
      for(let m=0;m<13;m++){
        const d=l+dust[m+j%10][0]*step
        c.beginPath();c.moveTo(d,top);c.bezierCurveTo(d-h*.1,top+h*.31,d+h*.13,top+h*.63,d+h*.02,top+h)
        c.strokeStyle=m%3?'#fff':p.ink;c.lineWidth=m%3?1+2*air:.6;c.globalAlpha=m%3?.4:.18;c.stroke()
      }
      for(const [u,v,q,o] of dust){
        c.globalAlpha=.2+o*.6
        disk(l+u*step,top+v*h,h*(.003+q*.018)*(1+air),q>.25?'#fff':p.accent)
      }
      c.globalAlpha=1;c.fillStyle=p.ink
      c.font='500 '+Math.min(W*.031,H*.026)+'px "IBM Plex Mono", monospace';c.textAlign='center'
      c.fillText(samples[j].depth+' '+p.unit,mx,top+h+H*.059,step*.84)
    }
    c.strokeStyle=p.ink;c.lineWidth=Math.max(1.2,W*.002);c.strokeRect(x-h*.21,top-h*.074,h*.42,h*1.148)
  }
  api.resize((w,h)=>{
    W=w;H=h;step=Math.max(1,W*(W/H<1.18?.55:.366))
    const dpr=Math.min(2,1550/Math.max(1,w,h));cv.width=w*dpr;cv.height=h*dpr;c.setTransform(dpr,0,0,dpr,0,0)
    if(w*h)show(position)
  })
  function go(to){
    const from=position;to=Math.max(0,Math.min(n-1,to))
    api.tween(440,t=>show(from+(to-from)*(1-(1-t)**4)))
  }
  api.on(stage,'pointerdown',e=>{if(e.button||!e.isPrimary)return;api.stop();drag={x:e.clientX,start:position,id:e.pointerId};stage.setPointerCapture(e.pointerId)})
  api.on(stage,'pointermove',e=>{if(drag?.id===e.pointerId)show(drag.start+(drag.x-e.clientX)/step)})
  api.on(stage,'pointerup',e=>{
    if(drag?.id!==e.pointerId)return
    if(Math.abs(e.clientX-drag.x)<4){
      const delta=e.clientX-stage.getBoundingClientRect().left-W*(W/H<1.18?.5:.695)
      go(Math.abs(delta)>step*.5?index+Math.round(delta/step):(index+1)%n)
    }else go(index)
    drag=null
  })
  api.on(stage,'lostpointercapture',()=>{if(drag){drag=null;go(index)}})
  api.on(stage,'keydown',e=>{
    const v={ArrowLeft:index-1,ArrowRight:index+1,Home:0,End:n-1}[e.key]
    if(v!=null){e.preventDefault();api.stop();show(v)}
  })
  const seek=t=>show((n-1)*t)
  return {seek,play:()=>api.tween(p.duration,seek)}
}
