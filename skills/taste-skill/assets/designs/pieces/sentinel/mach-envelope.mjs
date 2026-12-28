export const meta={
  id:'mach-envelope',title:'Mach envelope',kind:'component',ratio:1.75,
  tags:['aerodynamics','shock cone','aircraft','waves'],
  use:'Compare the circular wavefronts of a moving point source as it passes the speed of sound.',
  interaction:'Scrub horizontally or use Left and Right to vary the Mach number. Press Home for the subsonic case.',
  defaults:{paper:'#1545aa',ink:'#f5fcff',accent:'#efe845',font:'IBM Plex Mono, monospace',speed:1.68,duration:4800}
}

export function mount(root,p,api){
  api.css('svg{display:block;width:100%;height:100%;touch-action:pan-y;cursor:ew-resize;user-select:none}svg:focus-visible{outline-offset:-4px}text{font-family:var(--font);font-variant-numeric:tabular-nums}')
  const svg=api.svg('svg',{tabindex:0,role:'slider','aria-label':'Mach number','aria-valuemin':.4,'aria-valuemax':2.4},root)
  const s=(el,at,g=svg,text)=>api.svg(el,at,g,text)
  const line=(d,stroke=p.ink,w=1,parent=svg,extra={})=>s('path',{d,fill:'none',stroke,'stroke-width':w,...extra},parent)
  const planePath=(g,d,fill=p.ink,stroke=p.paper,w=2)=>s('path',{d,fill,stroke,'stroke-width':w,'stroke-linejoin':'round'},g)
  const waves=s('g',{fill:'none',stroke:p.ink,'stroke-width':1.2})
  const fronts=Array.from({length:42},(_,i)=>s('circle',{cy:0,opacity:.93-.6*i/42},waves))
  const envelope=line('',p.accent,4)
  const heading=line('',p.ink,1.3,svg,{'stroke-dasharray':'8 9',opacity:.65})
  const jet=s('g',{})
  planePath(jet,'M-461 -8L-523 -129L-491 -129L-366 -25L-298 -18V-7Z')
  planePath(jet,'M-495 -115H-477L-445 -88H-481Z',p.accent,'none')
  line('M-434 -17L-502 -128 M-452 -64L-474 -105',p.paper,1.5,jet)
  planePath(jet,'M-9 -1Q-20 -6 -37 -14L-75 -25Q-107 -31 -167 -30L-416 -18L-534 -11L-534 4L-421 9L-304 16L-137 15Q-73 14 -9 3L0 0Z')
  planePath(jet,'M-487 -3L-398 -7L-105 -7Q-55 -7 -12 0L-69 4L-295 6L-489 2Z',p.paper,'none')
  planePath(jet,'M-109 -24L-82 -23L-57 -16L-77 -16L-110 -17Z',p.paper,'none')
  line('M-88 -24L-89 -16 M-76 -23L-79 -16',p.ink,2.4,jet)
  for(let i=0;i<27;i++)s('rect',{x:-126-9.2*i,y:-4,width:4,height:4,rx:1,fill:p.ink},jet)
  line('M-54 -19L-65 -5 M-439 -16L-436 9 M-382 -16V11 M-121 -17V9 M-384 -13L-168 -20',p.paper,1.35,jet)
  planePath(jet,'M-490 8L-296 -1L-122 0L-197 6L-267 15L-430 19Z')
  planePath(jet,'M-430 19L-426 39L-291 39L-260 18Z')
  planePath(jet,'M-425 27H-289L-287 36H-425Z',p.paper,'none')
  planePath(jet,'M-424 20H-456L-462 31L-445 37H-424Z',p.accent)
  line('M-438 20V37M-446 21L-448 34M-335 19V39M-403 19V38M-212 7L-373 13',p.paper,1.6,jet)
  line('M-575 -1H-535 M-557 -7H-535 M-551 5H-535 M-569 26H-467 M-610 33H-473',p.accent,2,jet)
  s('circle',{r:6,fill:p.accent,stroke:p.paper,'stroke-width':1.5},jet)
  const ruler=s('g',{})
  const under=s('rect',{fill:p.paper},ruler)
  const scale=s('g',{},ruler)
  line('M0 0H2050',p.ink,1.3,scale)
  for(let i=0;i<=55;i++){
    const x=i*36
    line('M'+x+' 0v'+(i%5===0?25:11),p.ink,i%5===0?2.45:1,scale)
  }
  const numbers=Array.from({length:12},(_,i)=>s('text',{'font-size':21,'text-anchor':'middle',fill:p.ink},scale,(i*.5).toFixed(1)))
  const readout=s('g',{},ruler)
  s('path',{d:'M-118 -46H118V-8H10L0 6L-10 -8H-118Z',fill:p.accent},readout)
  const speed=s('text',{y:-16,'text-anchor':'middle',fill:p.paper,'font-size':30,'font-weight':600},readout)
  const fixed=s('path',{fill:'none',stroke:p.accent,'stroke-width':3},ruler)
  const clamp=m=>Math.max(.4,Math.min(2.4,m))
  let M=clamp(Number(p.speed)||1.68),width=1000,height=600,jy=0
  function redraw(m){
    M=clamp(m)
    const nose=width*(.69+.114*(M-.4)/2)
    jet.setAttribute('transform','translate('+nose+' '+jy+')')
    waves.setAttribute('transform','translate('+nose+' '+jy+')')
    const step=Math.max(22,(width+height)*.026)
    fronts.forEach((c,i)=>{
      const r=step*(i+1)
      c.setAttribute('cx',-M*r);c.setAttribute('r',r)
    })
    heading.setAttribute('d','M0 '+jy+'H'+width)
    const dx=height*1.6*Math.sqrt(Math.max(0,M*M-1))
    envelope.setAttribute('d',M<1?'':'M'+(nose-dx)+' '+(jy-height*1.6)+'L'+nose+' '+jy+'L'+(nose-dx)+' '+(jy+height*1.6))
    const offset=-360*M
    scale.setAttribute('transform','translate('+offset+' 0)')
    numbers.forEach((n,i)=>{
      n.setAttribute('x',180*i);n.setAttribute('y',53)
      n.setAttribute('opacity',1)
    })
    fixed.setAttribute('d','M0 5V31')
    ruler.setAttribute('transform','translate('+(width*.5)+' '+(height-84)+')')
    speed.textContent='Mach '+M.toFixed(2)
    svg.setAttribute('aria-valuenow',M.toFixed(2))
  }
  api.resize((w,h)=>{
    const a=w/Math.max(1,h)
    width=Math.min(1720,Math.max(832,a*540));height=Math.max(488,Math.min(1270,width/Math.max(.55,a)))
    jy=(height-82)*.49
    svg.setAttribute('viewBox','0 0 '+width+' '+height)
    under.setAttribute('x',-width);under.setAttribute('y',-56);under.setAttribute('width',width*2);under.setAttribute('height',300)
    redraw(M)
  })
  let drag
  api.on(svg,'pointerdown',e=>{
    if(e.button!==0||drag)return
    api.stop();drag={id:e.pointerId,x:e.clientX,m:M,start:e.clientY,moved:false}
    svg.setPointerCapture(e.pointerId)
  })
  api.on(svg,'pointermove',e=>{
    if(e.pointerId!==drag?.id)return
    const d=e.clientX-drag.x
    if(Math.abs(d)<4&&!drag.moved)return
    drag.moved=true
    const m=svg.getScreenCTM()
    const direction=(drag.start-m.f)/m.d>height-144?-1:1
    redraw(drag.m+direction*d/(m.a*360))
  })
  api.on(svg,'pointerup',e=>{
    if(e.pointerId!==drag?.id||drag.moved)return
    const m=svg.getScreenCTM(),d=(e.clientX-m.e)/m.a-width*.5
    const a=M,b=clamp(M+d/360)
    api.tween(390,t=>redraw(a+(b-a)*t*t*(3-2*t)))
  })
  api.on(svg,'lostpointercapture',()=>{drag=null})
  api.on(svg,'keydown',e=>{
    const v={ArrowRight:M+.05,ArrowLeft:M-.05,ArrowUp:M+.05,ArrowDown:M-.05,Home:.4,End:2.4,' ':1}[e.key]
    if(v!=null){e.preventDefault();api.stop();redraw(v)}
  })
  const seek=t=>redraw(.56+1.68*(.5-.5*Math.cos(t*Math.PI)))
  return {seek,play:()=>api.tween(p.duration,seek)}
}
