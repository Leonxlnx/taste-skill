export const meta={
  id:'crumb-tide',title:'Crumb tide',kind:'component',ratio:1.75,
  tags:['bread','hydration','calculator','refraction'],
  use:'Convert dough hydration into grams of water for a fixed weight of flour.',
  interaction:'Raise or lower the waterline. Tap to set the level, or use the arrow keys to adjust hydration in single percentage points.',
  defaults:{paper:'#fff7db',ink:'#251908',accent:'#1143de',font:'Anton, Impact, sans-serif',images:['@kitchen/5'],flour:500,hydration:72,duration:2600}
}
export function mount(root,p,api){
  api.css(`
    .tank{position:absolute;inset:0;touch-action:none;cursor:ns-resize;user-select:none;outline-offset:-5px}
    svg{width:100%;height:100%;position:absolute;inset:0;display:block;pointer-events:none}
    .formula{position:absolute;bottom:6%;left:0;right:0;display:flex;align-items:center;justify-content:center;gap:2.6cqmin;font:600 min(3.9cqw,5.1cqh)/1 'DM Sans',Arial,sans-serif;letter-spacing:-.05em;color:var(--paper)}
    .formula i{font-weight:400;font-style:normal}
    .readout{font-family:var(--font);letter-spacing:-.04em}
  `)
  const clamp=v=>Math.max(50,Math.min(100,Math.round(v)))
  const flour=Math.max(1,Math.min(99999,Math.round(Number(p.flour)||500)))
  const start=clamp(Number(p.hydration)||72)
  const tank=api.el('div',{class:'tank',role:'slider',tabindex:'0','aria-label':'Dough hydration','aria-orientation':'vertical','aria-valuemin':'50','aria-valuemax':'100'},root)
  const s=api.svg,svg=s('svg',{'aria-hidden':'true',preserveAspectRatio:'none'},tank)
  const defs=s('defs',{},svg),texture=s('pattern',{id:'crust',patternUnits:'userSpaceOnUse',width:1000,height:1000},defs)
  const backing=s('rect',{width:1000,height:1000,fill:'var(--ink)'},texture)
  const pic=p.images?.[0]?s('image',{width:1000,height:1000,href:p.images[0],opacity:.78,style:'filter:contrast(1.36) brightness(.77) saturate(1.26)',preserveAspectRatio:'xMidYMid slice'},texture):null
  const digits=s('text',{id:'percent',class:'readout','text-anchor':'middle',lengthAdjust:'spacingAndGlyphs'},defs)
  const water=s('clipPath',{id:'waterline'},defs),wave=s('path',{},water)
  s('use',{href:'#percent',fill:'url(#crust)'},svg)
  const bath=s('g',{'clip-path':'url(#waterline)'},svg)
  s('rect',{width:'100%',height:'100%',fill:'var(--accent)'},bath)
  const submerged=s('use',{href:'#percent',fill:'var(--paper)'},bath)
  // Refract the edge of the glyphs in a shallow band directly below the surface.
  const meniscus=s('clipPath',{id:'surface'},defs),rim=s('path',{},meniscus)
  const lens=s('g',{'clip-path':'url(#surface)'},bath)
  s('rect',{width:'100%',height:'100%',fill:'var(--accent)'},lens)
  const warp=s('use',{href:'#percent',fill:'var(--paper)'},lens)
  const edge=s('path',{fill:'none',stroke:'var(--paper)','stroke-width':3,opacity:'.66'},bath)
  const expression=api.el('div',{class:'formula','aria-hidden':'true'},tank)
  api.el('span',{},expression,flour+' g flour')
  api.el('i',{},expression,'+')
  const result=api.el('span',{},expression)
  let W=1600,level=start,motion=0,grab
  function render(value,bend){
    level=Math.min(100,Math.max(50,value));motion=bend
    const v=clamp(level),y=735-(level-50)*9.8
    const grams=Math.round(flour*v/100)
    if(digits.textContent!==v+'%'){
      digits.textContent=v+'%';result.textContent=grams+' g water'
      tank.setAttribute('aria-valuenow',v)
      tank.setAttribute('aria-valuetext',v+' percent, '+grams+' grams of water to '+flour+' grams of flour')
    }
    const swell=Math.min(80,34+Math.abs(bend)*45)
    const phase=.085*level+bend*1.6
    const Y=u=>y+swell*Math.sin(6.7*u+phase)+.44*swell*Math.cos(11.5*u-1.6*phase)
    const points=Array.from({length:85},(_,i)=>[i*W/84,Y(i/84)])
    const path='M'+points.map(pt=>pt.join(' ')).join('L')
    wave.setAttribute('d',path+'V1010H0Z')
    rim.setAttribute('d',path+'L'+points.slice().reverse().map(([x,y])=>x+' '+(y+19+11*Math.cos(phase+9*x/W))).join('L')+'Z')
    edge.setAttribute('d',path)
    const delta=17*Math.sin(phase+.3)
    submerged.setAttribute('transform','translate('+delta+' -9)')
    warp.setAttribute('transform','translate('+(-W*.027-delta)+' 16) scale(1.054 1)')
  }
  api.resize((w,h)=>{
    W=1000*Math.max(1,w)/Math.max(1,h)
    svg.setAttribute('viewBox','0 0 '+W+' 1000')
    texture.setAttribute('width',W);backing.setAttribute('width',W);pic?.setAttribute('width',W)
    const size=Math.min(747,1.08*W)
    digits.setAttribute('x',W/2)
    digits.setAttribute('y',449+size*.43)
    digits.setAttribute('font-size',size)
    digits.setAttribute('textLength',Math.min(W*.87,size*2.35))
    render(level,motion)
  })
  const ease=t=>t*t*(3-2*t)
  function tune(end,duration){
    const from=level,drift=motion
    api.tween(duration,t=>render(from+(end-from)*ease(t),drift*(1-t)+Math.min(1,Math.abs(end-from)/12)*Math.sin(t*7)*(1-t)))
  }
  api.on(tank,'pointerdown',e=>{
    if(grab||e.button!==0)return
    api.stop();grab={id:e.pointerId,from:level,y:e.clientY,r:tank.getBoundingClientRect()};tank.setPointerCapture(e.pointerId)
  })
  api.on(tank,'pointermove',e=>{
    if(e.pointerId!==grab?.id)return
    const dy=grab.y-e.clientY
    if(Math.abs(dy)>3)grab.moved=true
    if(grab.moved){
      const next=grab.from+dy/Math.max(1,grab.r.height)*1000/9.8
      render(next,api.reduced?0:Math.tanh((next-level)/5))
    }
  })
  function release(e){
    if(e.pointerId!==grab?.id)return
    const tap=(!grab.moved&&e.type==='pointerup')
    const goal=tap?50+(735-1000*(e.clientY-grab.r.top)/Math.max(1,grab.r.height))/9.8:level
    tune(clamp(goal),tap?480:260)
    grab=null
  }
  for(const key of ['pointerup','pointercancel','lostpointercapture'])api.on(tank,key,release)
  api.on(tank,'keydown',e=>{
    const goal={ArrowLeft:level-1,ArrowRight:level+1,ArrowUp:level+1,ArrowDown:level-1,Home:50,End:100,PageUp:level+5,PageDown:level-5}[e.key]
    if(goal==null)return
    e.preventDefault();tune(clamp(goal),135)
  })
  function seek(t){
    const mid=start<75?97:52,end=start<75?61:87
    render(t<.5?start+(mid-start)*ease(t*2):mid+(end-mid)*ease(t*2-1),Math.sin(t*4*Math.PI))
  }
  return {seek,play(){api.tween(p.duration,seek)}}
}
