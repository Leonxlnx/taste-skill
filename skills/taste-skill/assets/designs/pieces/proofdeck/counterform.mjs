export const meta = {
  id:'counterform',title:'Counterform',kind:'component',
  tags:['typography','letterforms','axes','vector'],
  use:'Explore the weight and aperture of a parametric double-storey a with a live specimen matrix.',
  interaction:'Drag in the letter matrix or scrub the numbers. Arrow keys move one unit, Shift moves ten. Double-click or press Escape to reset.',
  ratio:1.3,defaults:{paper:'#f9f8f2',ink:'#222226',accent:'#e44431',font:'Manrope, sans-serif',weight:64,aperture:58,duration:3200}
}

// A continuous, two-axis drawing. The stem and counter follow the same inner edge.
// Opening the aperture lifts and shortens the beak without changing sidebearings.
function draw(weight,aperture){
  const u=weight*.01, v=aperture*.01
  const stem=17+68*u, right=258-stem
  const beakX=29+v*22, beakY=124-47*v, inside=beakX+stem*.89
  const brow=Math.min(31+stem*.78,beakY+stem*.105-8)
  const join=243-18*u, heel=299-stem*.84, start=139+stem*.64
  const soft=16+23*u
  return [
    'M',beakX,beakY,
    'C',beakX+3,beakY*.5+7,80+v*12,30,144,30,
    'C',222,30,258,64,258,134,
    'L',258,242,'Q',258,277,273,294,
    'L',right+soft*.43,294,
    'Q',right+3,284,right,join+8,
    'C',right-14,277,143-27*u,300,104-12*u,300,
    'C',51-8*u,300,17,268,17,220,
    'C',17,160,63,137,right,131,
    'L',right,121,
    'C',right,87+20*u,185-23*u,brow,143,brow,
    'C',106+29*u,brow,inside+4,Math.max(brow,beakY-19+u*26),inside,beakY+stem*.105,
    'Z',
    'M',right,start,
    'C',right-40+13*u,start+2,17+stem,start+9,17+stem,217,
    'C',17+stem,Math.max(222,heel-12),80+36*u,heel,112+8*u,heel,
    'C',154-8*u,heel,right,heel-26+u*16,right,194,
    'Z'
  ].join(' ')
}

export function mount(root,p,api) {
  api.css(`
    .type{position:absolute;inset:6.5% 7.5%;display:grid;grid-template-columns:58% 36%;column-gap:6%;align-items:center;user-select:none;--f:min(1cqw,1.35cqh);--faint:color-mix(in srgb,var(--ink) 24%,transparent)}
    .specimen{width:100%;height:100%;overflow:visible}
    .axis{width:100%;align-self:center;justify-self:center;max-width:48cqh}
    .matrix{position:relative;width:100%;aspect-ratio:1;cursor:crosshair;touch-action:none}
    .matrix svg{display:block;width:100%;height:100%;overflow:visible}
    .labels{display:grid;gap:calc(1.05 * var(--f));margin-top:calc(3.9 * var(--f))}
    .label{display:flex;align-items:center;justify-content:space-between;font-size:calc(3.05 * var(--f));font-weight:550;line-height:1.55;letter-spacing:-.036em;cursor:ew-resize;touch-action:none}
    .label:last-child{cursor:ns-resize}
    .label span{font:500 1em/1.3 'IBM Plex Mono',monospace;letter-spacing:-.06em}
    .label:focus-visible{outline:2px solid var(--accent);outline-offset:.15em}
    .matrix:active{cursor:grabbing}
    @media(hover:hover) and (pointer:fine){.label:hover span{color:var(--accent)}}
    @container (aspect-ratio < 4/5){
      .type{inset:5% 9%;grid-template-columns:1fr;grid-template-rows:59% 37%;gap:4%;--f:min(1.34cqw,.93cqh)}
      .axis{display:grid;grid-template-columns:46% 45%;gap:9%;align-items:center;max-width:min(100%,60cqh)}
      .labels{margin-top:0}
    }
    @container (aspect-ratio > 2/1){
      .type{inset:6.5% 14%;grid-template-columns:54% 37%;gap:9%}
      .axis{justify-self:start}
    }
  `)
  const wrap=api.el('div',{class:'type'},root)
  const svg=api.svg('svg',{class:'specimen',viewBox:'0 0 295 330',role:'img','aria-label':'Lowercase a'},wrap)
  const guides=api.svg('g',{stroke:'currentColor','stroke-width':'.9',fill:'none'},svg)
  api.svg('path',{d:'M-8 35H300M-8 294H300M17 15V315M258 15V315',opacity:'.16'},guides)
  api.svg('path',{d:'M11 35h12m-6 -6v12M11 294h12m-6 -6v12M252 35h12m-6 -6v12M252 294h12m-6 -6v12',opacity:'.54'},guides)
  const specimen=api.svg('path',{fill:'currentColor','fill-rule':'evenodd'},svg)
  const edge=api.svg('path',{fill:'none',stroke:'var(--accent)','stroke-width':'1.8','stroke-linecap':'square'},svg)
  const axes=api.el('div',{class:'axis',role:'group','aria-label':'Type axes'},wrap)
  const pad=api.el('div',{class:'matrix','aria-hidden':'true'},axes)
  const field=api.svg('svg',{viewBox:'0 0 200 200'},pad)
  const samples=[]
  for(let y=0;y<5;y++){
    for(let x=0;x<5;x++){
      const path=api.svg('path',{d:draw(x*25,100-y*25),transform:'translate('+(x*50-8.85)+' '+(y*50-9.9)+') scale(.06)',fill:'currentColor','fill-rule':'evenodd'},field)
      samples.push({x:x*50,y:y*50,path})
    }
  }
  const cross=api.svg('path',{fill:'none',stroke:'var(--accent)','stroke-width':'1.2'},field)
  const hub=api.svg('g',{},field)
  api.svg('circle',{r:12,fill:'var(--paper)',stroke:'var(--accent)','stroke-width':'1.2'},hub)
  api.svg('circle',{r:8,fill:'var(--accent)'},hub)
  const labels=api.el('div',{class:'labels'},axes)
  const values=['Weight','Aperture'].map((name,i)=>{
    const row=api.el('div',{class:'label',role:'slider',tabindex:'0','aria-valuemin':'0','aria-valuemax':'100','aria-label':name,'aria-orientation':i?'vertical':'horizontal'},labels,name)
    const number=api.el('span',{},row)
    return {row,number}
  })
  const clamp=x=>Math.max(0,Math.min(100,x))
  const initial=[p.weight,p.aperture].map((x,i)=>clamp(Number.isFinite(+x)?+x:[64,58][i]))
  let current=initial.slice(), drag
  function render(a,b){
    const w=clamp(a), h=clamp(b)
    current=[w,h]
    specimen.setAttribute('d',draw(w,h))
    const stem=17+.68*w, x=258-stem, endX=29+h*.22, endY=124-.47*h
    edge.setAttribute('d','M'+x+' 312H258m-0 -4v8M'+x+' 308v8M'+(endX-12)+' '+endY+'h-8m4 -4v8')
    const cx=w*2,cy=200-h*2
    cross.setAttribute('d','M'+cx+' -11V211M-11 '+cy+'H211')
    hub.setAttribute('transform','translate('+cx+' '+cy+')')
    for(const node of samples){
      const distance=Math.hypot(node.x-cx,node.y-cy)
      node.path.setAttribute('opacity',String(Math.min(.64,Math.max(0,(distance-15)/80))*.92+.06))
    }
    values.forEach(({row,number},i)=>{
      const value=String(Math.round(current[i]))
      row.setAttribute('aria-valuenow',value)
      number.textContent=value.padStart(2,'0')
    })
    root.dispatchEvent(new CustomEvent('counterformchange',{bubbles:true,composed:true,detail:{weight:w,aperture:h}}))
  }
  const reset=()=>{api.stop();render(...initial)}
  function move(e) {
    if(!drag||drag.id!==e.pointerId)return
    if(drag.index===-1){
      const r=pad.getBoundingClientRect()
      if(r.width&&r.height)render(Math.round((e.clientX-r.left)*100/r.width),Math.round((r.bottom-e.clientY)*100/r.height))
    }else{
      const k=drag.index, pos=drag.origin.slice()
      const delta=k?drag.y-e.clientY:e.clientX-drag.x
      pos[k]=Math.round(pos[k]+delta*100/Math.max(100,pad.getBoundingClientRect().width))
      render(...pos)
    }
  }
  function bind(node,index){
    api.on(node,'pointerdown',e=>{
      if(!e.isPrimary||e.button!==0||drag)return
      api.stop()
      node.setPointerCapture(e.pointerId)
      drag={id:e.pointerId,x:e.clientX,y:e.clientY,origin:current.slice(),index}
      move(e)
    })
    api.on(node,'pointermove',move)
    api.on(node,'lostpointercapture',e=>{if(drag?.id===e.pointerId)drag=null})
    api.on(node,'pointercancel',e=>{if(drag?.id===e.pointerId){render(...drag.origin);drag=null}})
    api.on(node,'pointerup',e=>{if(drag?.id===e.pointerId){move(e);drag=null}})
    api.on(node,'dblclick',reset)
    api.on(node,'keydown',e=>{
      const k=index<0?0:index, pos=current.slice()
      if(e.key==='Escape'){reset();return}
      if(e.key==='Home')pos[k]=0
      else if(e.key==='End')pos[k]=100
      else if(/^Arrow(Left|Right|Up|Down)$/.test(e.key))pos[k]=Math.round(pos[k])+((e.key==='ArrowRight'||e.key==='ArrowUp')?1:-1)*(e.shiftKey?10:1)
      else return
      api.stop()
      e.preventDefault()
      render(...pos)
    })
  }
  bind(pad,-1)
  values.forEach((v,i)=>bind(v.row,i))
  function seek(t) {
    const stops=[initial,[10,18],[36,92],[93,68],[75,12],initial]
    const q=Math.max(0,Math.min(5,t*5)), i=Math.min(4,Math.floor(q))
    const e=(1-Math.cos((q-i)*Math.PI))/2
    render(...stops[i].map((a,j)=>a+(stops[i+1][j]-a)*e))
  }
  render(...initial)
  return {seek(t){api.stop();seek(t)},play(){api.tween(p.duration,seek)}}
}
