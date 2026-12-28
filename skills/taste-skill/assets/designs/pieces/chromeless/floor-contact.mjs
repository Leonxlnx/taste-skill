export const meta={
  id:'floor-contact',title:'Floor contact',kind:'component',
  tags:['motion study','timing','onion skin','animation'],
  use:'Set the spacing and retained energy of a bouncing ball. Equally timed drawings follow the same gravity between impacts.',
  interaction:'Pull the peak of the rebound to change height and spacing. Use the arrows to refine the path. Tap the ball or press Space to run it. Escape restores the original arc.',
  ratio:1.75,defaults:{paper:'#dde2ee',ink:'#182742',accent:'#ff602f',restitution:.78,duration:2100}
}
export function mount(root,p,api){
  api.css('svg{display:block;width:100%;height:100%;user-select:none}.peak{cursor:grab;touch-action:none;outline:0}.peak:active{cursor:grabbing}.peak:focus-visible .hub,.peak:hover .hub{stroke-width:6}.ball{cursor:pointer;outline:none}.ball:focus-visible .edge{stroke-width:6}')
  const {paper,ink,accent}=p
  const svg=api.svg('svg',{viewBox:'0 0 1000 570',role:'group','aria-label':'Bounce trajectory'},root)
  const attr=(g,a)=>{for(const [k,v] of Object.entries(a))g.setAttribute(k,v)}
  const path=(g,d,fill,stroke,width=1)=>api.svg('path',{d,fill,stroke,'stroke-width':width},g)
  const circle=(g,r,fill,stroke,width=1)=>api.svg('circle',{r,stroke,fill,'stroke-width':width},g)
  const cl=(n,a,b)=>Math.max(a,Math.min(n,b))
  const defs=api.svg('defs',{},svg)
  const shade=api.svg('radialGradient',{id:'fc-rubber',cx:'.32',cy:'.27',r:'.78'},defs)
  for(const [offset,c,v] of [[0,'#fff',.25],[.52,'#fff',0],[.85,ink,.18],[1,ink,.37]])api.svg('stop',{offset,'stop-color':c,'stop-opacity':v},shade)
  const court=api.svg('g',{},svg)
  path(court,'M-5000 0H5000V5000H-5000Z',ink)
  path(court,'M-5000 28H5000M228 0L-2000 2000M796 0L3040 2000','none',paper,2).setAttribute('opacity',.48)
  const shadow=api.svg('ellipse',{cy:3,fill:ink},court)
  const startX=100,distance=800
  let floor=433,rise=320
  const guide=path(svg,'','none',ink,1.35)
  guide.setAttribute('opacity',.6)
  const frames=Array.from({length:21},()=>{
    const g=api.svg('g',{},svg)
    circle(g,55,'none',ink,1.3)
    const meridian=path(g,'M0 -55Q-47 -5 0 55Q47 5 0 -55Z','none',ink,1.15)
    circle(g,3,ink)
    return {g,meridian}
  })
  const ball=api.svg('g',{class:'ball',tabindex:'0',role:'button','aria-label':'Run the bounce'},svg)
  circle(ball,55,accent,ink,2).setAttribute('class','edge')
  const seams=api.svg('g',{},ball)
  path(seams,'M0 -55C-5 -19 -5 19 0 55M-55 0C-22 8 22 8 55 0M-39 -39C-8 -25 -8 25 -39 39M39 -39C8 -25 8 25 39 39','none',ink,3.8)
  circle(ball,55,'url(#fc-rubber)')
  const handle=api.svg('g',{class:'peak',tabindex:0,role:'button','aria-label':'First rebound. Left and right change spacing, up and down change height.'},svg)
  path(handle,'M-49 0H49M0 -21V21','none',ink,1.9)
  path(handle,'M-44 -4L-49 0L-44 4M44 -4L49 0L44 4','none',ink,1.7)
  circle(handle,12,accent,ink,2).setAttribute('class','hub')
  circle(handle,46,'transparent')
  let gap=209,bounce=cl(Number(p.restitution)||.78,.34,.95),drag,progress=0
  function state(x){
    // The initial fall takes one unit of time. Restitution scales velocity
    // linearly, so the maximum height falls quadratically.
    let dt=(x-startX)/gap
    if(dt<1)return {x,y:floor-rise*(1-dt*dt),speed:dt,impact:1-dt}
    dt--
    let r=bounce
    while(dt>2*r&&r>.04){dt-=2*r;r*=bounce}
    if(r<=.04)return {x,y:floor,speed:0,impact:1}
    return {x,y:floor-rise*dt*(2*r-dt),speed:dt-r,impact:Math.min(dt,Math.abs(2*r-dt))}
  }
  function position(t){
    progress=t
    const {x,y,speed,impact}=state(startX+distance*t)
    const squash=.2*Math.max(0,1-impact/.106)**2
    const stretch=.046*Math.abs(speed)*(1-squash*5)
    const sy=1-squash+stretch,sx=1/sy
    attr(ball,{transform:'translate('+x+' '+Math.min(y+squash*55,floor+55-55*sy)+') scale('+sx+' '+sy+')'})
    attr(seams,{transform:'rotate('+(18+t*704)+')'})
    const alt=(floor-y)/rise
    attr(shadow,{cx:x,rx:62+alt*42,ry:7+alt*11,opacity:.67-alt*.5})
    frames.forEach(({g,meridian},i)=>{
      const d=Math.abs(i/20-t)
      g.setAttribute('opacity',.13+.42*Math.max(0,1-d*2.7))
      meridian.setAttribute('opacity',d<.23?.62:.18)
    })
  }
  function draw(){
    let d='M100 '+(floor-rise)
    for(let i=1;i<=200;i++){
      const {x,y}=state(startX+i*4)
      d+='L'+x+' '+y.toFixed(2)
    }
    attr(guide,{d})
    frames.forEach(({g},i)=>{
      const {x,y}=state(startX+distance*i/20)
      attr(g,{transform:'translate('+x+' '+y+') rotate('+(18+704*i/20)+')'})
    })
    attr(handle,{transform:'translate('+(startX+gap*(1+bounce))+' '+(floor-rise*bounce*bounce)+')'})
    position(progress)
  }
  function set(x,y){
    bounce=cl(Math.sqrt(Math.max(0,(floor-y)/rise)),.34,.95)
    gap=cl((x-startX)/(1+bounce),135,337)
    draw()
  }
  function run(){api.tween(p.duration,position)}
  function reset(){
    api.stop();gap=209;bounce=cl(Number(p.restitution)||.78,.34,.95);progress=0;draw()
  }
  api.on(ball,'click',run)
  api.on(handle,'pointerdown',e=>{
    if(drag||e.button!==0)return
    api.stop()
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,a:startX+gap*(1+bounce),b:floor-rise*bounce*bounce}
    handle.setPointerCapture(e.pointerId)
  })
  api.on(handle,'pointermove',e=>{
    if(e.pointerId!==drag?.id)return
    const scale=svg.getScreenCTM().a
    set(drag.a+(e.clientX-drag.x)/scale,drag.b+(e.clientY-drag.y)/scale)
  })
  api.on(handle,'lostpointercapture',()=>drag=null)
  api.on(svg,'keydown',e=>{
    if(e.key==='Escape'){reset();return}
    if(e.key===' '||e.key==='Enter'){e.preventDefault();run();return}
    const dir={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowRight:[1,0],ArrowLeft:[-1,0]}[e.key]
    if(!dir)return
    e.preventDefault();api.stop()
    set(startX+gap*(1+bounce)+dir[0]*9,floor-rise*bounce*bounce+dir[1]*9)
  })
  api.resize((w,h)=>{
    const H=cl(1000*h/Math.max(1,w),570,1360)
    svg.setAttribute('viewBox','0 0 1000 '+H)
    floor=H*.854-55
    rise=floor-H*.198
    court.setAttribute('transform','translate(0 '+(floor+55)+')')
    draw()
  })
  return {seek:position,play:run}
}
