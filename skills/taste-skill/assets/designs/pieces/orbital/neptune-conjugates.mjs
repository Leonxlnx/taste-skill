export const meta = {
  id:'neptune-conjugates',title:'Neptune in conjugate planes',kind:'component',ratio:1.75,
  tags:['optics','magnification','diagram','Voyager','Neptune'],
  use:'Explore real-image inversion in a thin lens using a movable print of Voyager’s Neptune as the object.',
  interaction:'Pull either print along the optical axis or use the arrow keys to change magnification. Space restores equal size.',
  defaults:{paper:'#e3f0ed',ink:'#16293a',accent:'#c33417',font:'Bodoni Moda, Georgia, serif',
    images:['@cosmos/0'],objectLabel:'Object',imageLabel:'Image',duration:3500}
}

export function mount(root,p,api){
  api.css(`
    .bench{position:absolute;inset:0;cursor:ew-resize;touch-action:pan-y;user-select:none;overflow:hidden}
    .bench:focus-visible{outline:2px solid var(--ink);outline-offset:-5px}
    .bench svg{width:100%;height:100%;display:block;pointer-events:none;overflow:visible}
    .bench text{fill:var(--ink);text-anchor:middle;font-weight:500;dominant-baseline:middle;font-family:var(--font)}
    .bench .key{fill:var(--accent);font-style:italic}
    .bench .key{paint-order:stroke;stroke-width:4;stroke:var(--paper)}
    @container (aspect-ratio < 1){.bench{cursor:ns-resize}}
  `)
  const stage=api.el('div',{class:'bench',tabindex:'0',role:'slider','aria-label':'Thin lens magnification','aria-valuemin':'55','aria-valuemax':'178'},root)
  // Match the SVG source with a decodable image for hosts that wait for loaded media.
  api.el('img',{src:p.images[0],hidden:true,alt:''},stage)
  const svg=api.svg('svg',{'aria-hidden':'true'},stage)
  const defs=api.svg('defs',{},svg)
  const glass=api.svg('linearGradient',{id:'conjugate-glass',x1:'0%',x2:'100%',y1:'49%',y2:'51%'},defs)
  for(const [offset,color,alpha] of [[0,'#42657f',.7],[.06,'#efffff',1],[.14,'#fff',.92],[.32,'#8bdada',.55],[.66,'#5097a3',.61],[.88,'#f9ffff',1],[1,'#305562',.95]]){
    api.svg('stop',{offset,'stop-color':color,'stop-opacity':alpha},glass)
  }
  const rig=api.svg('g',{},svg)
  const node=(name,a,parent=rig,copy)=>api.svg(name,a,parent,copy)
  const axis=node('path',{stroke:'var(--ink)','stroke-width':1.2,opacity:.57,'stroke-dasharray':'17 6 3 6'})
  const f=146,r=63
  const glint=node('g',{})
  node('path',{d:'M0 -196 Q-74 0 0 196 Q74 0 0 -196Z',stroke:'var(--ink)','stroke-width':1.1,fill:'url(#conjugate-glass)'},glint)
  node('path',{d:'M-14 -137 Q-47 0 -14 137 M9 157 Q49 0 9 -157',stroke:'#fff','stroke-width':1.6,opacity:.7,fill:'none'},glint)
  node('path',{d:'M0 -207V207',stroke:'var(--ink)','stroke-width':.85,'stroke-dasharray':'2 4',opacity:.8},glint)
  const cone=node('path',{fill:'var(--accent)',opacity:.055})
  const rays=node('g',{stroke:'var(--accent)',fill:'none','stroke-width':1.4})
  const fan=Array.from({length:15},(_,i)=>node('path',{opacity:i%7===0?.85:.31},rays))
  const parallel=node('path',{'stroke-width':2.1,opacity:.95},rays)
  node('circle',{r},node('clipPath',{id:'conjugate-disc'},defs))
  function label(name,size,cls=''){
    const mark=node('text',{'font-size':size,class:cls},rig,name)
    return mark
  }
  const focus=[label('F',29,'key'),label('F′',29,'key')]
  for(const x of [-f,f])node('circle',{r:3.7,cx:x,cy:0,fill:'var(--accent)'})
  function sphere(){
    const body=node('g',{})
    const size=r/.424
    node('circle',{r,fill:'#142458'},body)
    node('image',{'clip-path':'url(#conjugate-disc)',href:p.images[0],x:-.492*size,y:-.51*size,width:size,height:size,preserveAspectRatio:'xMidYMid slice'},body)
    return body
  }
  const object=sphere(),projection=sphere()
  const labels=[p.objectLabel,p.imageLabel].map(s=>label(s,Math.min(31,225/Math.max(1,s.length))))
  const mag=label('',27,'key')
  const min=.55,max=1.78
  let m=1.48,vertical=false,drag,span=1
  const clamp=x=>Math.max(min,Math.min(max,x))
  const at=(el,x,y)=>el.setAttribute('transform','translate('+x+' '+y+')'+(vertical?' rotate(-90)':''))
  function optics(value){
    m=clamp(value)
    // 1/f = 1/u + 1/v and transverse magnification is −v/u.
    const u=f*(1+1/m),v=f*(1+m),cx=(u+r-v-r*m)*.16
    const a=-u,b=v,y=-2*r,z=2*r*m
    rig.setAttribute('transform',(vertical?'rotate(90) ':'')+'translate('+cx+' 0)')
    axis.setAttribute('d','M'+(-486-cx)+' 0H'+(486-cx))
    const path=h=>'M'+a+' '+y+' L0 '+h+' L'+b+' '+z
    cone.setAttribute('d',path(-178)+' L0 178Z')
    fan.forEach((beam,i)=>beam.setAttribute('d',path(-178+356*i/14)))
    parallel.setAttribute('d',path(y))
    object.setAttribute('transform','translate('+a+' '+(-r)+')')
    projection.setAttribute('transform','translate('+b+' '+r*m+') scale('+(-m)+')')
    at(focus[0],-f,vertical?23:28);at(focus[1],f,vertical?-23:-28)
    at(labels[0],a,vertical?74:49);at(labels[1],b,vertical?-74:-52)
    mag.textContent='×'+m.toFixed(2);at(mag,b,vertical?-74:-87)
    if(vertical)at(mag,b+35,-74)
    stage.setAttribute('aria-valuenow',Math.round(100*m));stage.setAttribute('aria-valuetext',m.toFixed(2)+' times, inverted')
  }
  api.resize((w,h)=>{
    vertical=w<h
    span=Math.max(1,vertical?h:w)
    svg.setAttribute('viewBox',vertical?'-258 -505 516 1010':'-505 -258 1010 516')
    stage.setAttribute('aria-orientation',vertical?'vertical':'horizontal')
    optics(m)
  })
  api.on(stage,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop();stage.setPointerCapture(e.pointerId)
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,m}
  })
  api.on(stage,'pointermove',e=>{
    if(drag?.id!==e.pointerId)return
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y
    const offset=vertical&&Math.abs(dy)>Math.abs(dx)?dy:dx
    optics(drag.m*Math.exp(offset*3/span))
  })
  api.on(stage,'lostpointercapture',()=>{drag=null})
  api.on(stage,'keydown',e=>{
    const goal={ArrowLeft:m-.05,ArrowRight:m+.05,ArrowUp:m+.05,ArrowDown:m-.05,Home:min,End:max,' ':1}[e.key]
    if(goal==null)return
    e.preventDefault();api.stop();optics(goal)
  })
  const seek=t=>optics(1.48-.88*(.5-.5*Math.cos(t*Math.PI)))
  return {seek,play:()=>api.tween(p.duration,seek)}
}
