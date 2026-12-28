export const meta={
  id:'tidal-apogee',title:'Tidal apogee',kind:'component',
  tags:['surf','drag','arc','ocean'],
  use:'Let readers steer a coastal portfolio by its typeset horizon.',
  interaction:'Pull along the curve or tap the next title. Arrow keys turn to the neighboring break.',
  ratio:1.55,
  defaults:{paper:'#cbefdc',ink:'#024237',accent:'#faf6be',font:'Manrope, Arial, sans-serif',
    images:['@coast/4','@coast/2','@coast/8','@coast/6'],breaks:['Lineup','Foam','Surge','Rocks'],duration:3100}
}

export function mount(root,p,api){
  api.css(`
    .sea{position:absolute;inset:0;cursor:grab;user-select:none;touch-action:pan-y pinch-zoom}
    .sea:active{cursor:grabbing}
    .water,.pool,.turn{position:absolute;inset:0;pointer-events:none;overflow:hidden}
    .turn img{width:100%;height:100%;object-fit:cover;position:absolute;inset:0}
    .rim{position:absolute;inset:0;pointer-events:none;overflow:visible}
    text{font-family:var(--font);font-weight:600;letter-spacing:-.068em;fill:var(--ink)}
    .hit{position:absolute;opacity:0;border:0;padding:0;cursor:pointer;background:none}
    .rim path{fill:none}
    .rim .surf{stroke:var(--accent)}
    .rim .note{fill:var(--ink)}
  `)
  const {el,on,svg}=api,sea=el('div',{class:'sea',role:'group','aria-label':'Surf chapters'},root)
  const water=el('div',{class:'water','aria-hidden':true},sea)
  const rim=svg('svg',{class:'rim',width:'100%',height:'100%','aria-hidden':true},sea)
  const surf=svg('path',{class:'surf'},rim)
  const count=4,tau=Math.PI*2
  const wrap=i=>((i%count)+count)%count
  let w=1,h=1,R=1,cx=0,cy=0,step=.56,bearing=0,position=0,index=0,grab,em=1
  const chapters=meta.defaults.breaks.map((word,i)=>{
    const text=String(p.breaks?.[i]||word)
    const pool=el('div',{class:'pool'},water)
    const turn=el('div',{class:'turn'},pool)
    const image=el('img',{src:p.images[i%p.images.length],alt:'',draggable:false},turn)
    image.style.objectPosition=['58% 47%','53% 54%','54% 60%','50% 50%'][i]
    const g=svg('g',{},rim)
    const letters=Array.from(text).slice(0,40).map(char=>svg('text',{'text-anchor':'middle'},g,char===' '?'\u00a0':char))
    const button=el('button',{type:'button',class:'hit','aria-label':text},sea)
    const underline=svg('path',{stroke:'var(--ink)','stroke-width':1.5},g)
    on(button,'click',e=>{if(!e.detail)choose(i)})
    on(button,'focus',()=>{if(button.matches(':focus-visible')){underline.style.visibility='visible';if(i!==index)choose(i)}})
    on(button,'blur',()=>underline.style.visibility='hidden')
    underline.style.visibility='hidden'
    return {image,pool,turn,letters,button,g,underline,widths:[],length:0}
  })
  const at=(a,r)=>[cx+r*Math.sin(a),cy-r*Math.cos(a)]
  function arc(radius,a,b){
    return 'M'+at(a,radius)+' A'+radius+' '+radius+' 0 0 1 '+at(b,radius)
  }
  function draw(q){
    position=q
    const base=Math.floor(q),blend=q-base
    water.style.clipPath='circle('+R+'px at '+cx+'px '+cy+'px)'
    const active=wrap(Math.round(q))
    chapters.forEach((v,i)=>{
      const d=wrap(i-q+2)-2
      const angle=bearing+d*step
      const scale=1-.4*Math.min(1,Math.abs(d))
      const inner=R+em*.29
      const line=inner+em*.06
      let x=-v.length*scale/2
      v.letters.forEach((letter,j)=>{
        const advance=v.widths[j]*scale
        const a=angle+(x+advance*.5)/line
        letter.setAttribute('transform','translate('+at(a,line)+') rotate('+(a*180/Math.PI)+') scale('+scale+')')
        x+=advance
      })
      v.underline.setAttribute('d',arc(R+em*.2,angle-.5*v.length*scale/line,angle+.5*v.length*scale/line))
      v.g.style.opacity=Math.max(0,Math.min(1,(1.64-Math.abs(d))*1.12))*(1-.38*Math.min(1,Math.abs(d)))
      const [x0,y0]=at(angle,line+em*scale*.3)
      Object.assign(v.button.style,{left:x0+'px',top:y0+'px',width:Math.max(em,v.length*scale)+'px',height:(em*scale*1.12)+'px',
        transform:'translate(-50%,-50%) rotate('+angle+'rad)',pointerEvents:Math.abs(d)<1.55?'auto':'none'})
      v.button.tabIndex=i===active?0:-1
      v.button.setAttribute('aria-pressed',String(i===active))
      const before=i===wrap(base),after=i===wrap(base+1)
      v.pool.style.visibility=(before||after)?'visible':'hidden'
      if(!before&&!after)return
      v.pool.style.zIndex=after?2:1
      // An advancing second circle crosses the first without rotating its horizon.
      const k=after?blend:1
      const aperture=2.1*k*R
      v.pool.style.clipPath=after?'circle('+aperture+'px at '+(cx+.56*R)+'px '+(cy-.54*R)+'px)':'none'
      const shift=after?1-blend:-blend
      v.turn.style.transform='translate('+((w*.127)-w*.055*shift)+'px,'+(h*.086+h*.07*shift)+'px) scale('+(1.28+.18*Math.abs(shift))+') rotate('+(shift*-.18)+'rad)'
      v.turn.style.filter='saturate(.91) brightness('+(1-.1*Math.abs(shift))+')'
    })
    surf.setAttribute('d',arc(R-em*.21,bearing-.195,bearing+.195))
    surf.setAttribute('stroke-width',Math.max(1.25,em*.034))
  }
  function measure(){
    const phone=w/h<1
    R=Math.min(.938*w,1.015*h)
    cx=.5*w+.55*R
    cy=phone?.236*h+.886*R:.205*h+R
    bearing=-.689
    step=.506
    em=Math.min(.165*w,.154*h,.128*R)
    chapters.forEach(v=>{
      for(const letter of v.letters)letter.setAttribute('font-size',em)
      const widths=v.letters.map(node=>Math.max(em*.14,node.getComputedTextLength()||em*.53))
      const total=widths.reduce((a,b)=>a+b,0)
      const fit=Math.min(1,step*R*.94/total)
      v.length=total*fit
      v.widths=widths.map(v=>v*fit)
      for(const letter of v.letters)letter.setAttribute('font-size',em*fit)
    })
    draw(position)
  }
  api.resize((width,height)=>{w=width||1;h=height||1;measure()})
  root.ownerDocument?.fonts?.ready.then(()=>{if(!api.signal.aborted)measure()})
  function commit(i){
    if(i===index)return
    index=i
    root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))
  }
  function move(q,focus=false){
    const from=position
    commit(wrap(Math.round(q)))
    if(focus)chapters[index].button.focus({preventScroll:true})
    api.tween(p.duration*(.195+.072*Math.abs(from-q)),t=>draw(from+(q-from)*(1-(1-t)**3)))
  }
  function choose(i){move(position+wrap(i-position+2)-2)}
  on(sea,'keydown',e=>{
    const d=({ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1})[e.key]
    if(d){e.preventDefault();move(Math.round(position)+d,true)}
  })
  function phase(e){
    const r=sea.getBoundingClientRect()
    return Math.atan2(e.clientX-r.left-cx,cy-e.clientY+r.top)
  }
  on(sea,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop();grab={id:e.pointerId,x:e.clientX,y:e.clientY,a:phase(e),q:position,hit:chapters.findIndex(v=>v.button===e.target)}
    sea.setPointerCapture(e.pointerId)
  })
  on(sea,'pointermove',e=>{
    if(grab?.id!==e.pointerId)return
    const z=phase(e)-grab.a
    const delta=z-tau*Math.round(z/tau)
    draw(grab.q-Math.min(1.48,Math.max(-1.48,delta/step)))
  })
  on(sea,'pointerup',e=>{
    if(grab?.id!==e.pointerId)return
    const g=grab;grab=null
    if(Math.hypot(e.clientX-g.x,e.clientY-g.y)<7){
      if(g.hit!==-1&&g.hit!==index)choose(g.hit)
      else move(Math.round(g.q)+1)
    }else move(Math.round(position+.22*Math.sign(position-g.q)))
  })
  on(sea,'pointercancel',()=>{if(grab){grab=null;choose(index)}})
  function seek(t){draw(3*t);index=wrap(Math.round(position))}
  function play(){api.tween(p.duration,t=>{draw(3*(.5-.5*Math.cos(t*Math.PI)));commit(wrap(Math.round(position)))})}
  return {seek,play}
}
