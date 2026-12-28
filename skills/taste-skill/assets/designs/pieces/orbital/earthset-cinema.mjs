export const meta = {
  id:'earthset-cinema',title:'Earthset cinema',kind:'component',ratio:1.9,
  tags:['cinema','Earth','Moon','foreground','title sequence'],
  use:'Let a title set behind the real lunar skyline in Orion’s Earthset photograph, leaving a line of verse in its place.',
  interaction:'Scrub horizontally through the camera move. Tap or press Space to change the title, or step with the arrows.',
  defaults:{paper:'#020204',ink:'#f7f5ef',accent:'#d5e5fc',font:'Instrument Serif, Georgia, serif',
    images:['@cosmos/9'],text:'Home',line:'Everything I know\nfits inside that sliver.',duration:4400}
}

export function mount(root,p,api){
  api.css(`
    .scope{position:absolute;inset:0;cursor:ew-resize;touch-action:pan-y;user-select:none;isolation:isolate;overflow:hidden}
    .scope:focus-visible{outline:2px solid var(--ink);outline-offset:-5px}
    .frame,.frame img,.title,.line,.vignette{position:absolute;pointer-events:none}
    .frame{left:0;top:0;transform-origin:0 0}
    .frame img{inset:0;width:100%;height:100%;object-fit:cover}
    .title,.line{width:100%;text-align:center;left:0;line-height:.98;font-weight:400;text-shadow:0 .06em .5em #0007}
    .title{letter-spacing:-.04em;white-space:nowrap;transform-origin:50% 100%}
    .line{color:var(--accent);white-space:pre-line;letter-spacing:-.015em;overflow-wrap:anywhere;padding:0 6%}
    .rim{clip-path:polygon(0 56%,6% 55%,14% 54.2%,21% 53.55%,31% 53.1%,35.9% 53.3%,37.8% 51.4%,40% 49.8%,42.5% 48.5%,44.5% 48%,46.7% 47.7%,49% 47.8%,51% 48.6%,53% 49.5%,55% 51%,57% 53.1%,59.1% 55.65%,66% 57.1%,73% 58.9%,81% 61.2%,90% 64.5%,100% 68.7%,100% 100%,0 100%)}
    .vignette{inset:0;background:radial-gradient(ellipse at 48% 49%,transparent 34%,var(--paper) 104%);opacity:.69}
  `)
  const scene=api.el('div',{class:'scope',role:'slider',tabindex:'0','aria-valuemin':'0','aria-valuemax':'100','aria-label':p.text+' — '+p.line},root)
  const frame=api.el('div',{class:'frame','aria-hidden':'true'},scene)
  const photo={alt:'',src:p.images[0],draggable:false}
  api.el('img',photo,frame)
  const title=api.el('div',{class:'title'},frame,p.text)
  api.el('img',{...photo,class:'rim'},frame)
  api.el('div',{class:'vignette'},scene)
  const line=api.el('div',{class:'line','aria-hidden':'true'},scene,p.line)
  const clamp=x=>Math.max(0,Math.min(x,1))
  const smooth=x=>clamp(x)**2*(3-2*clamp(x))
  let w=1,h=1,s=1,t=0,grab
  const lines=String(p.line).split('\n')
  function render(v){
    t=clamp(v)
    const rise=smooth(t),fall=smooth((t-.05)/.71)
    const zoom=1+Math.min(.88,.52*w/h)*rise
    // Keep Earth anchored in the frame while the ground expands towards the viewer.
    const x=Math.min(0,Math.max(w-s*zoom,w*.5-s*.471*zoom))
    const y=h*(.491+.057*rise)-.478*s*.666875*zoom
    frame.style.transform='translate('+x+'px,'+y+'px) scale('+zoom+')'
    title.style.left=((w*.5-x)/zoom-s/2)+'px'
    title.style.bottom=(s*.666875*.55+h*(.013-.37*fall)/zoom)+'px'
    title.style.transform='scale('+(1-.21*fall)+')'
    title.style.opacity=String(1-smooth((t-.54)/.21))
    const fade=smooth((t-.5)/.43)
    line.style.opacity=String(fade)
    line.style.top=(22+5*fade)+'%'
    line.style.transform='translateY(-50%)'
    scene.setAttribute('aria-valuenow',Math.round(100*t))
  }
  api.resize((width,height)=>{
    w=width;h=height;s=Math.max(w*1.065,h*1.62)
    frame.style.width=s+'px';frame.style.height=s*.666875+'px'
    title.style.fontSize=Math.min(w*1.14/Math.max(3,Array.from(p.text).length),h*.386)+'px'
    line.style.fontSize=Math.min(h*.232/lines.length,w*.097,w*1.47/Math.max(1,...lines.map(s=>s.length)))+'px'
    render(t)
  })
  function cut(){const start=t,goal=t>.5?0:1;api.tween(p.duration*.63,u=>render(start+(goal-start)*u))}
  api.on(scene,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop();scene.setPointerCapture(e.pointerId);grab={x:e.clientX,id:e.pointerId,t}
  })
  api.on(scene,'pointermove',e=>{if(grab?.id===e.pointerId)render(grab.t+(e.clientX-grab.x)/(.68*w))})
  api.on(scene,'pointerup',e=>{if(grab?.id===e.pointerId&&Math.abs(grab.x-e.clientX)<4)cut();grab=null})
  api.on(scene,'lostpointercapture',()=>{grab=null})
  api.on(scene,'keydown',e=>{
    if(e.key===' '||e.key==='Enter'){e.preventDefault();if(!e.repeat)cut();return}
    const v={ArrowRight:t+.05,ArrowLeft:t-.05,ArrowUp:t+.05,ArrowDown:t-.05,Home:0,End:1}[e.key]
    if(v==null)return
    e.preventDefault();api.stop();render(v)
  })
  return {seek:render,play:()=>api.tween(p.duration,render)}
}
