export const meta={
  id:'satin-sweep',title:'Satin sweep',kind:'component',
  tags:['identity design','sweep surface','trefoil','anchor points'],
  use:'Pull three lobes into a continuous sculpted emblem. Each handle deforms its own section of the centreline without separating the crossings.',
  interaction:'Pull any one of the three eyelets or nudge it with the arrow keys. Press Space to inspect the polished mark without guides. Escape restores symmetry.',
  ratio:1.32,defaults:{paper:'#18141c',ink:'#371333',accent:'#ca5b8b',highlight:'#ffebcd',radius:45,duration:2680}
}
export function mount(root,p,api){
  api.css('.form{position:absolute;inset:50% auto auto 50%;transform:translate(-50%,-50%);width:min(100cqw,132.25cqh);aspect-ratio:820/620}.form canvas,.form svg{width:100%;height:100%;position:absolute;inset:0;display:block}.eye{outline:none;cursor:grab;touch-action:none}.eye:active{cursor:grabbing}.eye:focus-visible .rim,.eye:hover .rim{stroke-width:6}.off .eye:not(:hover):not(:focus-visible){opacity:0}')
  const form=api.el('div',{class:'form'},root)
  const cv=api.el('canvas',{'aria-hidden':true},form)
  const c=cv.getContext('2d')
  const s=api.svg('svg',{viewBox:'0 0 820 620',role:'group','aria-label':'Shape the swept knot'},form)
  const clamp=(n,min,max)=>Math.max(min,Math.min(max,n))
  const R=clamp(Number(p.radius)||45,20,61)
  const {highlight}=p
  const pi=Math.PI,TAU=2*pi,N=282
  const basis=Array.from({length:N},(_,i)=>{
    const t=i/N*TAU
    return {x:410+98*(Math.sin(t)-2*Math.sin(2*t)),y:335-76*(Math.cos(t)+2*Math.cos(2*t)),z:-Math.sin(3*t),weights:[0,1,2].map(j=>((1+2*Math.cos(t-TAU*j/3))/3)**2)}
  })
  let offsets=[[16,-7],[12,21],[-19,7]],drag=null,clean=false
  const marks=['Top','Right','Left'].map((name,i)=>{
    const g=api.svg('g',{class:'eye',role:'button',tabindex:0,'aria-label':name+' lobe. Arrows to shape. Space to toggle guides.'},s)
    api.svg('circle',{r:16,fill:p.ink,opacity:.57},g)
    api.svg('circle',{class:'rim',r:15,fill:'none',stroke:highlight,'stroke-width':2.6},g)
    api.svg('circle',{r:3.5,fill:highlight},g)
    api.svg('circle',{r:33,fill:'transparent'},g)
    api.on(g,'pointerdown',e=>{
      if(drag||e.button!==0)return
      api.stop();drag={id:e.pointerId,x:e.clientX,y:e.clientY,a:offsets[i]}
      g.setPointerCapture(e.pointerId)
      show(true)
    })
    api.on(g,'pointermove',e=>{
      if(e.pointerId!==drag?.id)return
      const k=s.getScreenCTM().a
      edit(i,drag.a[0]+(e.clientX-drag.x)/k,drag.a[1]+(e.clientY-drag.y)/k)
    })
    api.on(g,'lostpointercapture',()=>drag=null)
    api.on(g,'keydown',e=>{
      if(e.key===' '||e.key==='Enter'){e.preventDefault();show(clean);return}
      if(e.key==='Escape'){api.stop();show(true);draw([[0,0],[0,0],[0,0]]);return}
      const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key]
      if(d){
        api.stop();e.preventDefault();show(true)
        edit(i,offsets[i][0]+d[0]*5,offsets[i][1]+d[1]*5)
      }
    })
    return g
  })
  const palette=basis.map(({z})=>[p.ink,p.accent,p.highlight].map(color=>{
    if(z>=0||!/^#[\da-f]{6}$/i.test(color))return color
    const rgb=color.slice(1).match(/../g).map(ch=>Math.round(parseInt(ch,16)*(1+.40*z)))
    return 'rgb('+rgb.join(',')+')'
  }))
  function show(visible){clean=!visible;form.classList.toggle('off',clean)}
  function edit(i,x,y){
    const shift=[clamp(x,-66,66),clamp(y,i?-66:-34,i?53:64)]
    draw(offsets.map((v,k)=>k===i?shift:v))
  }
  function draw(delta){
    offsets=delta
    const spine=basis.map(({x,y,z,weights})=>{
      for(let j=0;j<3;j++){x+=delta[j][0]*weights[j];y+=delta[j][1]*weights[j]}
      return {x,y,z}
    })
    const ring=spine.map(({x,y,z},i)=>{
      const before=spine[(i+N-1)%N],after=spine[(i+1)%N]
      const dx=after.x-before.x,dy=after.y-before.y,l=Math.max(.001,Math.hypot(dx,dy))
      const nx=-dy/l,ny=dx/l,r=R*(1+.11*z)
      return {i,x,y,nx,ny,z,r}
    })
    marks.forEach((g,i)=>{
      const pt=spine[i*N/3]
      g.setAttribute('transform','translate('+pt.x+' '+pt.y+')')
    })
    const scale=cv.width/820
    c.setTransform(scale,0,0,cv.height/620,0,0)
    c.clearRect(0,0,820,620)
    // Sort short ruled strips by depth. The stripe follows the moving
    // tangent, so the reflection slides independently of the handles.
    for(const a of [...ring].sort((a,b)=>a.z-b.z)){
      const b=ring[(a.i+1)%N]
      const [ink,accent,light]=palette[a.i]
      const mid=.43-.16*a.ny-.115*a.nx+.042*a.z
      const grad=c.createLinearGradient(a.x-a.nx*a.r,a.y-a.ny*a.r,a.x+a.nx*a.r,a.y+a.ny*a.r)
      for(const [h,color] of [[0,light],[.019,accent],[.063,ink],[mid*.58,accent],[mid-.054,accent],[mid-.009,light],[mid+.016,light],[mid+.116,accent],[mid+.196,ink],[.932,ink],[.953,accent],[.964,light],[.982,ink],[1,accent]]){
        grad.addColorStop(clamp(h,0,1),color)
      }
      const dx=(b.x-a.x)*.14,dy=(b.y-a.y)*.14
      c.beginPath()
      c.moveTo(a.x-a.nx*a.r-dx,a.y-a.ny*a.r-dy)
      c.lineTo(a.x+a.nx*a.r-dx,a.y+a.ny*a.r-dy)
      c.lineTo(b.x+b.nx*b.r+dx,b.y+b.ny*b.r+dy)
      c.lineTo(b.x-b.nx*b.r+dx,b.y-b.ny*b.r+dy)
      c.closePath()
      c.fillStyle=grad;c.fill()
    }
  }
  function seek(t){
    const a=t*t*(3-2*t)*Math.PI
    draw([[16+44*Math.sin(2*a)-22*(1-Math.cos(a)),-7+57*Math.sin(a)],
      [12-72*Math.sin(a)+18*(1-Math.cos(a)),21-73*Math.sin(a)],
      [-19+68*Math.sin(a)-12*(1-Math.cos(a)),7+37*Math.sin(2*a)]])
  }
  api.resize(()=>{
    const w=clamp(form.getBoundingClientRect().width*1.7,480,1560)
    cv.width=Math.round(w);cv.height=Math.round(w*620/820)
    draw(offsets)
  })
  return {seek,play(){api.tween(p.duration,seek)}}
}
