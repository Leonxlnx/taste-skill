export const meta={
  id:'nido-di-pasta',title:'Nido di pasta',kind:'component',ratio:1.26,
  tags:['pasta','dimension','ribbon','sculpture'],
  use:'Compare the widths of three pasta cuts using a continuous knot of egg dough.',
  interaction:'Pull sideways to turn the knot, tap to change the cut or press the arrow keys to browse widths.',
  defaults:{paper:'#142c23',ink:'#fcf1c8',accent:'#ffcf52',font:'Instrument Serif, Georgia, serif',cuts:['Linguine','Tagliatelle','Pappardelle'],widths:[3,7,18],duration:3400}
}
export function mount(root,p,api){
  api.css(`
    .dough{position:absolute;inset:0;cursor:grab;user-select:none;touch-action:pan-y;outline-offset:-4px}
    .dough:active{cursor:grabbing}
    canvas{display:block;width:100%;height:100%}
    .cut{position:absolute;bottom:5%;left:5%;right:5%;display:flex;align-items:center;justify-content:center;gap:3cqmin;white-space:nowrap;line-height:1;font-size:min(10.7cqh,11.8cqw);letter-spacing:-.043em}
    .cut span{overflow:hidden;text-overflow:ellipsis;padding-bottom:.06em}
    .cut small{font:500 min(2.6cqh,3cqw)/1 'IBM Plex Mono',monospace;letter-spacing:-.05em;color:var(--accent);display:flex;align-items:center;gap:2.4cqmin}
    small:before{content:'';width:5cqmin;height:1px;background:currentColor}
  `)
  const cuts=p.cuts?.length?p.cuts:meta.defaults.cuts
  const widths=cuts.map((_,i)=>Math.min(32,Math.max(1,Number(p.widths?.[i])||[3,7,18][i%3])))
  const dough=api.el('div',{class:'dough',tabindex:'0',role:'slider','aria-label':'Pasta cut','aria-valuemin':'1','aria-valuemax':cuts.length},root)
  const plate=api.el('canvas',{'aria-hidden':'true'},dough),ctx=plate.getContext('2d')
  const cut=api.el('div',{class:'cut','aria-hidden':'true'},dough)
  const name=api.el('span',{},cut),label=api.el('small',{},cut)
  const initial=Math.min(1,cuts.length-1)
  let index=-1,phase=.38,drag
  const n=228,turn=2*Math.PI,mod=i=>(i%cuts.length+cuts.length)%cuts.length
  // Project a trefoil and build a moving orthonormal frame along the dough.
  function point(a,b){
    const x=Math.sin(a)+2*Math.sin(2*a),y=Math.cos(a)-2*Math.cos(2*a),z=-Math.sin(3*a)
    const f=.23*Math.cos(b)
    return [(x*Math.cos(b)-y*Math.sin(b))*1.12,(x*Math.sin(b)+y*Math.cos(b))*Math.cos(f)+z*Math.sin(f),z*Math.cos(f)-(x*Math.sin(b)+y*Math.cos(b))*Math.sin(f)]
  }
  ctx.fillStyle=p.accent
  ctx.fillRect(0,0,1,1)
  const color=Array.from(ctx.getImageData(0,0,1,1).data).slice(0,3)
  function shade(t){
    return 'rgb('+color.map((v,i)=>Math.round(t<1?v*Math.pow(t,1+.28*i):v+(255-v)*Math.min(1,t-1))).join(',')+')'
  }
  const colors=Array.from({length:601},(_,i)=>shade(i/300))
  const tone=t=>colors[Math.min(600,Math.max(0,Math.round(t*300)))]
  function draw(b,i){
    phase=b
    if(i!==index){
      index=i
      name.textContent=cuts[i];label.textContent=widths[i]+' mm'
      dough.setAttribute('aria-valuenow',i+1)
      dough.setAttribute('aria-valuetext',cuts[i]+', '+label.textContent)
    }
    const width=widths[i],count=Math.max(2,Math.min(13,Math.round(40/width)))
    const sections=[]
    let minX=10,maxX=-10,minY=10,maxY=-10
    for(let k=0;k<=n;k++){
      const a=k*turn/n,p0=point(a,b),p1=point(a+.0001,b)
      const dx=p1[0]-p0[0],dy=p1[1]-p0[1],dz=p1[2]-p0[2]
      const planar=Math.hypot(dx,dy),depth=dz/Math.hypot(dx,dy,dz)
      const twist=.97*Math.sin(3*a+.9*b)+.3*Math.sin(5*a-.7*b)
      const nx=(-dy*Math.cos(twist)+dx*depth*Math.sin(twist))/planar
      const ny=(dx*Math.cos(twist)+dy*depth*Math.sin(twist))/planar
      const light=.84-.23*Math.sin(twist)*(-.65*nx-.75*ny)+.24*p0[2]+.16*Math.cos(twist*2-.45)
      const row=[]
      for(let j=0;j<count;j++){
        const d=1.48/count
        const center=d*(j-(count-1)/2)+.052*Math.sin(2*a+j*.83+b)
        const edge=d*(.441+.016*Math.cos(j+a*17))
        const x=p0[0]+nx*center,y=p0[1]+ny*center
        minX=Math.min(minX,x-Math.abs(edge*nx));maxX=Math.max(maxX,x+Math.abs(edge*nx))
        minY=Math.min(minY,y-Math.abs(edge*ny));maxY=Math.max(maxY,y+Math.abs(edge*ny))
        row.push({x,y,z:p0[2]+.12*center*Math.sin(twist),ux:nx*edge,uy:ny*edge,l:Math.max(.26,light+.065*Math.sin(j+5*a+b))})
      }
      sections.push(row)
    }
    const mesh=[]
    for(let k=0;k<n;k++)for(let j=0;j<count;j++){
      const a=sections[k][j],b=sections[k+1][j]
      mesh.push({a,b,z:a.z+b.z})
    }
    const W=plate.width,H=plate.height
    const scale=Math.min(.91*W/(maxX-minX),.72*H/(maxY-minY))
    ctx.clearRect(0,0,W,H)
    ctx.save()
    ctx.translate(W*.5,H*.424)
    ctx.scale(scale,scale)
    ctx.translate(-(maxX+minX)*.5,-(maxY+minY)*.5)
    for(const {a,b} of mesh.sort((u,v)=>u.z-v.z)){
      const len=Math.max(.001,Math.hypot(b.x-a.x,b.y-a.y)*scale)
      const dx=(b.x-a.x)*.69/len,dy=(b.y-a.y)*.69/len
      const gradient=ctx.createLinearGradient(a.x-a.ux,a.y-a.uy,a.x+a.ux,a.y+a.uy)
      const light=(a.l+b.l)/2
      gradient.addColorStop(0,tone(light*.72))
      gradient.addColorStop(.065,tone(light*1.14))
      gradient.addColorStop(.49,tone(light))
      gradient.addColorStop(.92,tone(light*.91))
      gradient.addColorStop(1,tone(light*.56))
      ctx.fillStyle=gradient
      ctx.beginPath()
      ctx.moveTo(a.x-a.ux-dx,a.y-a.uy-dy)
      ctx.lineTo(a.x+a.ux-dx,a.y+a.uy-dy)
      ctx.lineTo(b.x+b.ux+dx,b.y+b.uy+dy)
      ctx.lineTo(b.x-b.ux+dx,b.y-b.uy+dy)
      ctx.closePath();ctx.fill()
    }
    ctx.restore()
  }
  api.resize((w,h)=>{
    const ratio=Math.min(2,1450/Math.max(1,w,h))
    plate.width=Math.max(1,Math.round(w*ratio));plate.height=Math.max(1,Math.round(h*ratio))
    draw(phase,index<0?initial:index)
  })
  const ease=t=>t*t*(3-2*t)
  function advance(end,delta){
    const start=phase,current=index
    api.tween(p.duration*.32,t=>draw(start+delta*ease(t),t<.42?current:end))
    if(current!==end)root.dispatchEvent(new CustomEvent('select',{detail:{index:end},bubbles:true,composed:true}))
  }
  api.on(dough,'pointerdown',e=>{
    if(drag||e.button!==0)return
    api.stop();drag={id:e.pointerId,x:e.clientX,from:phase};dough.setPointerCapture(e.pointerId)
  })
  api.on(dough,'pointermove',e=>{
    if(e.pointerId!==drag?.id)return
    const dx=e.clientX-drag.x
    if(Math.abs(dx)>3)drag.moved=true
    if(drag.moved)draw(drag.from+dx*4/Math.max(1,dough.clientWidth),index)
  })
  api.on(dough,'pointerup',e=>{
    if(e.pointerId!==drag?.id)return
    if(!drag.moved)advance(mod(index+1),1.6)
    drag=null
  })
  for(const key of ['lostpointercapture','pointercancel'])api.on(dough,key,e=>{if(e.pointerId===drag?.id)drag=null})
  api.on(dough,'keydown',e=>{
    const d={ArrowLeft:-1,ArrowRight:1,ArrowUp:1,ArrowDown:-1,' ':1,Enter:1,Home:-index,End:cuts.length-index-1}[e.key]
    if(d==null)return
    e.preventDefault();advance(mod(index+d),Math.sign(d)*1.6)
  })
  function seek(t){draw(.38+4.4*ease(t),mod(initial+Math.floor(2.99*t)))}
  return {seek,play(){api.tween(p.duration,seek)}}
}
