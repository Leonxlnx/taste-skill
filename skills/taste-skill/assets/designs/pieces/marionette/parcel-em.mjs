export const meta={
  id:'parcel-em',title:'Parcel em',kind:'component',ratio:1.55,
  tags:['packaging','isometric','monogram','fulfilment'],
  use:'Choose a mailer with the right depth for a print order. The folded M expands into a box at the selected size.',
  interaction:'Pull the top up or down to resize the carton, or choose a depth below the mark. Arrow keys move between depths.',
  defaults:{paper:'#80e4ee',ink:'#152351',accent:'#235bfa',face:'#f9fff9',font:'Space Grotesk, Arial, sans-serif',base:'30 × 24 cm',depths:[2,8,16],names:['Flat','Standard','Deep'],duration:1760}
}
export function mount(root,p,api){
  api.css(`
  .mailer{position:absolute;inset:0;display:grid;grid-template-rows:minmax(0,1fr) auto;user-select:none;gap:min(2.4cqw,3cqh);padding:2cqh 0 6cqh}
  .mailer svg{display:block;width:100%;height:100%;overflow:visible;cursor:pointer}
  .carton{touch-action:none;cursor:ns-resize}
  .depths{display:flex;width:min(78cqw,132cqh);margin:auto;justify-content:space-between;align-items:flex-start;gap:3%}
  .depths button{position:relative;font:600 min(2.8cqw,4.2cqh)/1.07 var(--font);letter-spacing:-.05em;flex:1;background:none;border:0;border-top:.12em solid;padding:.38em 0 0;text-align:left;cursor:pointer;overflow-wrap:anywhere;min-width:0}
  .depths [aria-pressed=true]:after{content:'';position:absolute;top:-.42em;right:0;width:.7em;height:.7em;background:currentColor;transform:rotate(45deg)}
  .depths small{display:block;font:500 .69em/1.5 var(--font);letter-spacing:-.02em}
  @container(max-aspect-ratio:1/1){
    .mailer{padding:4cqh 0 7cqh;gap:3cqh;grid-template-rows:minmax(0,1fr) auto}
    .depths{width:77%;flex-direction:column;gap:2.1cqh}
    .depths button{width:100%;font-size:min(6cqw,4.8cqh);display:flex;justify-content:space-between;align-items:center}
  }
  `)
  const shell=api.el('div',{class:'mailer'},root)
  const svg=api.svg('svg',{viewBox:'0 0 915 510','aria-hidden':'true'},shell)
  const options=api.el('div',{class:'depths',role:'group','aria-label':'Carton depth'},shell)
  const navy='var(--ink)',blue='var(--accent)',pale=p.face
  const shape=(d,fill,n=svg)=>api.svg('path',{d,fill},n)
  const line=(n,stroke,width=2)=>api.svg('path',{stroke,'stroke-width':width,fill:'none'},n)
  const group=n=>api.svg('g',{},n),move=(n,s)=>n.setAttribute('transform',s)
  const text=(n,t,size)=>api.svg('text',{fill:navy,'font-size':size,'font-weight':700,'letter-spacing':'-.065em'},n,t)
  const shadow=shape('M-300 -106L6 -208L475 -54L132 38Z',blue)
  const carton=api.svg('g',{class:'carton','pointer-events':'all'},svg)
  const sideA=shape('',navy,carton),sideB=shape('',blue,carton)
  const m=group(carton),cap=group(carton)
  shape('M-300 -106L-4 -210L292 -106L0 0Z',navy,cap)
  const flapL=shape('',pale,cap),flapR=shape('',pale,cap)
  const seam=line(cap,navy,4)
  const a=shape('',pale,m),b=shape('',pale,m)
  const size=text(cap,String(p.base),31)
  size.setAttribute('font-size',Math.min(31,450/Math.max(1,String(p.base).length)))
  const grip=group(cap)
  shape('M-14 -7L0 -16L14 -7H5V7H14L0 16L-14 7H-5V-7Z',navy,grip)
  move(grip,'translate(0 -35)')
  const guide=line(svg,navy,2.4)
  const depth=text(svg,'',28),unit=text(svg,'cm',18)
  depth.setAttribute('text-anchor','end')
  const cm=[0,1,2].map(i=>Math.max(.5,Math.min(60,Number(p.depths?.[i])||meta.defaults.depths[i])))
  const buttons=cm.map((d,i)=>{
    const b=api.el('button',{type:'button'},options,p.names?.[i]||meta.defaults.names[i])
    api.el('small',{},b,d+' cm')
    api.on(b,'click',()=>pick(i))
    return b
  })
  let current=1,last=1,drag,swallow=false
  const path=(n,d)=>n.setAttribute('d',d)
  function pose(x,opening=0){
    current=x
    const h=87+x*76,y=385-h*.64
    move(shadow,'translate(398 '+(y+h)+')')
    move(carton,'translate(398 '+y+')')
    path(sideA,'M-300 -106L0 0V'+h+'L-300 '+(h-106)+'Z')
    path(sideB,'M292 -106L0 0V'+h+'L292 '+(h-106)+'Z')
    const gap=opening*38
    move(size,'matrix(.97 -.346 .9 .32 '+(-136-gap*.5)+' '+(-112-gap*.5)+')')
    path(flapL,'M-300 -106L-4 -210L'+(141-gap)+' '+(-158-gap)+'L'+(-149-gap)+' '+(-53-gap)+'Z')
    path(flapR,'M292 -106L0 0L'+(-149+gap)+' '+(-53-gap)+'L'+(145+gap)+' '+(-158-gap)+'Z')
    path(seam,'M-147 '+(-53-gap)+' L141 '+(-157-gap))
    move(m,'scale(1 '+h/180+')')
    // Two strokes of a single M continue over the corner of the parcel.
    const slope=106*180/h
    path(a,'M-300 '+(-slope)+'L-219 '+(-.73*slope)+'L0 116V180L-215 '+(82-.716*slope)+'V'+(180-.716*slope)+'L-300 '+(180-slope)+'Z')
    path(b,'M292 '+(-slope)+'L211 '+(-.723*slope)+'L0 116V180L208 '+(82-.712*slope)+'V'+(180-.712*slope)+'L292 '+(180-slope)+'Z')
    const top=y-106,low=top+h,cy=(top+low)/2
    path(guide,'M704 '+top+'H747M704 '+low+'H747M735 '+top+'V'+low)
    const actual=cm[0]+(cm[1]-cm[0])*Math.min(1,x)+(cm[2]-cm[1])*Math.max(0,x-1)
    depth.textContent=Math.round(actual*10)/10
    move(depth,'translate(813 '+(cy+8)+')')
    move(unit,'translate(818 '+(cy+8)+')')
    buttons.forEach((v,i)=>v.setAttribute('aria-pressed',Math.round(x)===i))
  }
  function pick(i){
    const from=current,change=i!==last
    last=i
    if(change)root.dispatchEvent(new CustomEvent('select',{detail:{index:i,depth:cm[i]},bubbles:true,composed:true}))
    api.tween(p.duration*.42,t=>pose(from+(i-from)*(1-(1-t)**3),Math.sin(t*Math.PI)**2))
  }
  api.on(carton,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop();drag={y:e.clientY,id:e.pointerId,x:current};swallow=false
    carton.setPointerCapture(e.pointerId)
  })
  api.on(carton,'pointermove',e=>{
    if(e.pointerId!==drag?.id)return
    const delta=drag.y-e.clientY
    if(Math.abs(delta)>4)swallow=true
    if(swallow)pose(Math.max(0,Math.min(2,drag.x+delta/Math.max(25,svg.getBoundingClientRect().height*.17))),.28)
  })
  api.on(carton,'pointerup',()=>{if(swallow)pick(Math.round(current));drag=null})
  api.on(carton,'pointercancel',()=>{drag=null;swallow=false;pick(last)})
  api.on(svg,'click',()=>{if(!swallow)pick((last+1)%3);swallow=false})
  api.on(options,'keydown',e=>{
    const d={ArrowLeft:-1,ArrowRight:1,ArrowUp:1,ArrowDown:-1}[e.key]
    if(!d)return
    e.preventDefault();const n=(buttons.indexOf(e.target)+d+3)%3;buttons[n].focus();pick(n)
  })
  function seek(t){const x=t<.36?1-t/.36:(t-.36)/.32;pose(x,Math.sin(t*2*Math.PI)**2*.67);last=Math.round(x)}
  seek(0)
  return{seek,play(){api.tween(p.duration,t=>seek(t*t*(3-2*t)))}}
}
