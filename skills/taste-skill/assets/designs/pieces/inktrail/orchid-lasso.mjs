export const meta={
  id:'orchid-lasso',title:'Orchid lasso',kind:'component',ratio:1.38,
  tags:['paper','photomontage','freehand','collage'],
  use:'Tear a piece out of a portrait and reposition it over another exposure.',
  interaction:'Draw a loop on the print, then drag the loose piece. Tap or press Space to lift it or set it down. Arrows reposition the paper. Enter changes the photograph underneath. Escape restores the original cut.',
  defaults:{paper:'#fff8e4',ink:'#171510',accent:'#e5f65e',
    images:['@fashion/4','@garden/0','@garden/7','@coast/6'],duration:3280}
}
export function mount(root,p,api){
  api.css(`
    .lasso{position:absolute;inset:0;width:100%;height:100%;display:block;cursor:crosshair;touch-action:pan-y}
    .lasso:active{cursor:grabbing}.lasso:focus-visible{outline-offset:-5px;outline-color:var(--accent)}
  `)
  const canvas=api.el('canvas',{class:'lasso',role:'group',tabindex:0,'aria-label':meta.interaction},root)
  const c=canvas.getContext('2d')
  const {min,max,sin,cos,hypot,PI}=Math
  const clamp=(n,a=0,b=1)=>max(a,min(n,b))
  const smooth=t=>clamp(t)**2*(3-2*clamp(t))
  const mix=(a,b,t)=>a+(b-a)*t
  const photos=p.images.map(src=>{
    const im=api.el('img',{alt:''})
    api.on(im,'load',()=>render());im.src=src;return im
  })
  let W=1,H=1,span=1,mask=null,offset=[.256,.295,-.322],centre=[.48,.5],selected=1%photos.length,hand=null,cut=[]
  function trace(points){
    const torn=new Path2D()
    let x=0,y=0,m=0
    for(let i=0;i<points.length;i++){
      const [u,v]=points[i],b=points[(i+1)%points.length]
      x+=u;y+=v
      const dx=(b[0]-u)*W,dy=(b[1]-v)*H
      const len=max(.1,hypot(dx,dy)),n=max(1,Math.ceil(len/max(1.7,span*.0028)))
      for(let j=0;j<n;j++){
        m++
        const grain=span*(sin(m*78.61)*.0019+cos(m*.361)*.002+cos(m*3.17)*.0018)
        torn.lineTo(u*W+dx*j/n-grain*dy/len,v*H+dy*j/n+grain*dx/len)
      }
    }
    torn.closePath()
    centre=[x/points.length,y/points.length]
    mask=torn
  }
  function picture(i){
    const im=photos[i]
    if(!im?.naturalWidth)return
    const scale=max(W/im.naturalWidth,H/im.naturalHeight)
    const w=im.naturalWidth*scale,h=im.naturalHeight*scale
    c.drawImage(im,(W-w)*.5,(H-h)*(i?.5:.181),w,h)
  }
  function render(){
    c.fillStyle=p.ink;c.fillRect(0,0,W,H)
    picture(0)
    if(!mask)return
    const [x,y,angle]=offset
    const amount=clamp(hypot(x,y)*8)
    c.save()
    c.clip(mask,'evenodd')
    c.fillStyle=p.paper;c.fillRect(0,0,W,H)
    picture(selected)
    c.strokeStyle=p.paper;c.lineWidth=.014*span;c.stroke(mask)
    c.restore()
    c.save()
    const a=centre[0]*W,b=centre[1]*H
    c.translate(a+x*W,b+y*H);c.rotate(angle);c.translate(-a,-b)
    c.shadowColor='#080a0b96';c.shadowBlur=.041*span*amount
    c.shadowOffsetX=span*.019*amount;c.shadowOffsetY=span*.046*amount
    c.fillStyle=p.paper;c.fill(mask,'evenodd')
    c.shadowColor='transparent'
    c.lineWidth=.012*span*amount;c.strokeStyle=p.paper
    if(amount>.01)c.stroke(mask)
    c.clip(mask,'evenodd')
    picture(0)
    c.restore()
    if(hand?.mode==='trace'&&hand.line.length>1){
      c.save();c.beginPath()
      for(const [u,v] of hand.line)c.lineTo(W*u,H*v)
      c.lineWidth=max(span*.003,1.5);c.strokeStyle=p.accent;c.stroke()
      c.setLineDash([span*.008,span*.01]);c.closePath();c.stroke()
      c.restore()
    }
  }
  function starter(){
    const base=H/W>1?.36:.352
    return [[.14,-.178],[.246,-.231],[.343,-.188],[.429,-.134],[.48,-.134],[.551,-.05],
      [.632,-.018],[.724,.031],[.684,.22],[.622,.26],[.54,.244],[.47,.219],[.393,.216],
      [.284,.149],[.181,.097],[.125,.022]].map(([x,y])=>[x,base+y])
  }
  function raised(){return centre[0]>.58?[-.274,.148,.22]:[.256,.295,-.322]}
  function lift(){
    const start=offset
    const to=hypot(start[0],start[1])<.018?raised():[0,0,0]
    api.tween(685,t=>{
      const u=smooth(t)
      offset=to.map((v,i)=>mix(start[i],v,u))
      offset[1]-=.043*sin(t*PI)
      offset[2]+=.073*sin(t*PI)
      render()
    })
  }
  function change(){
    selected=photos.length>1?1+selected%(photos.length-1):0
    root.dispatchEvent(new CustomEvent('select',{detail:{index:selected},bubbles:true,composed:true}))
    if(hypot(...offset)<.02)lift()
    else render()
  }
  function locate(e){
    const b=canvas.getBoundingClientRect()
    return [clamp((e.clientX-b.left)/b.width),clamp((e.clientY-b.top)/b.height)]
  }
  function loose(u,v){
    const dx=(u-offset[0]-centre[0])*W,dy=(v-offset[1]-centre[1])*H
    const a=offset[2]
    return c.isPointInPath(mask,centre[0]*W+dx*cos(a)+dy*sin(a),centre[1]*H+dy*cos(a)-dx*sin(a),'evenodd')
  }
  function place(x,y,a){
    offset=[clamp(x,.062-centre[0],.938-centre[0]),clamp(y,.06-centre[1],.94-centre[1]),a]
    render()
  }
  api.on(canvas,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop()
    const [u,v]=locate(e)
    hand={mode:loose(u,v)?'move':'trace',line:[[u,v]],u,v,offset}
    canvas.setPointerCapture(e.pointerId)
  })
  api.on(canvas,'pointermove',e=>{
    if(!e.isPrimary)return
    const [u,v]=locate(e)
    if(!hand){canvas.style.cursor=loose(u,v)?'grab':'crosshair';return}
    if(hand.mode==='move'){
      const [x,y,a]=hand.offset
      place(x+u-hand.u,y+v-hand.v,a+.39*(u-hand.u))
    }else{
      const last=hand.line.at(-1)
      if(hypot((u-last[0])*W,(v-last[1])*H)<span*.009)return
      hand.line.push([u,v])
      if(hand.line.length>220)hand.line=hand.line.filter((_,i)=>!(i%2))
      render()
    }
  })
  api.on(canvas,'pointerup',e=>{
    if(!e.isPrimary||!hand)return
    const [u,v]=locate(e),h=hand
    hand=null
    if(h.mode==='move'){
      if(hypot(u-h.u,v-h.v)<.012)lift()
      return
    }
    const area=Math.abs(h.line.reduce((n,[x,y],i)=>{
      const b=h.line[(i+1)%h.line.length]
      return n+x*b[1]-y*b[0]
    },0))
    if(area>.013){
      cut=h.line;trace(cut);offset=[0,0,0]
      lift()
    }else if(c.isPointInPath(mask,u*W,v*H,'evenodd'))change()
    else lift()
  })
  api.on(canvas,'pointercancel',()=>{hand=null;render()})
  api.on(canvas,'keydown',e=>{
    const d={ArrowLeft:[-.042,0],ArrowRight:[.042,0],ArrowUp:[0,-.042],ArrowDown:[0,.042]}[e.key]
    api.stop()
    if(d)place(offset[0]+d[0],offset[1]+d[1],offset[2])
    else if(e.key===' ')lift()
    else if(e.key==='Enter')change()
    else if(e.key==='Escape')seek(0)
    else return
    e.preventDefault()
  })
  api.resize((w,h)=>{
    const k=min(2,1750/max(w,h,1))
    W=canvas.width=max(1,Math.round(w*k));H=canvas.height=max(1,Math.round(h*k))
    span=min(W,H)
    trace(cut.length?cut:starter());render()
  })
  function seek(t){
    if(cut.length){cut=[];trace(starter())}
    hand=null
    const u=smooth(t*2.88),v=smooth((t-.358)/.642)
    offset=[.256*(1-u)-.125*v,.295*(1-u)+.327*v,-.322*(1-u)+.195*v]
    offset[1]-=.157*sin(PI*v)
    render()
  }
  return {seek,play:()=>api.tween(p.duration,seek)}
}
