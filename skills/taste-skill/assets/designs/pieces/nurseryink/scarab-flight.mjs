export const meta={
  id:'scarab-flight',title:'Under the wing cases',kind:'component',
  tags:['entomology','anatomy','beetle'],
  use:'Separate the hard covers of a jewel beetle to discover the pleated flight wings and segmented abdomen beneath.',
  interaction:'Pull either wing case away from the seam, tap to open and close, or use the arrow keys.',
  ratio:1.32,
  defaults:{paper:'#f4b7c8',ink:'#152033',accent:'#077769',enamel:'#81e3cf',membrane:'#ffbd48',duration:2100}
}
export function mount(root,p,api){
  const k=p.ink,a=p.accent,h=p.enamel,b=p.membrane,r='#d34632',w='#fff9dc'
  api.css('svg{display:block;width:100%;height:100%;user-select:none;touch-action:pan-y;cursor:ew-resize}svg:focus-visible{outline:2px solid var(--ink);outline-offset:-5px}')
  const s=api.svg,svg=s('svg',{tabindex:0,role:'slider','aria-label':'Spread the beetle’s wing cases','aria-valuemin':0,'aria-valuemax':100},root)
  const group=(parent,transform)=>s('g',{transform},parent)
  const paint=(parent,d,fill,stroke,width)=>s('path',{d,fill,stroke,'stroke-width':width,'stroke-linecap':'round','stroke-linejoin':'round'},parent)
  const ellipse=(parent,cx,cy,rx,ry,fill)=>s('ellipse',{cx,cy,rx,ry,fill},parent)
  const tx=(el,v)=>el.setAttribute('transform',v)
  const defs=s('defs',{},svg)
  const stipple=s('pattern',{id:'scarab-fleck',width:15,height:23,patternUnits:'userSpaceOnUse',patternTransform:'rotate(12)'},defs)
  paint(stipple,'M4 1l2 5 -3 -1ZM10 7l1 7 -2 -1ZM13 18l1 3 -2 1ZM3 13l1 4 -2 -1Z',k)
  const stage=group(svg),back=group(stage),middle=group(stage),top=group(stage)
  const antennae=[],feet=[],covers=[],sails=[]
  for(const side of [-1,1]){
    const under=group(back,'scale('+side+' 1)')
    const feeler=group(under,'translate(40 -207)')
    antennae.push(feeler)
    paint(feeler,'M0 0Q20 -39 70 -42Q93 -46 106 -64','none',k,5)
    paint(feeler,'M83 -46Q98 -71 119 -70Q124 -68 104 -58Q133 -70 131 -57Q129 -52 107 -50Q140 -51 133 -44Q129 -38 85 -40Z',k)
    const legs=[
      ['M0 0L41 -27L84 -32L94 -18L50 -5L8 16Z','M86 -26L114 -75L135 -83L127 -69L143 -69L121 -51L134 -50L96 -14Z','M123 -76L143 -95L162 -100L167 -111M159 -99L179 -98',60,-121],
      ['M0 0L68 -37L93 -27L84 -14L13 24Z','M74 -30L131 -51L124 -40L147 -47L139 -36L165 -43L153 -24L90 -14Z','M150 -35L183 -38L207 -49L220 -48M203 -48L212 -59',81,-26],
      ['M0 0Q44 8 81 73L64 84Q20 57 -13 14Z','M66 70Q93 78 114 111L99 109L114 127L99 124L114 147L96 148L59 82Z','M104 139L114 167L136 183L137 197M133 182L151 185',60,68]
    ]
    legs.forEach(([thigh,shin,claw,x,y],i)=>{
      const part=group(under,'translate('+x+' '+y+')')
      feet.push({part,i,x,y})
      paint(part,thigh,k);paint(part,shin,a,k,3);paint(part,claw,'none',k,5)
      const [cx,cy]=[[88,-25],[87,-24],[71,79]][i]
      ellipse(part,cx,cy,8,7,k);ellipse(part,cx-1,cy,3,3,h)
    })
  }
  paint(back,'M0 -226C-68 -233 -87 -200 -75 -154L75 -154C87 -200 68 -233 0 -226Z',k)
  paint(back,'M-41 -213L-33 -237L-11 -229L0 -246L10 -229L36 -235L42 -215Z',a,k,5)
  for(const side of [-1,1]){
    const face=group(back,'scale('+side+' 1)')
    ellipse(face,64,-184,24,28,k)
    ellipse(face,69,-191,11,16,b)
    ellipse(face,73,-196,4,6,w)
    paint(face,'M13 -212L39 -209L48 -193L31 -181L10 -189Z',a)
  }
  const belly='M0 -119Q138 -122 115 64Q99 198 0 226Q-99 198 -115 64Q-138 -122 0 -119Z'
  paint(back,belly,k)
  for(let i=0;i<7;i++){
    const y=-55+i*36,x=[101,107,105,98,87,68,43][i]
    const strip=group(back,'translate(0 '+y+')')
    paint(strip,'M-'+x+' -9Q0 24 '+x+' -9L'+(x-8)+' 16Q0 51 -'+(x-8)+' 16Z',i%2?'#344d5d':'#3e5e62')
    paint(strip,'M-'+(x-12)+' -3Q0 23 '+(x-12)+' -3','none',a,4)
    for(const dir of [-1,1]) ellipse(strip,dir*(x-13),8,4,7,b)
  }
  for(const sign of [-1,1]){
    const rootWing=group(middle,'scale('+sign+' 1) translate(32 -64)')
    const fan=group(rootWing)
    sails.push(fan)
    const membrane='M0 0Q23 -41 99 -52C186 -69 329 -74 344 -34C364 22 256 106 174 104Q123 103 83 63Q18 48 0 0Z'
    paint(fan,membrane,b,k,3).setAttribute('fill-opacity','.86')
    paint(fan,'M6 -3Q103 -46 187 -36L162 -16L67 -4Z M116 35L218 6L300 22Q251 72 186 80Z',w).setAttribute('opacity','.47')
    paint(fan,'M0 0L164 -23L308 -44M164 -23L232 5L337 -4M1 0L111 21L232 5L278 50M111 21L182 87L216 95M111 21L94 72M228 5L202 50L246 80M202 50L170 76M308 -45L315 -5M220 -57L232 -33L270 1M63 -38L86 -12L78 15L56 52M14 -10Q180 -81 333 -41','none',k,2)
    paint(fan,'M13 1Q75 8 111 21L31 17ZM251 -49L330 -46L307 -40L261 -41Z',r)
    paint(fan,membrane,'url(#scarab-fleck)').setAttribute('opacity','.23')
    const hinge=group(top,'scale('+sign+' 1) translate(7 -76)')
    const cover=group(hinge)
    covers.push(cover)
    const casing='M0 0Q122 -34 128 91C131 193 87 289 6 313Q-4 270 0 0Z'
    paint(cover,casing,k,k,6)
    paint(cover,'M9 10Q104 -24 117 86C123 178 80 268 13 299Z',a)
    paint(cover,'M18 19Q76 -1 96 44Q47 27 30 88L23 232Z',h)
    paint(cover,'M32 105C53 61 74 53 102 64Q77 111 53 212L29 261Z',k)
    paint(cover,'M60 202Q93 109 106 89C111 143 84 219 27 278Z',h)
    paint(cover,'M12 291Q95 215 107 149C98 232 56 274 12 291Z',b)
    paint(cover,'M42 54L50 35L69 34L75 48L56 64ZM34 140L63 102L86 99L69 136L48 150Z',b)
    for(let i=0;i<6;i++)ellipse(cover,38+i*8,253-i*17,2.4,4.7,k)
    paint(cover,casing,'url(#scarab-fleck)').setAttribute('opacity','.46')
    paint(cover,'M8 36Q5 218 12 278M16 31Q59 -1 98 37','none',w,2.3)
  }
  const cape='M-119 -79Q-112 -177 -49 -174Q0 -154 49 -174Q110 -176 119 -79L90 -58Q0 -79 -90 -58Z'
  paint(top,cape,k)
  paint(top,'M-104 -87Q-85 -164 -43 -157Q0 -138 43 -157Q85 -164 104 -87Q0 -106 -104 -87Z',a)
  paint(top,'M-86 -97Q-66 -155 -34 -142L-55 -105ZM86 -97Q66 -155 34 -142L55 -105Z',h)
  paint(top,'M-26 -97L0 -133L26 -97L0 -68Z',b)
  paint(top,'M-20 -71L20 -71L0 -43Z',k)
  paint(top,cape,'url(#scarab-fleck)').setAttribute('opacity','.5')
  const lim=x=>Math.max(0,Math.min(1,x)),ease=x=>x*x*(3-2*x)
  let amount=0,grab=null,vertical=false
  api.resize((w,hgt)=>{
    vertical=w<hgt*.92
    svg.setAttribute('viewBox',vertical?'-318 -421 666 842':'-419 -346 838 644')
    tx(stage,vertical?'rotate(90)':'rotate(-4)')
    svg.style.cursor=vertical?'ns-resize':'ew-resize'
    svg.setAttribute('aria-orientation',vertical?'vertical':'horizontal')
  })
  function draw(q,beat=0){
    amount=q
    const open=ease(lim(q*1.35)), unfolding=ease(lim((q-.29)/.71))
    covers.forEach(c=>tx(c,'rotate('+(-54*open)+')'))
    sails.forEach(f=>{
      tx(f,'rotate('+(84*(1-unfolding)-18*unfolding+beat)+') scale('+(.34+.66*unfolding)+' '+(.14+.86*unfolding)+')')
      f.style.opacity=String(lim((q-.28)*6))
    })
    feet.forEach(({part,i,x,y})=>tx(part,'translate('+x+' '+y+') rotate('+([19,-18,-22][i]*open)+')'))
    antennae.forEach((f,i)=>tx(f,'translate(40 -207) rotate('+(-12*open+6*Math.sin(q*7+i))+')'))
    svg.setAttribute('aria-valuenow',Math.round(100*q))
  }
  function move(q){
    const from=amount
    api.tween(p.duration*(.22+.55*Math.abs(q-from)),t=>draw(from+(q-from)*ease(t)))
  }
  api.on(svg,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop()
    const rect=svg.getBoundingClientRect()
    const x=vertical?e.clientY-rect.top-rect.height/2:e.clientX-rect.left-rect.width/2
    grab={x,start:vertical?e.clientY:e.clientX,amount,scale:Math.max(1,(vertical?rect.height:rect.width)*.29),moved:false}
    svg.setPointerCapture(e.pointerId)
  })
  api.on(svg,'pointermove',e=>{
    if(!grab||!e.isPrimary)return
    const dx=(vertical?e.clientY:e.clientX)-grab.start
    if(Math.abs(dx)>3)grab.moved=true
    draw(lim(grab.amount+(Math.abs(grab.x+dx)-Math.abs(grab.x))/grab.scale))
  })
  api.on(svg,'pointerup',e=>{if(grab&&e.isPrimary){if(!grab.moved)move(amount<.75?1:0);grab=null}})
  api.on(svg,'pointercancel',()=>{grab=null})
  api.on(svg,'keydown',e=>{
    const d={ArrowLeft:-1,ArrowDown:-1,ArrowRight:1,ArrowUp:1}[e.key]
    if(d||['Enter',' ','Home','End'].includes(e.key)){
      e.preventDefault()
      if(d){api.stop();draw(lim(amount+d*.05))}
      else move(e.key==='Home'?0:e.key==='End'?1:amount<.75?1:0)
    }
  })
  function seek(t){draw(ease(lim(t*1.32)),t>.7?8*Math.sin((t-.7)*Math.PI*20)*Math.sin((t-.7)*Math.PI/.3):0)}
  draw(.46)
  return {seek,play:()=>api.tween(p.duration,seek)}
}
