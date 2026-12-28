export const meta = {
  id:'camera-obscura', title:'Camera obscura', kind:'component', ratio:1.75,
  tags:['pinhole','optics','balloon','engraving'],
  use:'Trace the crown and gondola of a balloon through a single pinhole.',
  interaction:'Move either balloon vertically, tap a height, or press Up and Down.',
  defaults:{paper:'#c9dfef', ink:'#131f3b', accent:'#ed4839', font:'Newsreader, Georgia, serif',
    labels:['Object','Pinhole','Inverted image'], altitude:0.73, duration:4400}
}

export function mount(root,p,api){
  api.css('svg{display:block;width:100%;height:100%;user-select:none;cursor:crosshair;touch-action:pan-y}svg:focus-visible{outline-offset:-4px}.craft{cursor:ns-resize;touch-action:none}text{font-family:var(--font);font-style:italic;letter-spacing:-.02em}')
  const svg=api.svg('svg',{tabindex:0,role:'slider','aria-label':'Balloon altitude','aria-orientation':'vertical','aria-valuemin':0,'aria-valuemax':100},root)
  const s=(el,at,g=svg,copy)=>api.svg(el,at,g,copy)
  const line=(d,stroke=p.ink,w=1,parent=svg,ex={})=>s('path',{d,fill:'none',stroke,'stroke-width':w,...ex},parent)
  const def=s('defs',{})
  const hatch=s('pattern',{id:'obscura-hatch',width:7,height:7,patternUnits:'userSpaceOnUse',patternTransform:'rotate(34)'},def)
  line('M1 0V7',p.paper,1,hatch,{opacity:.43})
  const halftone=s('pattern',{id:'obscura-print',width:5,height:4,patternUnits:'userSpaceOnUse'},def)
  s('circle',{cx:2,cy:1.5,r:.84,fill:p.ink,opacity:.48},halftone)
  const sky=s('linearGradient',{id:'obscura-sky',x1:0,x2:0,y1:0,y2:1},def)
  s('stop',{offset:'0%', 'stop-color':p.paper},sky)
  s('stop',{offset:'100%', 'stop-color':'#fffdf4'},sky)
  const silk=s('g',{id:'obscura-silk','stroke-linejoin':'round',stroke:p.ink,fill:'none'},def)
  const bulb='M-14 50C-21 27 -81 6 -81 -47C-81 -93 -45 -121 0 -121C45 -121 81 -93 81 -47C81 6 21 27 14 50Z'
  s('path',{d:bulb,fill:'#fffbe9','stroke-width':2.3},silk)
  for(const sign of [-1,1]){
    const panel=s('g',{transform:'scale('+sign+',1)'},silk)
    s('path',{d:'M0 -121C22 -120 39 -93 39 -47C39 -1 11 31 7 50H3C7 17 13 3 13 -47C13 -88 9 -118 0 -121Z M0 -121C42 -121 81 -93 81 -47C81 6 21 27 14 50H11C18 27 61 5 61 -47C61 -94 29 -118 0 -121Z',fill:p.accent,'stroke-width':1.2},panel)
    line('M0 -121C32 -121 72 -94 72 -47C72 4 20 33 12 50',p.ink,.75,panel,{opacity:.7})
    line('M13 44 31 22 10 87M22 30 9 87 M9 49 6 87M5 49 3 87',p.ink,1.2,panel)
  }
  s('path',{d:'M-80 -49Q-72 -31 -61 -46Q-50 -29 -39 -43Q-28 -27 -13 -41Q0 -25 13 -41Q28 -27 39 -43Q50 -29 61 -46Q72 -31 80 -49',fill:'none','stroke-width':1.4},silk)
  line('M-80 -52Q0 -38 80 -52 M-80 -56Q0 -42 80 -56 M-70 -88Q0 -68 70 -88',p.ink,1.5,silk)
  s('path',{d:'M-69 -8C-35 22 51 -2 70 -80C100 -23 44 8 14 50H-14Q-23 27 -69 -8',fill:'url(#obscura-print)',stroke:'none'},silk)
  s('path',{d:'M-14 48H14L16 57L-16 57Z M-13 87H13L10 105H-10Z M-7 -121V-124H7V-121Z',fill:p.ink},silk)
  line('M-12 52H12M-10 91H10M-9 95H9M-9 99H9',p.paper,1.1,silk)
  const land=s('g',{})
  s('rect',{x:-1600,y:-960,width:2200,height:1180,fill:'url(#obscura-sky)'},land)
  for(const [x,y,z] of [[350,-190,.95],[36,-105,.54],[380,42,.61],[58,120,.7],[-150,-240,1.4]]){
    const cloud=s('g',{transform:'translate('+x+','+y+') scale('+z+')'},land)
    s('path',{d:'M-93 0Q-90 -6 -66 -9Q-53 -27 -25 -19C-17 -56 28 -60 39 -29Q72 -30 73 -11Q95 -7 98 0Z',fill:'#fffef8',opacity:.85},cloud)
    line('M-93 1H98 M-69 6H30 M-37 11H57 M-9 16H11',p.ink,.86,cloud,{opacity:.35})
  }
  const ridge='M-1400 112H-48L36 145L70 133L145 174L217 163L283 175L356 115L374 123L415 90L470 132L502 106V1100H-1400Z'
  s('path',{d:ridge,fill:p.paper},land)
  s('path',{d:ridge,fill:'url(#obscura-print)',stroke:p.ink,'stroke-width':1},land)
  s('path',{d:'M-1500 164H-42L38 181L101 173L176 212L270 206L352 187L450 142L500 153V1000H-1500Z',fill:p.ink,opacity:.65},land)
  for(let i=0;i<19;i++) line('M'+(-45+i*5)+' '+(212+6*i)+' h'+(420-i*15),p.paper,.9,land,{opacity:.53})
  const chamber=s('g',{})
  s('path',{d:'M480 -1100H2300V1100H480V5H503V-5H480Z',fill:p.ink},chamber)
  const wall=s('path',{fill:'url(#obscura-hatch)'},chamber)
  const edge=s('path',{fill:'none',stroke:p.paper,'stroke-width':2.3},chamber)
  line('M-1600 0H476',p.ink,1.4,svg,{'stroke-dasharray':'9 8',opacity:.5})
  line('M509 0H950',p.paper,1.2,svg,{'stroke-dasharray':'9 8',opacity:.35})
  const beam=s('path',{fill:p.accent,opacity:.17})
  const rays=[-122,105].map((h,i)=>({
    h,light:line('',p.ink,1.6),dark:line('',i?p.paper:p.accent,2.4),
    tip:s('path',{d:'M-9 -5L5 0L-9 5Z',fill:i?p.paper:p.accent})
  }))
  const real=s('use',{href:'#obscura-silk',class:'craft'})
  const inverted=s('use',{href:'#obscura-silk',class:'craft'})
  s('circle',{cx:491,cy:0,r:4.7,fill:'#fffbe9'})
  const legends=[220,491,790].map((x,i)=>{
    const g=s('g',{})
    const t=s('text',{x,y:0,fill:p.paper,'text-anchor':'middle','font-size':28},g,p.labels?.[i]??meta.defaults.labels[i])
    if(t.textContent.length>15){t.setAttribute('textLength',187);t.setAttribute('lengthAdjust','spacingAndGlyphs')}
    return g
  })
  const pinLeader=line('M491 12V209',p.paper,1.2,svg,{'stroke-dasharray':'2 4'})
  const clamp=x=>Math.min(1,Math.max(0,x))
  let value=clamp(Number(p.altitude)||0),range=90
  function move(t){
    value=clamp(t)
    const y=range*(1-2*value), k=299/271
    real.setAttribute('transform','translate(220 '+y+')')
    inverted.setAttribute('transform','translate(790 '+(-k*y)+') scale('+k+' '+(-k)+')')
    beam.setAttribute('d','M220 '+(y-122)+'L790 '+(-k*(y-122))+'V'+(-k*(y+105))+'L220 '+(y+105)+'Z')
    for(const r of rays){
      const h=y+r.h
      r.light.setAttribute('d','M220 '+h+'L491 0')
      r.dark.setAttribute('d','M491 0L790 '+(-k*h))
      r.tip.setAttribute('transform','translate(598 '+(-h*107/271)+') rotate('+(-Math.atan2(h,271)*180/Math.PI)+')')
    }
    svg.setAttribute('aria-valuenow',Math.round(value*100))
  }
  api.resize((w,h)=>{
    const a=w/Math.max(1,h)
    const half=Math.max(269,Math.min(597,500/Math.max(.5,a)))
    const width=Math.max(1000,Math.min(3100,a*538))
    svg.setAttribute('viewBox',[(1000-width)/2,-half,width,2*half].join(' '))
    const frame=half-51
    edge.setAttribute('d','M503 -5V'+(-frame+14)+'H934V'+(frame-14)+'H503V5')
    wall.setAttribute('d','M480 -5V'+(-frame-8)+'H956V'+(frame+8)+'H480V5H503V'+(frame-14)+'H934V'+(-frame+14)+'H503V-5Z')
    legends.forEach(l=>l.setAttribute('transform','translate(0 '+(half-11)+')'))
    pinLeader.setAttribute('d','M491 16V'+(frame-2))
    range=(frame-24)/1.104-125
    move(value)
  })
  let drag=null
  function point(e){
    const m=svg.getScreenCTM()
    return [(e.clientX-m.e)/m.a,(e.clientY-m.f)/m.d]
  }
  function follow(e){if(drag?.id===e.pointerId)move(.5-drag.scale*(point(e)[1]-drag.offset)/(2*range))}
  api.on(svg,'pointerdown',e=>{
    if(e.button!==0||drag)return
    api.stop()
    const [x,y]=point(e),scale=x>490?-271/299:1
    drag={id:e.pointerId,scale,offset:e.target===real||e.target===inverted?y-range*(1-2*value)/scale:0}
    svg.setPointerCapture(e.pointerId)
    follow(e)
  })
  api.on(svg,'pointermove',follow)
  api.on(svg,'lostpointercapture',()=>{drag=null})
  api.on(svg,'keydown',e=>{
    const v={ArrowUp:value+.06,ArrowDown:value-.06,ArrowLeft:value-.06,ArrowRight:value+.06,Home:0,End:1}[e.key]
    if(v!=null){e.preventDefault();api.stop();move(v)}
  })
  const seek=t=>move(.5-.48*Math.cos(Math.PI*t))
  return {seek,play:()=>api.tween(p.duration,seek)}
}
