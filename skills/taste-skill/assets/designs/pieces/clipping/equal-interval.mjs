export const meta={
  id:'equal-interval',title:'Equal interval',kind:'component',ratio:1.75,
  tags:['smart guides','alignment','photography','spacing'],
  use:'Position a fashion photograph between two fixed frames. Both gutters are measured live and the moving frame catches the shared centreline.',
  interaction:'Move the centre photograph or use the arrow keys. Hold Shift with an arrow to step by ten. Home centres the frame.',
  defaults:{paper:'#ebedf0',ink:'#211d2b',accent:'#d61373',font:'IBM Plex Mono, monospace',images:['@fashion/4','@fashion/0','@fashion/1'],offset:[0,0],duration:3400}
}
export function mount(root,p,api){
  api.css('svg{display:block;width:100%;height:100%;user-select:none;outline:none}.piece{cursor:move;touch-action:none}.piece:active~.pointer{display:none}.guides,.pointer{pointer-events:none}svg:focus-visible .bounding{stroke-width:4}')
  const svg=api.svg('svg',{tabindex:0,role:'group','aria-label':'Position the centre photograph with the arrow keys'},root)
  const ink='var(--ink)',pink='var(--accent)',paper='var(--paper)'
  const set=(e,a)=>{for(const [k,v] of Object.entries(a))e.setAttribute(k,v)}
  const path=(g,d,c,w)=>api.svg('path',{d,fill:'none',stroke:c,'stroke-width':w},g)
  const images=p.images||[]
  function picture(g,i){
    return api.svg('image',{href:images[i%Math.max(1,images.length)],preserveAspectRatio:'xMidYMid slice'},g)
  }
  const ends=[picture(svg,0),picture(svg,2)]
  const piece=api.svg('g',{class:'piece'},svg)
  const photo=picture(piece,1)
  const bound=api.svg('rect',{class:'bounding',fill:'transparent',stroke:ink,'stroke-width':1.8},piece)
  const corners=Array.from({length:4},()=>api.svg('rect',{width:8,height:8,stroke:ink,'stroke-width':1.5,fill:'#fff'},piece))
  const guides=api.svg('g',{class:'guides'},svg)
  const centerLine=path(guides,'',pink,1.3)
  const baseline=path(guides,'',pink,1.45)
  const marks=[-1,1].map(()=>{
    const fence=path(guides,'',pink,1.35)
    const tag=api.svg('g',{},guides)
    api.svg('rect',{x:-18,y:-12,width:36,height:24,rx:3,fill:pink},tag)
    const value=api.svg('text',{fill:'#fff',y:5,'font-weight':600,'font-size':15,'text-anchor':'middle'},tag)
    return {fence,tag,value}
  })
  const pointer=api.svg('g',{class:'pointer'},svg)
  api.svg('path',{d:'M0 0 3 35 12 26 19 41 27 37 19 23 32 22Z',fill:ink,stroke:'#fff','stroke-width':3,'stroke-linejoin':'round'},pointer)
  api.svg('path',{d:'M31 33H49M40 24V42M34 30L31 33 34 36M46 30L49 33 46 36M37 27L40 24 43 27M37 39L40 42 43 39',fill:'none',stroke:ink,'stroke-width':2.5},pointer)
  let vertical=false,delta=0,cross=0,drag=null
  const xy=(u,v)=>vertical?[v,u]:[u,v]
  function rectangle(u,v,w,h){
    const [x,y]=xy(u-w/2,v-h/2),[width,height]=xy(w,h)
    return {x,y,width,height}
  }
  let lastVertical,emitting=false
  function position(du,dv,snap=false){
    const cap=(n,r)=>Math.max(-r,Math.min(r,snap&&Math.abs(n)<8?0:Math.round(n)))
    const nextDelta=cap(du,61),nextCross=cap(dv,46)
    const changed=nextDelta!==delta||nextCross!==cross
    if(!changed&&lastVertical===vertical)return
    const announce=changed&&lastVertical!==undefined&&!emitting
    lastVertical=vertical;delta=nextDelta;cross=nextCross
    const main=372+delta,level=210+cross
    const box=rectangle(main,level,200,286)
    set(photo,box);set(bound,box)
    corners.forEach((g,i)=>set(g,{x:box.x+(i%2)*box.width-4,y:box.y+Math.floor(i/2)*box.height-4}))
    set(centerLine,{d:delta===0?'M'+xy(372,10)+'L'+xy(372,410):''})
    set(baseline,{d:cross===0?'M'+xy(15,210)+'L'+xy(729,210):''})
    marks.forEach(({fence,tag,value},i)=>{
      const a=i?main+100:194,b=i?550:main-100
      const mid=(a+b)/2
      const d='M'+xy(a,188)+'L'+xy(a,232)+'M'+xy(b,188)+'L'+xy(b,232)+'M'+xy(a,210)+'L'+xy(b,210)
      set(fence,{d})
      const [x,y]=xy(mid,184)
      set(tag,{transform:'translate('+x+' '+y+')'})
      value.textContent=b-a
    })
    set(pointer,{transform:'translate('+(box.x+box.width*.72)+' '+(box.y+box.height*.7)+')'})
    set(svg,{'aria-label':'Move the centre photograph. Gaps '+(78+delta)+' and '+(78-delta)+' pixels. Cross-axis offset '+cross+' pixels.'})
    if(announce){
      emitting=true
      try{root.dispatchEvent(new CustomEvent('input',{bubbles:true,composed:true,detail:{delta,cross}}))}
      finally{emitting=false}
    }
  }
  const initial=[Number(p.offset?.[0])||0,Number(p.offset?.[1])||0]
  delta=initial[0];cross=initial[1]
  api.resize((w,h)=>{
    vertical=w<h
    set(svg,{viewBox:vertical?'0 0 420 744':'0 0 744 420'})
    ends.forEach((image,i)=>set(image,rectangle(i?629:115,210,158,228)))
    position(delta,cross)
  })
  const location=e=>{
    const pt=svg.createSVGPoint()
    pt.x=e.clientX;pt.y=e.clientY
    const a=pt.matrixTransform(svg.getScreenCTM().inverse())
    return xy(a.x,a.y)
  }
  api.on(piece,'pointerdown',e=>{
    if(drag||e.button!==0)return
    api.stop();drag={id:e.pointerId,from:location(e),delta,cross};piece.setPointerCapture(e.pointerId)
  })
  api.on(piece,'pointermove',e=>{
    if(drag?.id!==e.pointerId)return
    const [u,v]=location(e)
    position(drag.delta+u-drag.from[0],drag.cross+v-drag.from[1],true)
  })
  api.on(piece,'lostpointercapture',()=>{drag=null})
  api.on(svg,'keydown',e=>{
    const k=e.key
    if(!['ArrowLeft','ArrowUp','ArrowDown','ArrowRight','Home'].includes(k))return
    api.stop();e.preventDefault()
    const step=e.shiftKey?10:1,[du,dv]=xy((k==='ArrowRight')-(k==='ArrowLeft'),(k==='ArrowDown')-(k==='ArrowUp'))
    if(k==='Home')position(0,0)
    else position(delta+step*du,cross+step*dv)
  })
  function seek(t){
    const times=[initial,[-52,-35],[58,45],[0,0]],j=Math.min(2,Math.floor(t*3))
    const f=.5-.5*Math.cos(Math.PI*(t*3-j))
    const values=times[j].map((x,i)=>x+f*(times[j+1][i]-x))
    position(...values,true)
  }
  return {seek,play(){api.tween(p.duration,seek)}}
}
