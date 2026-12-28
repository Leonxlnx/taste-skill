export const meta={
  id:'snow-parasol',title:'Snow parasol',kind:'component',ratio:1.55,
  tags:['woodblock','weather','wagasa','travel'],
  use:'View travellers in two seasons through the bamboo ribs of a paper parasol.',
  interaction:'Roll the parasol across the print, tap it or use the arrow keys to pass between Meguro and Senju.',
  defaults:{paper:'#efe3c9',ink:'#251b2c',accent:'#ba3528',font:'Newsreader, Georgia, serif',
    images:['@woodcut/5','@woodcut/4'],places:['Snow at Meguro','Sun at Senju'],duration:2650}
}

export function mount(root,p,api){
  api.css(`
    .weather{display:block;position:absolute;inset:0;overflow:hidden;touch-action:pan-y;cursor:grab;user-select:none;isolation:isolate}
    .weather:active{cursor:grabbing}
    .weather:focus-visible{outline:3px solid var(--ink);outline-offset:-6px}
    .print,.canopy,.canopy svg,.knob{position:absolute;pointer-events:none}
    .layer{position:absolute;inset:0;pointer-events:none}.print{object-fit:cover}
    .canopy{transform:translate(-50%,-50%);filter:drop-shadow(.5cqmin 1.4cqmin 1.1cqmin #281c234d)}
    .canopy svg{width:100%;height:100%;inset:0;overflow:visible}
    .knob{transform:translate(-50%,-50%);width:5.7cqmin;height:5.7cqmin}
  `)
  const scene=api.el('div',{class:'weather',role:'slider',tabindex:0,'aria-label':'Roll the paper parasol','aria-valuemin':0,'aria-valuemax':100},root)
  const prints=[0,1].map(i=>{
    const layer=api.el('div',{class:'layer'},scene)
    api.el('img',{src:p.images[i%p.images.length],class:'print',alt:''},layer)
    return layer
  })
  const canopy=api.el('div',{class:'canopy'},scene)
  const art=api.svg('svg',{viewBox:'-100 -100 200 200','aria-hidden':true},canopy)
  const n=40,angle=Math.PI*2/n
  const xy=(k,r)=>[r*Math.cos(k*angle),r*Math.sin(k*angle)].map(v=>+v.toFixed(3))
  const ring=(r,inset)=>Array.from({length:n},(_,i)=>(i?'L':'M')+xy(i,r)+' Q'+xy(i+.5,r-inset)+' '+xy(i+1,r)).join(' ')+'Z'
  const ribbon=(outer,inner,ink,opacity=1)=>api.svg('path',{d:ring(outer,2)+ring(inner,1),fill:ink,'fill-rule':'evenodd',opacity},art)
  const stroke=(d,color,width,opacity)=>api.svg('path',{d,fill:'none',stroke:color,'stroke-width':width,opacity},art)
  let ribs='',creases='',shadows='',thread=''
  for(let i=0;i<n;i++){
    ribs+='M0 0L'+xy(i,100)
    creases+='M'+xy(i+.5,9)+'L'+xy(i+.5,98)
    shadows+='M0 0L'+xy(i,99)+'L'+xy(i+.54,98)+'Z'
    thread+='M'+xy(i,95)+'L'+xy(i+.45,94)+'L'+xy(i+1,95)
  }
  api.svg('path',{d:shadows,fill:'var(--ink)',opacity:.085},art)
  ribbon(100,83,'var(--accent)')
  ribbon(82.5,81,'var(--paper)')
  ribbon(80.6,79.8,'var(--accent)')
  ribbon(99,98.3,'var(--ink)')
  stroke(creases,'var(--paper)',.27,.62)
  stroke(ribs,'var(--ink)',.47,.66)
  stroke(thread,'var(--paper)',.36,.98)
  stroke(ring(100,2),'var(--ink)',.44,.95)
  const hub=api.svg('svg',{viewBox:'-25 -25 50 50',class:'knob','aria-hidden':true},scene)
  for(const [r,fill] of [[25,'ink'],[23,'accent'],[17,'ink'],[11,'paper'],[9,'ink']]){
    api.svg('circle',{r,fill:'var(--'+fill+')'},hub)
  }
  let w=1,h=1,v=0,drag=null
  const clamp=t=>Math.max(0,Math.min(1,t)),ease=t=>t*t*(3-2*t)
  function show(value){
    v=clamp(value)
    const time=ease(v),arrive=v>.66,index=arrive?0:1
    const base=Math.min(.403*h,.317*w),x=(.718-.466*time)*w,y=(.41+.155*time-.12*Math.sin(time*Math.PI))*h
    const far=Math.hypot(Math.max(x,w-x),Math.max(y,h-y))*1.3
    const r=arrive?base*ease((v-.66)/.34):base+(far-base)*ease(v/.66)
    const rotation=v*2.7
    const clip=[]
    for(let i=0;i<2*n;i++){
      const a=i*angle*.5+rotation,R=r*(i%2?.983:.999)
      clip.push((x+R*Math.cos(a)).toFixed(2)+'px '+(y+R*Math.sin(a)).toFixed(2)+'px')
    }
    prints[index].style.zIndex=1
    prints[index].style.clipPath='polygon('+clip.join(',')+')'
    prints[1-index].style.zIndex=0
    prints[1-index].style.clipPath='none'
    // The bridge sits low in the portrait print. The travelling party spans the lower half of the summer print.
    prints.forEach((img,i)=>{
      const ratio=i?1.472:.652,zoom=i?1.154+.13*(1-time):1.126+.23*time
      const W=Math.max(w,h*ratio)*zoom,H=W/ratio
      const left=Math.max(w-W,Math.min(0,(i?.73:.332)*w-(i?.683:.382)*W))
      const top=Math.max(h-H,Math.min(0,(i?.64:.675)*h-(i?.671:.744)*H))
      Object.assign(img.firstElementChild.style,{width:W+'px',height:H+'px',left:left+'px',top:top+'px'})
    })
    for(const node of [canopy,hub]){
      Object.assign(node.style,{left:x+'px',top:y+'px',zIndex:node===hub?3:2})
    }
    Object.assign(canopy.style,{width:2*r+'px',height:2*r+'px',transform:'translate(-50%,-50%) rotate('+rotation+'rad)'})
    // Fade the hub and ribs as the outer rim passes beyond the frame.
    hub.style.opacity=canopy.style.opacity=arrive?clamp((v-.66)*15):1-clamp((v-.52)*7.15)
    scene.setAttribute('aria-valuenow',Math.round(v*100))
    scene.setAttribute('aria-valuetext',p.places[v>.43?1:0]??'')
  }
  function select(index){
    const from=v
    api.tween(Math.max(.12,Math.abs(index-from))*p.duration,t=>show(from+(index-from)*ease(t)))
    root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))
  }
  api.resize((W,H)=>{w=W;h=H;show(v)})
  api.on(scene,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop();scene.setPointerCapture(e.pointerId)
    drag={x:e.clientX,from:v,width:scene.getBoundingClientRect().width,active:false}
  })
  api.on(scene,'pointermove',e=>{
    if(!drag||!scene.hasPointerCapture(e.pointerId))return
    const dx=drag.x-e.clientX
    if(Math.abs(dx)>4)drag.active=true
    if(drag.active)show(drag.from+dx/(drag.width*.56))
  })
  api.on(scene,'pointerup',e=>{
    if(!drag||!e.isPrimary)return
    select(drag.active?+(v>.5):+(v<.5));drag=null
  })
  api.on(scene,'pointercancel',()=>{drag=null})
  api.on(scene,'keydown',e=>{
    const goal={ArrowRight:1,ArrowLeft:0,ArrowUp:1,ArrowDown:0,Home:0,End:1,Enter:+(v<.5),' ':+(v<.5)}[e.key]
    if(goal==null)return
    e.preventDefault();select(goal)
  })
  return {seek:show,play:()=>api.tween(p.duration,show)}
}
