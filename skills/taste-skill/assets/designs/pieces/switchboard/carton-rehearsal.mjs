export const meta={
  id:'carton-rehearsal',title:'Carton rehearsal',kind:'component',tags:['packaging','dieline','folding','3D proof'],
  use:'Check how the printed faces of a pasta carton meet at the scores. Each panel, tuck and glue tab rotates about its own crease.',
  interaction:'Scrub the fold by dragging the artwork or the line. Tap the carton to open or close it. The arrow keys step through the fold and Home or End choose a view.',
  ratio:1.55,
  defaults:{paper:'#e5e9f1',ink:'#1638a5',accent:'#ffcf40',font:'Archivo, system-ui, sans-serif',
    brand:'NODI',shape:'Farfalle',weight:'250 g',duration:3500}
}
export function mount(root,p,api){
  api.css(`
    .work{position:absolute;inset:0;user-select:none;--ui:min(2.04cqw,3.8cqh)}
    .proof{position:absolute;inset:0 0 15%;cursor:ew-resize;touch-action:pan-y}
    .space{position:absolute;inset:0;transform-style:preserve-3d;pointer-events:none}
    .board{position:absolute;left:0;top:0;transform-origin:0 0;transform-style:preserve-3d}
    .board svg{position:absolute;inset:0;display:block;width:100%;height:100%;backface-visibility:hidden}
    .board .reverse{transform:rotateY(180deg);background:#fffaf0}
    .fold{position:absolute;left:19%;right:19%;bottom:4%;height:10%;display:flex;align-items:center;gap:1em;font-size:var(--ui);font-weight:600;letter-spacing:-.02em}
    button{display:inline-flex;align-items:center;gap:.45em;white-space:nowrap;cursor:pointer;background:none;border:none;padding:.45em 0;opacity:.67}
    button:hover,button[aria-pressed=true]{opacity:1}
    button svg{width:1.42em}
    .track{height:100%;position:relative;cursor:ew-resize;touch-action:pan-y;flex:1}
    .track:before,.extent{content:'';position:absolute;inset:50% 0 auto;transform:translateY(-50%);height:max(1.5px,.13em);background:var(--ink)}
    .track:before{opacity:.23}
    .knob{position:absolute;top:50%;width:1.12em;height:1.12em;background:var(--ink);border-radius:50%;transform:translate(-50%,-50%);box-shadow:0 0 0 .25em var(--paper)}
    .track:hover .knob{box-shadow:0 0 0 .25em var(--paper),0 0 0 .32em var(--ink)}
    @container(max-aspect-ratio:1.15){.work{--ui:min(3.63cqw,3.8cqh)}.fold{left:6.5%;right:6.5%}}
  `)
  const work=api.el('div',{class:'work'},root)
  const proof=api.el('div',{class:'proof'},work)
  const space=api.el('div',{class:'space','aria-hidden':true},proof)
  const fold=api.el('div',{class:'fold'},work)
  const button=(label,d)=>{
    const el=api.el('button',{type:'button'},fold)
    const icon=api.svg('svg',{viewBox:'0 0 26 24','aria-hidden':true},el)
    api.svg('path',{d,fill:'none',stroke:'currentColor','stroke-width':1.65,'stroke-linejoin':'round'},icon)
    api.el('span',{},el,label)
    return el
  }
  const flat=button('Flat','M1 7h6V2h8v5h10v10H15v5H7v-5H1ZM7 7h8v10H7ZM20 7v10')
  const track=api.el('div',{class:'track',tabindex:'0',role:'slider','aria-label':'Carton fold','aria-valuemin':0,'aria-valuemax':100},fold)
  const extent=api.el('div',{class:'extent'},track),knob=api.el('div',{class:'knob'},track)
  const box=button('Folded','M2 6 13 1l11 5v12l-11 5-11-5ZM2 6l11 5 11-5M13 11v12')
  const blue='var(--ink)',yellow='var(--accent)',stock='#fff8e4'
  const panels=[]
  const art=(parent,d,fill,extra={})=>api.svg('path',{d,fill,...extra},parent)
  function panel(w,h,color,clip=''){
    const face=api.el('div',{class:'board'},space)
    face.style.width=w+'px';face.style.height=h+'px'
    const svg=api.svg('svg',{viewBox:'0 0 '+w+' '+h},face)
    const reverse=api.svg('svg',{class:'reverse','aria-hidden':true},face)
    if(clip){
      svg.style.clipPath=clip
      reverse.style.clipPath=clip
      reverse.style.transform='translateZ(-.025px) rotateY(180deg) scaleX(-1)'
    }
    api.svg('rect',{x:0,y:0,width:w,height:h,fill:color},svg)
    const shade=api.svg('rect',{x:0,y:0,width:w,height:h,fill:'#050e30','fill-opacity':0,stroke:'#101548','stroke-opacity':.26,'stroke-width':.85,'stroke-dasharray':'3 2'},svg)
    const print=api.svg('g',{},svg)
    svg.appendChild(shade)
    const result={face,print,shade,w,h}
    panels.push(result)
    return result
  }
  function type(parent,x,y,size,copy,fill,width,weight=650){
    return api.svg('text',{x,y,fill,'font-size':size,'letter-spacing':-size*.055,'font-weight':weight,textLength:width,lengthAdjust:width?'spacingAndGlyphs':null},parent,copy)
  }
  function pasta(parent,x,y,scale,angle,fill,line){
    const motif=api.svg('g',{transform:'translate('+x+' '+y+') rotate('+angle+') scale('+scale+')'},parent)
    art(motif,'M-45 -25Q-24 -25 0 -7Q25 -25 45 -25L40 -18 45 -12 40 -6 45 0 40 6 45 12 40 18 45 25Q25 25 0 7Q-24 25-45 25L-40 18-45 12-40 6-45 0-40-6-45-12-40-18Z',fill)
    art(motif,'M-31 -14Q0 5 31-14M-31 14Q0-5 31 14M-30 0H30','none',{stroke:line,'stroke-width':2.5,'stroke-linecap':'round'})
    api.svg('ellipse',{cx:0,cy:0,rx:5,ry:9,fill,stroke:line,'stroke-width':2.5},motif)
  }
  const W=175,H=230,D=76,L=19
  const front=panel(W,H,yellow),right=panel(D,H,blue),back=panel(W,H,stock),left=panel(D,H,blue)
  const crown=panel(W,D,blue),base=panel(W,D,yellow)
  const tongue=panel(W,L,stock,'polygon(0 100%,5% 0,95% 0,100% 100%)')
  const foot=panel(W,L,stock,'polygon(0 0,5% 100%,95% 100%,100% 0)')
  const seam=panel(L,H,stock,'polygon(0 0,100% 6%,100% 94%,0 100%)')
  const dust=Array.from({length:4},(_,i)=>panel(D,43,stock,i%2?'polygon(0 0,100% 0,88% 100%,12% 100%)':'polygon(12% 0,88% 0,100% 100%,0 100%)'))
  type(front.print,7,64,69,p.brand,blue,159,900)
  type(front.print,9,83,10,'Pasta di semola',blue,65)
  type(front.print,138,83,10,p.weight,blue,27)
  pasta(front.print,88,139,1.52,-21,blue,yellow)
  type(front.print,27,217,27,p.shape,blue,121,790)
  type(crown.print,31,58,50,p.brand,yellow,112,900)
  type(base.print,38,47,19,p.shape,blue,99,750)
  for(const s of [right,left]){
    for(let i=0;i<5;i++)pasta(s.print,38,24+i*45,.58,(i%2?1:-1)*19,yellow,blue)
  }
  const rear=back.print
  type(rear,12,32,25,p.brand,blue,63,880)
  type(rear,110,31,13,p.shape,blue,51,620)
  art(rear,'M12 43H163V45H12Z',blue)
  const notes=['A pinch at the centre','makes each little bow.','The folds hold the sauce','while the edges curl.']
  notes.forEach((s,i)=>type(rear,13,70+i*15,12,s,blue,null,570))
  type(rear,13,149,10,'Durum wheat semolina, water.',blue)
  type(rear,13,164,10,'Made in Italy',blue)
  type(rear,12,210,20,p.weight,blue)
  pasta(rear,132,195,.57,9,blue,stock)
  for(let i=0;i<20;i++)art(seam.print,'M0 '+i*12+'l19 11','none',{stroke:blue,'stroke-opacity':.35})
  const sum=(a,b,k=1)=>a.map((v,i)=>v+b[i]*k)
  const cross=(a,b)=>a.map((_,i)=>a[(i+1)%3]*b[(i+2)%3]-a[(i+2)%3]*b[(i+1)%3])
  const X=[1,0,0],Y=[0,1,0],O=[0,0,0],pi=Math.PI
  const aroundY=t=>[Math.cos(t),0,-Math.sin(t)]
  const aroundX=t=>[0,Math.cos(t),Math.sin(t)]
  const clamp=x=>Math.min(1,Math.max(0,x))
  const smooth=x=>clamp(x)**2*(3-2*clamp(x))
  let progress=1,width=1,height=1,drag=null
  function pose(t){
    t=progress=clamp(t)
    const turn=pi/2*smooth(t/.75),corner=pi/2*smooth((t-.06)/.7)
    const end=pi/2*smooth((t-.52)/.48),lip=pi/2*smooth((t-.43)/.5)
    const angle=-.58*smooth(t),tilt=-.32*smooth(t)
    const project=([x,y,z])=>{
      const a=x*Math.cos(angle)+z*Math.sin(angle),b=z*Math.cos(angle)-x*Math.sin(angle)
      return [a,y*Math.cos(tilt)-b*Math.sin(tilt),y*Math.sin(tilt)+b*Math.cos(tilt)]
    }
    const corners=[]
    function lay(panel,p,u,v){
      panel.o=project(p);panel.u=project(u);panel.v=project(v)
      for(const x of [0,panel.w])for(const y of [0,panel.h])corners.push(sum(sum(panel.o,panel.u,x),panel.v,y))
    }
    const R=[W,0,0],B=[0,H,0],e=aroundY(turn),l=aroundY(-turn),backAxis=aroundY(turn+corner)
    const backEdge=sum(R,e,D),leftEdge=sum(O,l,-D)
    lay(front,O,X,Y)
    lay(left,leftEdge,l,Y)
    lay(right,R,e,Y)
    lay(back,backEdge,backAxis,Y)
    lay(seam,sum(backEdge,backAxis,W),aroundY(turn+corner+pi*.51*smooth(t/.7)),Y)
    lay(crown,sum(O,aroundX(end),-D),X,aroundX(end))
    lay(base,B,X,aroundX(-end))
    lay(tongue,sum(sum(O,aroundX(end),-D),aroundX(end+lip),-L),X,aroundX(end+lip))
    lay(foot,sum(B,aroundX(-end),D),X,aroundX(-end-lip))
    const foldIn=pi*.515*smooth((t-.2)/.46)
    for(let i=0;i<4;i++){
      const side=i<2?l:e,origin=i<2?leftEdge:R
      const axis=sum([0,Math.cos(foldIn),0],cross(side,Y),Math.sin(foldIn)*(i%2?-1:1))
      lay(dust[i],i%2?sum(origin,Y,H):sum(origin,axis,-43),side,axis)
    }
    const xs=corners.map(v=>v[0]),ys=corners.map(v=>v[1])
    const wide=Math.max(...xs)-Math.min(...xs),tall=Math.max(...ys)-Math.min(...ys)
    const scale=Math.min(width*.88/wide,height*.88/tall)
    const dx=(width-scale*wide)/2-Math.min(...xs)*scale
    const dy=(height-scale*tall)/2-Math.min(...ys)*scale
    for(const panel of panels){
      const {o,u,v,face,shade}=panel,n=cross(u,v)
      const m=[...u.map(x=>x*scale),0,...v.map(x=>x*scale),0,...n,0,dx+scale*o[0],dy+scale*o[1],scale*o[2],1]
      face.style.transform='matrix3d('+m.join(',')+')'
      shade.setAttribute('fill-opacity',clamp(.31*(1-n[2])+.06*n[0]+.16*n[1]))
      shade.setAttribute('stroke-opacity',.24*(1-t))
    }
    knob.style.left=extent.style.width=t*100+'%'
    track.setAttribute('aria-valuenow',Math.round(100*t))
    track.setAttribute('aria-valuetext',Math.round(t*100)+' percent folded')
    flat.setAttribute('aria-pressed',String(t<.001))
    box.setAttribute('aria-pressed',String(t>.999))
  }
  const signal=()=>root.dispatchEvent(new CustomEvent('select',{detail:{index:Math.round(progress*100)},bubbles:true,composed:true}))
  function go(to){
    const from=progress
    api.tween(1230*Math.abs(to-from),t=>{pose(from+(to-from)*t);if(t===1)signal()})
  }
  api.on(flat,'click',()=>go(0));api.on(box,'click',()=>go(1))
  api.on(track,'keydown',e=>{
    const d=e.shiftKey?.01:.05
    const next={ArrowLeft:progress-d,ArrowRight:progress+d,ArrowUp:progress+d,ArrowDown:progress-d,Home:0,End:1,Escape:1}[e.key]
    if(next==null)return
    e.preventDefault();api.stop();pose(next);signal()
  })
  for(const handle of [proof,track]){
    const scrub=e=>{
      if(drag?.id!==e.pointerId)return
      const rect=handle.getBoundingClientRect()
      if(handle===track)pose((e.clientX-rect.left)/rect.width)
      else{
        const delta=e.clientX-drag.x
        if(Math.abs(delta)>4)drag.moved=true
        if(drag.moved)pose(drag.from+delta/(rect.width*.55))
      }
    }
    api.on(handle,'pointerdown',e=>{
      if(e.button||drag)return
      api.stop();drag={id:e.pointerId,x:e.clientX,from:progress,moved:false}
      handle.setPointerCapture(e.pointerId);scrub(e)
    })
    api.on(handle,'pointermove',scrub)
    const release=e=>{
      if(drag?.id!==e.pointerId)return
      const tap=!drag.moved&&handle===proof
      if(e.type==='pointercancel')pose(drag.from)
      else if(tap)go(progress<.5?1:0)
      else signal()
      drag=null
    }
    for(const type of ['pointerup','pointercancel','lostpointercapture'])api.on(handle,type,release)
  }
  api.resize((w,h)=>{width=w;height=h*.85;pose(progress)})
  function seek(t){pose(1-clamp((t-.055)/.88))}
  return {seek,play(){api.tween(p.duration,seek)}}
}
