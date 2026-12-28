export const meta={
  id:'basalt-fault',title:'Basalt fault',kind:'text',
  tags:['geology','fracture','tectonic','mosaic'],
  use:'Split a festival name into interlocking pieces of volcanic rock.',
  interaction:'Tap to place the epicentre. Enter sends a fault through the middle of the name.',
  ratio:2,defaults:{text:'RIFT',paper:'#211d20',ink:'#f6e8df',accent:'#fa3d35',font:'Anton, Impact, sans-serif',duration:2040}
}

export function mount(root,p,api){
  api.css('button{display:block;width:100%;height:100%;background:none;cursor:crosshair;border:0;padding:0;touch-action:manipulation}button:focus-visible{outline-offset:-6px}canvas{display:block;width:100%;height:100%}')
  const button=api.el('button',{type:'button','aria-label':p.text+' · Split and rejoin the rock'},root)
  const scene=api.el('canvas',{'aria-hidden':'true'},button),ctx=scene.getContext('2d')
  const core=api.el('canvas'),m=core.getContext('2d',{willReadFrequently:true})
  const font='400 240px '+p.font,text=String(p.text).trim().replace(/\s+/gu,' ')
  const sat=x=>Math.max(0,Math.min(x,1))
  let w=0,h=0,ox=.52,oy=.56,phase=0,unit=0,cells=[]

  // Intersect half planes between sample sites to keep neighbouring edges identical.
  function polygon(site,sites){
    let poly=[[0,0],[w,0],[w,h],[0,h]]
    for(const s of sites){
      if(s===site)continue
      const dx=s.x-site.x,dy=s.y-site.y
      const k=(dx*(site.x+s.x)+dy*(site.y+s.y))*.5
      const cut=([x,y])=>dx*x+dy*y-k
      const next=[]
      let a=poly[poly.length-1],z=cut(a)
      for(const b of poly){
        const d=cut(b)
        if((d>0)!==(z>0)){
          const f=z/(z-d)
          next.push([a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f])
        }
        if(d<=0)next.push(b)
        a=b;z=d
      }
      poly=next
      if(!poly.length)break
    }
    return poly
  }
  function breakStone(){
    if(!w||!h)return
    m.clearRect(0,0,w,h)
    m.font=font
    const met=m.measureText(text),up=met.actualBoundingBoxAscent||170,down=met.actualBoundingBoxDescent||0
    const scale=Math.min(.827*w/Math.max(1,met.width),.686*h/Math.max(1,up+down))
    const span=met.width*scale
    unit=scale*(up+down)
    m.save()
    m.translate(w*.5,h*.5+(up-down)*scale*.5)
    m.scale(scale,scale)
    m.textAlign='center'
    m.fillStyle=p.accent
    m.fillText(text,0,0)
    m.restore()
    const sample=m.getImageData(0,0,w,h).data
    let seed=8463
    function random(){seed=Math.imul(seed,48271)>>>0;return seed/4294967296}
    const sites=[]
    for(let i=0;i<96;i++){
      const x=w*.5+(random()-.5)*Math.max(1,span)*1.04
      const y=h*.5+(random()-.5)*unit*1.1
      sites.push({x,y})
    }
    cells=[]
    for(const site of sites){
      const shape=polygon(site,sites)
      if(!shape.length)continue
      const xx=shape.map(a=>a[0]),yy=shape.map(a=>a[1])
      const left=Math.max(0,Math.floor(Math.min(...xx))),top=Math.max(0,Math.floor(Math.min(...yy)))
      const right=Math.min(w,Math.ceil(Math.max(...xx))),bottom=Math.min(h,Math.ceil(Math.max(...yy)))
      let visible=false
      for(let y=top;!visible&&y<bottom;y+=2)for(let x=left;x<right;x+=2){
        if(sample[(y*w+x)*4+3]>1){visible=true;break}
      }
      if(!visible)continue
      const plate=api.el('canvas')
      plate.width=right-left;plate.height=bottom-top
      const q=plate.getContext('2d')
      q.translate(-left,-top)
      q.drawImage(core,0,0)
      q.globalCompositeOperation='source-atop'
      q.fillStyle=p.ink
      q.fillRect(left,top,plate.width,plate.height)
      const g=q.createLinearGradient(left,top,site.x,bottom)
      g.addColorStop(0,'rgba(12,9,17,0)')
      g.addColorStop(1,'rgba(12,9,17,'+(.03+random()*.23)+')')
      q.fillStyle=g
      q.fillRect(left,top,plate.width,plate.height)
      q.beginPath()
      for(const pt of shape)q.lineTo(...pt)
      q.closePath()
      q.lineWidth=Math.max(.85,unit*(.0017+random()*.006))
      q.strokeStyle=p.accent
      q.stroke()
      q.globalCompositeOperation='destination-in'
      q.fillStyle=p.ink
      q.fill()
      cells.push({...site,left,top,plate,spin:(random()-.5)*.8,light:random()})
    }
    render()
  }
  function render(){
    if(!w||!h)return
    ctx.clearRect(0,0,w,h)
    ctx.drawImage(core,0,0)
    for(const f of cells){
      const dx=f.x-ox*w,dy=f.y-oy*h,r=Math.hypot(dx,dy)||1
      const delay=.30*Math.min(1,r/Math.max(1,.73*w))
      const q=sat((phase-delay)/.69)
      // Fast release, then a short damped rebound as the faces meet.
      const distance=Math.sin(Math.PI*q)**1.1*(1.17-.7*q)
      const rebound=Math.sin(q*5*Math.PI)*.17*Math.sin(q*Math.PI)
      const step=unit*(.075+.16*f.light)*(distance+rebound)
      ctx.save()
      ctx.translate(f.x+step*dx/r,f.y+step*dy/r-step*.18)
      ctx.rotate(f.spin*distance)
      ctx.scale(1-.12*distance,1-.12*distance)
      ctx.drawImage(f.plate,f.left-f.x,f.top-f.y)
      ctx.restore()
    }
  }
  function seek(t){phase=t;ox=.52;oy=.56;render()}
  function play(){api.tween(p.duration,seek)}
  api.on(button,'click',e=>{
    if(!e.detail){play();return}
    const b=button.getBoundingClientRect()
    ox=sat((e.clientX-b.left)/b.width);oy=sat((e.clientY-b.top)/b.height)
    api.tween(p.duration,t=>{phase=t;render()})
  })
  api.resize((x,y)=>{
    if(!x||!y)return
    const k=Math.min(2,1500/Math.max(x,y))
    scene.width=core.width=w=Math.max(1,Math.round(k*x))
    scene.height=core.height=h=Math.max(1,Math.round(k*y))
    breakStone()
  })
  root.ownerDocument.fonts.load(font,text).then(()=>{if(!api.signal.aborted)breakStone()}).catch(()=>{})
  return {seek,play}
}
