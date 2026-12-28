export const meta={
  id:'spot-pull',title:'Spot pull',kind:'component',
  tags:['screen print','halftone','registration','portraiture'],
  use:'Align a second halftone plate over a portrait, or deliberately leave the two impressions out of register.',
  interaction:'Pull the portrait to shift the spot plate. Turn either red registration mark around its opposite number to square the impression. Arrow keys move the plate, Shift with arrows rotates it. Space snaps it home.',
  ratio:1.41,defaults:{paper:'#fff4d4',ink:'#161d2e',accent:'#fa3d2c',images:['@fashion/4'],frequency:116,focusY:.32,duration:1900}
}
export function mount(root,p,api){
  api.css('.stock,.proof,.plate,.marks{position:absolute;inset:0}.stock{isolation:isolate;outline-offset:-4px;cursor:grab;user-select:none;touch-action:none}.stock:active{cursor:grabbing}.plate,.marks{width:100%;height:100%;display:block}.plate{position:absolute;width:136%;height:136%;inset:-18%}.proof{mix-blend-mode:multiply;pointer-events:none;transform-origin:center}.marks{pointer-events:none}.cross{pointer-events:all;cursor:alias;touch-action:none;outline:0}.cross:hover .outer,.cross:focus-visible .outer{stroke-width:4}.stock:focus-visible{outline:2px solid var(--ink)}')
  const stock=api.el('div',{class:'stock',tabindex:0,role:'group','aria-label':'Spot plate. Arrows move it, Shift rotates, Space registers.'},root)
  const photo=api.el('img',{alt:'',hidden:true},root)
  const sample=api.el('canvas')
  const scan=sample.getContext('2d',{willReadFrequently:true})
  const base=api.el('div',{class:'proof'},stock)
  const black=api.el('canvas',{class:'plate'},base)
  const plate=api.el('div',{class:'proof'},stock)
  const red=api.el('canvas',{class:'plate'},plate)
  const marks=api.svg('svg',{class:'marks'},stock)
  const movable=api.svg('g',{},marks)
  let w=1,h=1,R=1,drag,pose=[-.033,.019,-.046]
  const clamp=(n,a,b)=>Math.max(a,Math.min(n,b))
  const cross=(parent,i,ink,enable)=>{
    const g=api.svg('g',{stroke:ink,fill:'none','stroke-width':enable?2.3:1.6,class:enable?'cross':null,tabindex:enable?0:null,role:enable?'button':null,'aria-label':enable?(i?'Right':'Left')+' registration mark. Use Shift and arrows to turn.':null},parent)
    const paths='M-26 0H26M0 -26V26'
    if(!enable)api.svg('circle',{r:24,fill:p.paper,opacity:.84,stroke:'none'},g)
    api.svg('circle',{class:'outer',r:15.5},g)
    api.svg('path',{d:paths},g)
    if(enable){
      api.svg('circle',{r:36,stroke:'none',fill:'transparent'},g)
      api.on(g,'pointerdown',e=>start(e,i))
      api.on(g,'keydown',e=>{if(e.key==='Enter'){e.preventDefault();home()}})
    }
    return g
  }
  const fixed=[cross(marks,0,p.ink,false),cross(marks,1,p.ink,false)]
  marks.appendChild(movable)
  const pins=[cross(movable,0,p.accent,true),cross(movable,1,p.accent,true)]
  function press(){
    if(!photo.naturalWidth)return
    const scale=Math.min(2,1180/Math.max(1,w,h))
    const W=sample.width=Math.ceil(1.36*w*scale),H=sample.height=Math.ceil(1.36*h*scale)
    const k=Math.max(W/photo.naturalWidth,H/photo.naturalHeight)
    const a=photo.naturalWidth*k,b=photo.naturalHeight*k
    scan.drawImage(photo,(W-a)/2,(H-b)*clamp(+p.focusY||0,0,1),a,b)
    let raw
    try{raw=scan.getImageData(0,0,W,H).data}catch{
      for(const canvas of [black,red]){
        canvas.width=W;canvas.height=H
        const c=canvas.getContext('2d')
        c.filter=canvas===red?'sepia(1) saturate(4)':'grayscale(1)'
        c.drawImage(sample,0,0)
      }
      return
    }
    function screen(canvas,angle,freq,ink,spot){
      canvas.width=W;canvas.height=H
      const c=canvas.getContext('2d')
      c.fillStyle=ink
      const size=Math.max(2.4,Math.max(W,H)/1.36/freq)
      const u=size*Math.cos(angle),v=size*Math.sin(angle)
      const n=Math.ceil(Math.hypot(W,H)*.5/size)+2
      for(let j=-n;j<=n;j++){
        c.beginPath()
        for(let i=-n;i<=n;i++){
          const x=W*.5+i*u-j*v,y=H*.5+i*v+j*u
          if(x<0||x>=W||y<0||y>=H)continue
          const t=4*(Math.floor(y)*W+Math.floor(x))
          const t0=(raw[t]*.24+raw[t+1]*.67+raw[t+2]*.09)/255
          const coverage=spot?clamp((.88-t0)*1.95,0,1):clamp((.62-t0)*1.89,0,1)
          if(coverage<=.008)continue
          const r=size*(Math.sqrt(coverage/Math.PI)+Math.max(0,coverage-.77)*.67)
          c.moveTo(x+r,y)
          c.arc(x,y,r,0,2*Math.PI)
        }
        c.fill()
      }
    }
    const freq=clamp(Number(p.frequency)||116,35,190)
    screen(black,.7854,freq,p.ink,false)
    screen(red,-.262,freq*.89,p.accent,true)
  }
  function draw([a,b,t]){
    pose=[clamp(a,-.08,.08),clamp(b,-.08,.08),clamp(t,-.14,.14)]
    const [x,y,z]=pose
    plate.style.transform='translate('+(x*100)+'%,'+(y*100)+'%) rotate('+z+'rad)'
    movable.setAttribute('transform','translate('+(x*w)+' '+(y*h)+') rotate('+(z*180/Math.PI)+' '+(w*.5)+' '+(h*.5)+')')
  }
  function start(e,i){
    if(drag||e.button!==0)return
    api.stop()
    stock.setPointerCapture(e.pointerId)
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,a:pose.slice(),pin:i}
    if(i!=null){
      const [x,y,t]=pose
      const r=(i?-.374:.374)*w
      drag.pivot=[x*w+r*Math.cos(t),y*h+r*Math.sin(t)]
      drag.r=r
    }
    e.stopPropagation()
  }
  api.on(stock,'pointerdown',e=>start(e,null))
  api.on(stock,'pointermove',e=>{
    if(drag?.id!==e.pointerId)return
    const [x,y,t]=drag.a
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y
    if(drag.pin==null){draw([x+dx/w,y+dy/h,t]);return}
    const r=drag.r
    const a=clamp(t-dy/(2*r),-.14,.14)
    draw([(drag.pivot[0]-r*Math.cos(a))/w,(drag.pivot[1]-r*Math.sin(a))/h,a])
  })
  api.on(stock,'lostpointercapture',()=>{
    drag=null
    if(pose.every(v=>Math.abs(v)<.008))home()
  })
  function home(){
    const a=pose
    api.tween(390,t=>draw(a.map(v=>v*(1-t)**3)))
  }
  api.on(stock,'keydown',e=>{
    if(e.key===' '||e.key==='Home'){e.preventDefault();home();return}
    if(e.key==='Escape'){api.stop();seek(0);return}
    const dir={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowRight:[1,0],ArrowLeft:[-1,0]}[e.key]
    if(!dir)return
    e.preventDefault();api.stop()
    const [x,y,t]=pose
    draw(e.shiftKey?[x,y,t+.005*(dir[0]+dir[1])]:[x+.003*dir[0],y+.003*dir[1],t])
  })
  api.on(photo,'load',press)
  photo.src=p.images[0]||''
  api.resize((a,b)=>{
    w=Math.max(1,a);h=Math.max(1,b);R=Math.max(12,Math.min(w,h)*.039)
    marks.setAttribute('viewBox','0 0 '+w+' '+h)
    for(const group of [fixed,pins])group.forEach((g,i)=>g.setAttribute('transform','translate('+(w*(i?.874:.126))+' '+(h*.5)+') scale('+R/22+')'))
    press();draw(pose)
  })
  function seek(t){
    const u=t*t*(3-2*t),v=Math.sin(u*Math.PI)
    draw([-.033*(1-u)+.044*v,.019*(1-u)-.039*v,-.046*(1-u)+.098*v])
  }
  return {seek,play(){api.tween(p.duration,seek)}}
}
