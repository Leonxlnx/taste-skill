export const meta={
  id:'one-take',title:'One take',kind:'component',ratio:1.55,
  tags:['pan and zoom','camera path','timeline','photography'],
  use:'Scrub a curved camera move across a still. Every frame on the strip shows the crop at its own position in time.',
  interaction:'Scrub the strip or pull the camera frame sideways. Use the arrow keys to jog and Space to run the move.',
  defaults:{paper:'#0b141c',ink:'#ffffff',accent:'#ffcf52',font:'IBM Plex Mono, monospace',images:['@coast/6'],position:.42,duration:4500}
}
export function mount(root,p,api){
  api.css('svg{display:block;user-select:none;outline:none}.monitor{width:100%;height:100%}.scrub{touch-action:pan-y;cursor:ew-resize}.camera{touch-action:pan-y;cursor:grab}.camera:active{cursor:grabbing}.monitor:focus-visible .focus{stroke-width:5}.guide{pointer-events:none}')
  const svg=api.svg('svg',{class:'monitor',role:'slider',tabindex:0,'aria-label':'Camera time','aria-valuemin':0,'aria-valuemax':100},root)
  const ink='var(--ink)',amber='var(--accent)',paper='var(--paper)'
  const defs=api.svg('defs',{},svg)
  const set=(el,attrs)=>{for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v)}
  const still=api.svg('image',{id:'take-source',href:p.images?.[0],preserveAspectRatio:'xMidYMid slice'},defs)
  const ref=g=>api.svg('use',{href:'#take-source'},g)
  ref(svg)
  const shade=api.svg('path',{'fill-rule':'evenodd',fill:paper,opacity:.62},svg)
  const route=api.svg('path',{fill:'none',stroke:ink,'stroke-width':1.6,'stroke-dasharray':'4 6','stroke-linecap':'round'},svg)
  const endpoints=[0,1].map(()=>api.svg('circle',{r:5,stroke:ink,'stroke-width':1.8,fill:paper},svg))
  const camera=api.svg('g',{class:'camera'},svg)
  const frame=api.svg('rect',{class:'focus',fill:'transparent',stroke:ink,'stroke-width':1.4},camera)
  const corners=api.svg('path',{fill:'none',stroke:amber,'stroke-width':4.5},camera)
  api.svg('circle',{r:10,fill:'none',stroke:amber,'stroke-width':1.7},camera)
  api.svg('path',{d:'M-16 0H16M0 -16V16',stroke:amber,'stroke-width':1.6},camera)
  const strip=api.svg('g',{class:'scrub'},svg)
  const backing=api.svg('rect',{fill:paper},strip)
  const thumbnails=api.svg('g',{},strip)
  const head=api.svg('g',{class:'guide'},strip)
  api.svg('path',{d:'M-7 0H7V7L1 14V78H-1V14L-7 7Z',fill:amber},head)
  const flag=api.svg('g',{},head)
  api.svg('rect',{width:68,height:24,y:-28,x:-34,rx:3,fill:amber},flag)
  const stamp=api.svg('text',{fill:paper,'font-size':14,'font-weight':600,y:-11,'text-anchor':'middle'},flag)
  let W=680,H=440,top=360,t=Math.max(0,Math.min(1,Number(p.position)||0))
  function crop(u){
    const w=Math.min(W*.48,top*.95)*(1-.36*u)
    const x=W*(.25+.54*u)
    const y=top*(.655-.17*u-.24*Math.sin(Math.PI*u))
    return {x,y,w,h:w*9/16}
  }
  function show(value){
    t=Math.min(1,Math.max(0,value))
    const {x,y,w,h}=crop(t),a=w/2,b=h/2
    set(camera,{transform:'translate('+x+' '+y+')'})
    set(frame,{x:-a,y:-b,width:w,height:h})
    set(shade,{d:'M0 0H'+W+'V'+top+'H0ZM'+(x-a)+' '+(y-b)+'h'+w+'v'+h+'h'+(-w)+'Z'})
    let d=''
    for(const i of [-1,1])for(const j of [-1,1])d+='M'+(i*(a-17))+' '+(j*b)+'h'+(i*17)+'v'+(-j*17)
    set(corners,{d})
    const at=8+t*(W-16)
    set(head,{transform:'translate('+at+' '+(top+2)+')'})
    set(flag,{transform:'translate('+(Math.max(39,Math.min(W-39,at))-at)+' 0)'})
    stamp.textContent=(t*Number(p.duration)/1000).toFixed(2)+'s'
    set(svg,{'aria-valuenow':Math.round(t*100),'aria-valuetext':stamp.textContent})
  }
  api.resize((w,h)=>{
    const ratio=w/Math.max(1,h)
    W=Math.min(1040,Math.max(286,440*ratio))
    H=Math.max(328,Math.min(780,W/Math.max(.01,ratio)));top=H-80
    set(svg,{viewBox:'0 0 '+W+' '+H})
    set(still,{width:W,height:top})
    set(backing,{y:top,width:W,height:80})
    set(route,{d:'M'+Array.from({length:61},(_,i)=>{const a=crop(i/60);return a.x+','+a.y}).join('L')})
    endpoints.forEach((v,i)=>{const a=crop(i);set(v,{cx:a.x,cy:a.y})})
    thumbnails.replaceChildren()
    const n=Math.max(3,Math.round((W-14)/105)),width=(W-14)/n
    for(let i=0;i<n;i++){
      const c=crop(i/(n-1))
      const cell=api.svg('svg',{x:8+i*width,y:top+10,width:width-2,height:62,viewBox:[c.x-c.w/2,c.y-c.h/2,c.w,c.h].join(' '),overflow:'hidden',preserveAspectRatio:'xMidYMid slice'},thumbnails)
      ref(cell)
    }
    show(t)
  })
  let drag=null
  function local(e){
    const pt=svg.createSVGPoint()
    pt.x=e.clientX;pt.y=e.clientY
    return pt.matrixTransform(svg.getScreenCTM().inverse()).x
  }
  function jog(e){
    if(drag?.id!==e.pointerId)return
    const x=local(e)
    show(drag.strip?(x-8)/(W-16):drag.t+(x-drag.x)/(.54*W))
  }
  for(const g of [strip,camera]){
    api.on(g,'pointerdown',e=>{
      if(drag||e.button!==0)return
      api.stop();drag={id:e.pointerId,x:local(e),t,strip:g===strip};g.setPointerCapture(e.pointerId);jog(e)
    })
    api.on(g,'pointermove',jog)
    api.on(g,'lostpointercapture',()=>{drag=null})
  }
  function play(){api.tween(p.duration,show)}
  api.on(svg,'keydown',e=>{
    const d={ArrowLeft:-1,ArrowRight:1,ArrowUp:1,ArrowDown:-1}[e.key]
    if(!d&&![' ','Home','End','Enter'].includes(e.key))return
    api.stop();e.preventDefault()
    if(e.key===' '||e.key==='Enter')play()
    else show(d?t+d*(e.shiftKey ? .1:.01):e.key==='Home'?0:1)
  })
  return {seek:show,play}
}
