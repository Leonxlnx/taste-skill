export const meta={
  id:'vespera-foil',title:'Vespera foil',kind:'component',ratio:1.55,
  tags:['identity','hot stamping','engraving','gaze'],
  use:'Set a publishing imprint below a watchful eye struck in metallic leaf.',
  interaction:'Move a pointer or use the arrow keys to direct the gaze and the foil reflection. Press to blink.',
  defaults:{paper:'#301427',ink:'#f3d9a1',accent:'#bf7840',font:'Bodoni Moda, Georgia, serif',text:'VESPERA',duration:3050}
}

export function mount(root,p,api){
  api.css(`
    button{position:absolute;inset:0;width:100%;height:100%;border:0;padding:0;cursor:crosshair;
      background:radial-gradient(ellipse at 34% 20%,#ffffff09,transparent 70%),repeating-linear-gradient(123deg,#ffffff06 0 .55px,transparent 1px 3px),repeating-linear-gradient(38deg,#00000013 0 .5px,transparent 1px 3px),linear-gradient(142deg,transparent 40%,#0004);
      user-select:none;touch-action:pan-y}
    button:focus-visible{outline-offset:-5px}
    svg{display:block;width:100%;height:100%;pointer-events:none;filter:drop-shadow(.45px 1.15px 0 #120411e0) drop-shadow(-.45px -.5px 0 #ffe5bb42)}
  `)
  const pad=api.el('button',{type:'button','aria-label':p.text+' — move the eye with arrow keys, press to blink'},root)
  const s=api.svg,svg=s('svg',{viewBox:'-437 -220 874 580','aria-hidden':true},pad)
  const defs=s('defs',{},svg),shine=s('linearGradient',{id:'vespera-metal',gradientUnits:'userSpaceOnUse',x1:-375,y1:-160,x2:375,y2:150,spreadMethod:'reflect'},defs)
  for(const [offset,c] of [[0,p.ink],[.14,p.accent],[.29,p.ink],[.35,'#fff9dd'],[.403,p.ink],[.415,p.accent],[.54,p.ink],[.71,p.accent],[.8,p.ink],[.85,'#fffcee'],[1,p.accent]]) s('stop',{offset,'stop-color':c},shine)
  const foil='url(#vespera-metal)'
  const engraving=s('g',{fill:foil},svg)
  const path=(parent,d,extra={})=>s('path',{d,...extra},parent)
  const outline=(parent,d,w)=>path(parent,d,{fill:'none',stroke:foil,'stroke-width':w})
  const polar=(a,r)=>[Math.cos(a)*r,Math.sin(a)*r]
  const star='M0 -22 Q2 -2 14 0 Q2 2 0 22 Q-2 2 -14 0 Q-2 -2 0 -22Z'
  // Tapered gravure strokes vary in groups of six. The side wings end in stars.
  let rays='',dots=''
  for(let i=0;i<120;i++){
    const a=2*Math.PI*i/120,c=Math.cos(a),q=Math.abs(c)
    const inner=86+90*q**4,outer=inner+32+64*Math.cos(i*Math.PI/6)**4+36*q**7
    rays+='M'+polar(a-.013,inner)+'Q'+polar(a+.012,inner+20)+' '+polar(a,outer)+'Q'+polar(a-.033,inner+26)+' '+polar(a+.015,inner)+'Z'
    if(i%6===3) dots+='M'+polar(a,outer+8)+'a2.3 2.3 0 1 1 0 .01Z'
  }
  path(engraving,rays+dots)
  for(const sign of [-1,1]){
    const wing=s('g',{transform:'scale('+sign+',1)'},engraving)
    for(let i=0;i<7;i++){
      const h=7+i*10
      outline(wing,'M169 0 C213 '+(-h)+' 260 '+(-h)+' 307 0 C260 '+h+' 213 '+h+' 169 0Z',i===6?2.8:1.55)
    }
    path(wing,star,{transform:'translate(327 0) scale(1.15)'})
    path(wing,'M346 0l11 -2 35 2 -35 2Z')
  }
  const lid=s('clipPath',{id:'vespera-opening'},defs),opening=path(lid,'')
  const whites=s('g',{'clip-path':'url(#vespera-opening)'},engraving)
  const iris=s('g',{},whites)
  const circle=(r,fill,width=0)=>s('circle',{r,fill,stroke:foil,'stroke-width':width},iris)
  circle(78,'none',3.3)
  circle(71,'none',1.8)
  let spokes=''
  for(let i=0;i<72;i++){
    const a=i*Math.PI/36
    spokes+='M'+polar(a,29)+' Q'+polar(a+.11,47)+' '+polar(a+.045,65)+' Q'+polar(a+.16,43)+' '+polar(a+.05,29)+'Z'
  }
  path(iris,spokes)
  circle(31,'var(--paper)',5)
  path(iris,star)
  s('circle',{cx:20,cy:-19,r:6.5},iris)
  const rim=outline(engraving,'',9)
  const edge=outline(engraving,'',2)
  const copy=String(p.text||'').trim(),n=Array.from(copy).length
  s('text',{x:0,y:298,'font-size':Math.max(31,Math.min(89,1450/Math.max(1,n))),'font-weight':500,'text-anchor':'middle',textLength:Math.min(720,Math.max(85,n*88)),lengthAdjust:'spacingAndGlyphs'},engraving,copy)
  let x=0,y=0,blinking=false
  const clamp=u=>Math.max(-1,Math.min(1,u))
  function light(u,v,open=1){
    x=clamp(u);y=clamp(v)
    shine.setAttribute('gradientTransform','translate('+(x*257)+' '+(y*133)+') rotate('+(y*29-x*11)+')')
    iris.setAttribute('transform','translate('+(x*72)+' '+(y*32)+')')
    const arc=(h,w)=>'M-'+w+' 0 Q0 -'+h+' '+w+' 0 Q0 '+h+' -'+w+' 0Z'
    const d=arc(138*open,156)
    opening.setAttribute('d',d);rim.setAttribute('d',d)
    edge.setAttribute('d',arc(161*open+6,173))
  }
  function steer(e){
    if(blinking || (api.reduced && !e.buttons))return
    api.stop()
    const r=pad.getBoundingClientRect()
    light((e.clientX-r.left)/Math.max(1,r.width)*2-1,(e.clientY-r.top)/Math.max(1,r.height)*2-1)
  }
  api.on(pad,'pointermove',steer)
  api.on(pad,'pointerdown',e=>{blinking=false;steer(e)})
  api.on(pad,'keydown',e=>{
    if(!['ArrowLeft','ArrowUp','ArrowDown','ArrowRight','Home'].includes(e.key))return
    e.preventDefault();api.stop();blinking=false
    if(e.key==='Home') light(0,0)
    else light(x+.2*((e.key==='ArrowRight')-(e.key==='ArrowLeft')),y+.2*((e.key==='ArrowDown')-(e.key==='ArrowUp')))
  })
  api.on(pad,'click',()=>{
    const u=x,v=y
    if(api.reduced){light(u>0?-.55:.55,v);return}
    blinking=true
    api.tween(390,t=>{light(u,v,1-Math.sin(Math.PI*t)**4);blinking=t<1})
  })
  function seek(t){
    blinking=false
    light(.81*Math.sin(t*6.28-.32),-.56*Math.sin(t*9.42),1-Math.max(0,1-Math.abs(t-.34)*14)**2)
  }
  seek(0)
  return {seek,play(){api.tween(p.duration,seek)}}
}
