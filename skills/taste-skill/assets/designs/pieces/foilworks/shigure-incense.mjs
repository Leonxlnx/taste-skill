export const meta={
  id:'shigure-incense',title:'Shigure incense',kind:'component',ratio:1.55,
  tags:['packaging','woodblock','incense','drawer'],
  use:'Pair an illustrated paper sleeve with a pull-out tray of hand-cut incense.',
  interaction:'Pull the cord or drag the sleeve horizontally. Press to open and close, or use the arrow keys.',
  defaults:{paper:'#9bafad',ink:'#182d36',accent:'#f2dfad',font:'Newsreader, Georgia, serif',images:['@woodcut/6'],text:'Shigure',line:'JAPANESE INCENSE',duration:2450}
}

export function mount(root,p,api){
  api.css(`
    .stage{position:absolute;inset:0;cursor:grab;user-select:none;touch-action:pan-y;
      background:linear-gradient(140deg,#ffffff22,transparent 58%,#1527221c),repeating-linear-gradient(90deg,transparent 0 2px,#ffffff08 2px 3px)}
    .stage:focus-visible{outline-offset:-6px}
    .stage:active{cursor:grabbing}
    svg{width:100%;height:100%;display:block;pointer-events:none}
    .lid{filter:drop-shadow(3px 4px 2px #0f191998)}
    .case{filter:drop-shadow(3px 6px 3px #16222465) drop-shadow(12px 24px 12px #11212039)}
  `)
  const pad=api.el('div',{class:'stage',role:'slider',tabindex:0,'aria-label':p.text+' — open the incense drawer','aria-valuemin':0,'aria-valuemax':100},root)
  const s=api.svg,svg=s('svg',{viewBox:'-534 -338 1068 676','aria-hidden':true},pad),defs=s('defs',{},svg)
  const rect=(g,x,y,width,height,fill,attrs={})=>s('rect',{x,y,width,height,fill,...attrs},g)
  const path=(g,d,stroke,w)=>s('path',{d,fill:'none',stroke,'stroke-width':w},g)
  const gradient=(id,colors,y)=>{
    const g=s('linearGradient',{id,x2:y?0:1,y2:y?1:0},defs)
    for(const [offset,c] of colors)s('stop',{offset,'stop-color':c},g)
    return 'url(#'+id+')'
  }
  const incense=gradient('shigure-stick',[[0,'#383020'],[.16,'#978461'],[.29,'#7c6c4a'],[.65,'#605335'],[1,'#30291c']],true)
  const paper=gradient('shigure-paper',[[0,'#fffae421'],[.07,'#ffffff08'],[.48,'#09132010'],[.91,'#08101b27'],[1,'#0e111e33']],true)
  const inside=gradient('shigure-shadow',[[0,'#090905bc'],[.28,'#110e0c52'],[1,'#11100f00']],false)
  const twine=gradient('shigure-twine',[[0,'#462113'],[.2,'#ac452a'],[.38,'#f77d4e'],[.85,'#aa4128'],[1,'#5d291b']],false)
  const ink='var(--ink)',gold='var(--accent)'
  const box=s('g',{class:'case'},svg),drawer=s('g',{},box)
  rect(drawer,0,-152,485,316,ink)
  rect(drawer,0,-151,484,302,'#424536')
  rect(drawer,0,-142,475,286,'#241f1a')
  rect(drawer,0,-146,481,4,'#c7b591')
  rect(drawer,473,-145,6,292,'#948262')
  const bundle=s('g',{},drawer)
  for(let i=0;i<17;i++){
    const y=-134+i*15.65,x=453+Math.sin(i*21.2)*5
    const stick=s('g',{transform:'rotate('+(Math.sin(i*7.9)*.3)+' 345 '+y+')'},bundle)
    rect(stick,15,y,x-15,15.2,incense,{rx:3})
    s('ellipse',{cx:x,cy:y+7.5,rx:2.1,ry:7.25,fill:'#a38f63'},stick)
    for(let j=0;j<4;j++)rect(stick,128+(j*80+i*31)%280,y+4+j*1.7,27+((i*j)%8),.8,'#d4c39336')
  }
  const ribbon=s('g',{transform:'rotate(1 365 0)'},drawer)
  for(const x of [348,352,357,362,366])rect(ribbon,x,-135,6,268,twine,{rx:3})
  path(ribbon,'M361 2 q61 -76 48 -34 q-8 26 -49 35 q-49 61 -57 39 q-5 -14 57 -42 M361 2 Q405 37 437 14 M360 1 Q311 -28 292 -4','#df6540',5)
  rect(ribbon,351,-8,19,17,twine,{rx:5})
  const handle='M481 -23 C551 -49 563 47 481 22'
  path(drawer,handle,'#431c12',13);path(drawer,handle,'#c35737',10)
  path(drawer,handle,'#ff9b67',6).setAttribute('stroke-dasharray','2.3 2')
  const shade=rect(box,496,-149,88,302,inside)
  const lid=s('g',{class:'lid'},box)
  rect(lid,0,-158,500,329,ink)
  rect(lid,0,157,500,14,'#03091277')
  rect(lid,0,-158,500,315,ink)
  if(!p.images?.[0]){
    const empty=s('clipPath',{id:'shigure-empty'},defs)
    rect(empty,0,-158,500,209,'black')
    const engraving=s('g',{'clip-path':'url(#shigure-empty)',opacity:.68},lid)
    for(let i=0;i<42;i++)path(engraving,'M-45 '+(-137+i*6)+'q136 76 268 -10 t340 -32',gold,1.3)
  }
  s('image',{href:p.images?.[0]||null,x:0,y:-158,width:500,height:217,preserveAspectRatio:'xMidYMid slice'},lid)
  rect(lid,0,52,500,105,ink)
  rect(lid,0,52,500,1.8,gold)
  const mon=s('g',{transform:'translate(412 102)',fill:gold},lid)
  for(let i=0;i<6;i++)s('path',{d:'M0 0 C-22 -15 -3 -20 0 -29 Q21 -14 0 0Z',transform:'rotate('+i*60+')'},mon)
  s('circle',{r:5,fill:ink},mon)
  s('text',{x:28,y:128,fill:gold,'font-size':Math.max(31,Math.min(83,1110/Math.max(1,p.text.length))),textLength:Math.min(295,36*p.text.length),lengthAdjust:'spacingAndGlyphs'},lid,p.text)
  const band=s('g',{transform:'translate(414 0)'},lid)
  rect(band,-29,-158,58,211,ink)
  s('text',{transform:'translate(-6 -53) rotate(90)',fill:gold,'font-family':'system-ui,sans-serif','font-size':13,'font-weight':500,'text-anchor':'middle',textLength:168,lengthAdjust:'spacingAndGlyphs'},band,p.line)
  rect(lid,0,-158,500,315,paper)
  rect(lid,0,-158,500,2,'#fbedd17a')
  rect(lid,498,-158,2,315,'#fbedd152')
  let u=.53,hand=null
  function pose(a){
    u=Math.min(1,Math.max(0,a))
    const dx=u*394+8
    box.setAttribute('transform','rotate(-13) translate('+(-267-dx*.5)+' -7)')
    drawer.setAttribute('transform','translate('+dx+' 0)')
    shade.setAttribute('width',Math.min(86,Math.max(0,dx-16)))
    pad.setAttribute('aria-valuenow',Math.round(100*u))
  }
  function toggle(){
    const a=u,b=u>.62?0:1
    api.tween(p.duration*.51,t=>pose(a+(b-a)*t*t*(3-2*t)))
  }
  api.on(pad,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop()
    hand={x:e.clientX,y:e.clientY,u,id:e.pointerId}
    pad.setPointerCapture(e.pointerId)
  })
  api.on(pad,'pointermove',e=>{
    if(hand?.id!==e.pointerId)return
    const unit=Math.max(.001,Math.min(pad.clientWidth/1068,pad.clientHeight/676))
    pose(hand.u+((e.clientX-hand.x)*.974-(e.clientY-hand.y)*.225)/(280*unit))
  })
  api.on(pad,'pointerup',e=>{
    if(hand?.id!==e.pointerId)return
    if(Math.hypot(e.clientX-hand.x,e.clientY-hand.y)<4)toggle()
    hand=null
  })
  api.on(pad,'lostpointercapture',()=>{hand=null})
  api.on(pad,'keydown',e=>{
    if(!['ArrowLeft','ArrowRight','ArrowDown','ArrowUp','Home','End',' ','Enter'].includes(e.key))return
    api.stop();e.preventDefault()
    if(e.key===' '||e.key==='Enter')toggle()
    else pose(e.key==='Home'?0:e.key==='End'?1:u+(['ArrowRight','ArrowUp'].includes(e.key)?.1:-.1))
  })
  pose(u)
  function seek(t){const q=t<.31?t/.31:(t-.31)/.69
    const eased=.5-.5*Math.cos(Math.PI*q)
    pose(t<.31?.53-.47*eased:.06+.94*eased)}
  return {seek,play(){api.tween(p.duration,seek)}}
}
