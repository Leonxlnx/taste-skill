export const meta={
  id:'register-shift',title:'Register shift',kind:'text',
  tags:['halftone','overprint','lithography'],
  use:'Overprint two screened impressions of the same headline.',
  interaction:'Pull the red plate out of register and release it. Tap or use Enter to run a print pass.',
  ratio:1.72,defaults:{text:'ÉCHO',font:'Archivo, Arial Black, sans-serif',paper:'#f8f6f0',ink:'#067ec8',accent:'#fa4434',duration:2040}
}

export function mount(root,p,api){
  api.css('.press{position:absolute;inset:0;cursor:grab;user-select:none;touch-action:pan-y;overflow:hidden;background:var(--paper);isolation:isolate}'+
    '.press:focus-visible{outline:2px solid var(--ink);outline-offset:-5px}.press:active{cursor:grabbing}'+
    '.plate{position:absolute;left:50%;top:50%;line-height:1;font-family:var(--font);font-weight:900;letter-spacing:-.069em;padding-right:.055em;white-space:pre;mix-blend-mode:multiply;pointer-events:none;color:transparent;background-clip:text;-webkit-background-clip:text;background-size:var(--dot) var(--dot);transform-origin:49% 62%}'+
    '.key{background-color:var(--ink);background-image:radial-gradient(circle,var(--paper) 0% 12%,transparent 17%)}'+
    '.spot{background-image:radial-gradient(circle,var(--accent) 0% 60%,transparent 66%)}')
  const field=api.el('div',{class:'press',role:'button',tabindex:0,'aria-label':p.text+'. Shift the printing plate.'},root)
  const word=String(p.text).replace(/\s+/gu,' ').trim()
  const key=api.el('span',{class:'plate key','aria-hidden':true},field,word)
  const spot=api.el('span',{class:'plate spot','aria-hidden':true},field,word)
  let w=0,h=0,size=0,x=.069,y=-.046,angle=0,grab=null
  function move(dx,dy,tilt){
    x=dx;y=dy;angle=tilt
    const base='translate(-50%,-50%) rotate(-6deg) '
    key.style.transform=base+'translate('+-size*.032+'px,'+size*.062+'px)'
    spot.style.transform=base+'translate('+(x-.032)*size+'px,'+(y+.062)*size+'px) rotate('+angle+'deg)'
  }
  function fit(){
    if(!w||!h) return
    key.style.fontSize='160px'
    const ratio=160/Math.max(1,key.offsetWidth)
    size=Math.min(.761*w*ratio,h/(1.31+.113/ratio))
    key.style.fontSize=spot.style.fontSize=size+'px'
    field.style.setProperty('--dot',Math.max(2.2,Math.min(w*.008,size*.023))+'px')
    move(x,y,angle)
  }
  function seek(t){
    const u=q=>{const f=Math.min(1,Math.max(0,q));return f*f*(3-2*f)}
    const slip=u(t/.32)-u((t-.37)/.28)
    const lock=u((t-.3)/.32)-u((t-.76)/.24)
    const kick=Math.sin(Math.PI*2*u((t-.56)/.17))*.016
    move(.069*(1-lock)-.29*slip+kick,-.046*(1-lock)-.13*slip,6.8*slip-kick*28)
  }
  function play(){grab=null;api.tween(p.duration,seek)}
  api.resize((a,b)=>{w=a;h=b;fit()})
  document.fonts.load('900 160px '+p.font,word).then(()=>{if(!api.signal.aborted)fit()}).catch(()=>{})
  api.on(field,'pointerdown',e=>{
    if(e.button!==0 || !e.isPrimary) return
    api.stop();field.setPointerCapture(e.pointerId)
    grab={left:e.clientX,top:e.clientY,x,y,angle,moved:false}
  })
  api.on(field,'pointermove',e=>{
    if(!grab||!e.isPrimary||!size)return
    const dx=e.clientX-grab.left,dy=e.clientY-grab.top
    if(!grab.moved&&Math.hypot(dx,dy)<4)return
    grab.moved=true
    const f=Math.max(.2,field.getBoundingClientRect().width/w)*size
    const bound=(v,k)=>Math.max(-k,Math.min(k,v))
    move(bound(grab.x+dx/f,.38),bound(grab.y+dy/f,.31),bound(grab.angle+dy/f*9,8))
  })
  function release(e){
    if(!grab||!e.isPrimary) return
    if(!grab.moved&&e.type==='pointerup'){play();return}
    const a=x,b=y,r=angle
    grab=null
    api.tween(580,t=>{
      const v=(1-t)**3*Math.cos(t*7)
      move(.069+(a-.069)*v,-.046+(b+.046)*v,r*v)
    })
  }
  for(const name of ['pointerup','pointercancel','lostpointercapture'])api.on(field,name,release)
  api.on(field,'keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();play()}})
  return {seek,play}
}
