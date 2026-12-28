export const meta={
  id:'banked-mile',title:'Banked mile',kind:'component',ratio:1.9,
  tags:['scroll','running','sports','athletics','race track','photography','ellipse'],
  use:'Bring three moments on the track together in a banked turn and follow the runner out of it.',
  interaction:'Scrub horizontally, tap for the next turn or press the arrow keys to advance and reverse. Enter replays the run.',
  defaults:{paper:'#d7270e',ink:'#201d19',accent:'#fff2d6',images:['@motion/2','@motion/1','@motion/8'],duration:4400}
}

export function mount(root,p,api){
  api.css(`
    .race{position:absolute;inset:0;cursor:ew-resize;touch-action:pan-y pinch-zoom;user-select:none;isolation:isolate}
    .race:focus-visible{outline:2px solid var(--ink);outline-offset:-3px}
    .oval,.lines,.lens,.runner{position:absolute;left:0;top:0;pointer-events:none}
    .oval{transform-origin:50% 50%}
    .lines{overflow:visible;width:100%;height:100%}
    .lens{height:100%;width:100%;border-radius:50%;overflow:hidden;isolation:isolate;background:var(--ink)}
    .runner{object-fit:cover;max-width:none;transform-origin:center}
  `)
  const track=api.el('div',{class:'race',role:'slider',tabindex:0,'aria-label':'Run through the banked turn','aria-valuemin':0,'aria-valuemax':100},root)
  const lanes=[-1,0,1].map((s,i)=>{
    const oval=api.el('div',{class:'oval'},track)
    const land=api.svg('svg',{class:'lines',fill:'none','aria-hidden':true},oval)
    const lines=Array.from({length:5},(_,k)=>api.svg('ellipse',{stroke:k===0?'var(--ink)':'var(--accent)'},land))
    const cut=api.el('div',{class:'lens'},oval)
    const pic=api.el('img',{src:p.images[i%p.images.length],alt:'',class:'runner',draggable:false},cut)
    return {s,oval,lines,pic}
  })
  let w=1,h=1,time=0,drag
  const clamp=x=>Math.min(1,Math.max(0,x))
  const ramp=(a,b,t)=>{const u=clamp((t-a)/(b-a));return u*u*(3-2*u)}
  const mix=(a,b,t)=>a+(b-a)*t
  function seek(t){
    time=t
    track.setAttribute('aria-valuenow',Math.round(100*t))
    const turn=ramp(.04,.65,t),bank=ramp(.015,.47,t)-ramp(.47,.96,t)
    const exit=ramp(.51,.96,t),sprint=ramp(.33,.9,t)
    const U=Math.min(w,h)
    const portrait=w/h<1.01
    const a=portrait?-.8:-.49
    const roll=turn*Math.PI
    for(const {s,oval,lines,pic} of lanes){
      const orbit=s*(1-exit),side=Math.abs(s)
      const beat=Math.sin(Math.PI*clamp((t-(s+1)*.025)/.94))
      const x=portrait?.49*U*Math.sin(roll)+.086*w*Math.cos(roll):.335*w*Math.cos(roll)
      const y=portrait?.324*h*Math.cos(roll):-.091*h*Math.cos(roll)-.38*h*Math.sin(roll)
      const cx=w*.5+x*orbit+(side?0:.051*w*bank)
      const cy=h*.5+y*orbit+(side?0:.037*h*beat)
      const angle=mix(a-.57*bank+.12*s*(1-turn),portrait?-1.27:-.17,exit)
      const major=portrait?.68*w:w*.445
      const minor=portrait?.314*h:.512*h
      const heroA=portrait?h*.93:w*.907
      const heroB=portrait?w*.766:h*.793
      const aw=mix(major*(1.09-.13*side)+.3*U*bank,heroA+(.124-.056*s)*U*side,exit)
      const ah=mix(minor*(1.14-.14*side)-.115*U*bank,heroB+(.124-.056*s)*U*side,exit)
      oval.style.width=aw+'px';oval.style.height=ah+'px'
      oval.style.transform='translate3d('+(cx-aw*.5)+'px,'+(cy-ah*.5)+'px,0) rotate('+angle+'rad)'
      oval.style.zIndex=s===0?'3':s===1?'2':'1'
      const cs=Math.cos(angle),sn=Math.sin(angle)
      const coverX=Math.hypot(aw*cs,ah*sn)+2
      const coverY=Math.hypot(aw*sn,ah*cs)+2
      pic.style.width=coverX+'px';pic.style.height=coverY+'px'
      pic.style.objectPosition=(50+s*8*beat)+'% '+(s===0?48:51)+'%'
      pic.style.transform='translate3d('+((aw-coverX)/2)+'px,'+((ah-coverY)/2)+'px,0) rotate('+(-angle)+'rad) scale('+(1.04+.164*beat+.074*sprint*side)+')'
      lines.forEach((lane,i)=>{
        const padding=U*(.004+i*(.016+.012*bank))
        lane.setAttribute('cx',aw/2);lane.setAttribute('cy',ah/2)
        lane.setAttribute('rx',aw/2+padding);lane.setAttribute('ry',ah/2+padding)
        lane.setAttribute('stroke-width',i===0?Math.max(.8,.005*U):Math.max(.7,U*.0025))
        lane.style.opacity=i===0?'1':String((1-.1*i)*(1-.9*side*exit))
        if(i===4){
          lane.setAttribute('stroke-dasharray',(.076*U)+' '+(.012*U))
          lane.setAttribute('stroke-dashoffset',-t*U*1.6)
        }
      })
    }
  }
  api.resize((width,height)=>{w=Math.max(1,width);h=Math.max(1,height);seek(time)})
  function play(){api.tween(p.duration,seek)}
  api.on(track,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop();track.setPointerCapture(e.pointerId)
    drag={id:e.pointerId,x:e.clientX,t:time,moved:false}
  })
  api.on(track,'pointermove',e=>{
    if(drag?.id!==e.pointerId)return
    const dx=e.clientX-drag.x
    if(Math.abs(dx)>3)drag.moved=true
    if(drag.moved)seek(clamp(drag.t+dx/(w*.67)))
  })
  api.on(track,'pointerup',e=>{
    if(drag?.id!==e.pointerId)return
    if(!drag.moved){
      const start=time,end=start<.44?.45:start<.98?1:0
      api.tween(1250,u=>seek(mix(start,end,ramp(0,1,u))))
    }
    drag=null
  })
  api.on(track,'lostpointercapture',()=>drag=null)
  api.on(track,'keydown',e=>{
    if(e.key===' '||e.key==='Enter'){e.preventDefault();play();return}
    const delta={ArrowLeft:-.05,ArrowDown:-.05,ArrowRight:.05,ArrowUp:.05,Home:-1,End:1}[e.key]
    if(delta==null)return
    e.preventDefault();api.stop();seek(clamp(time+delta))
  })
  return {seek,play}
}
