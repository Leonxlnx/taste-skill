export const meta = {
  id:'gander-post',title:'Gander Post', kind:'component',
  tags:['publishing','mascot','goose','letters','illustration'],
  use:'A walking postal goose presents each edition of a letter or journal in its bill.',
  interaction:'Move around to catch the bird’s eye. Click or use the arrow keys to change editions.',
  ratio:1.55,
  defaults:{paper:'#fde381',ink:'#171928',accent:'#f34b29',font:'"Newsreader",Georgia,serif',
    text:'Gander', editions:['Letters from the marsh','Under the reed beds','A spring migration'], duration:1420}
}
export function mount(root,p,api){
  api.css(`
    .post{position:absolute;inset:0;display:block;width:100%;height:100%;padding:0;border:0;background:none;cursor:pointer;touch-action:manipulation}
    .post:focus-visible{outline-offset:-6px}
    svg{width:100%;height:100%;display:block}
  `)
  const post=api.el('button',{type:'button',class:'post'},root)
  const svg=api.svg('svg',{viewBox:'0 0 1080 700','aria-hidden':'true',fill:'currentColor'},post)
  const path=(parent,d,fill='currentColor',attrs={})=>api.svg('path',{d,fill,...attrs},parent)
  const g=(parent,transform)=>api.svg('g',{transform},parent)
  const legs=g(svg)
  const feet=[-1,1].map(side=>{
    const shin=path(legs,'','none',{stroke:'var(--accent)','stroke-width':19,'stroke-linecap':'round'})
    const foot=g(legs)
    path(foot,'M-10 -10Q-18 17 1 17L110 17Q123 9 109 1L92 -7Q105 -22 89 -25L10 -9Z','var(--accent)')
    return {side,shin,foot}
  })
  const goose=g(svg)
  // The outside of the neck unfolds into a deep calligraphic S.
  path(goose,'M393 117C327 117 301 186 329 239C352 282 418 306 422 352C424 393 370 424 303 401C239 378 151 351 48 373L110 410L65 424L130 449C206 547 356 572 455 504C543 443 536 336 459 276C407 235 383 225 409 197Z')
  const wing=g(goose)
  path(wing,'M372 409C341 309 236 300 106 310C118 347 144 374 177 392L130 392Q166 457 252 462L217 480Q310 521 374 451Z')
  path(wing,'M134 327Q183 425 321 410Q215 399 134 327ZM171 407Q243 464 318 433Q244 442 171 407ZM244 478Q306 489 348 448Q301 475 244 478Z','var(--paper)')
  const head=g(goose)
  path(head,'M-72 5C-81 -57 -31 -97 36 -82C77 -72 103 -33 84 19C70 55 42 61 -6 53L-38 66Z')
  // An upturned cheek interrupts the otherwise solid black silhouette.
  path(head,'M4 23Q56 28 79 -17L91 12Q62 67 4 23Z','var(--paper)')
  const eye=g(head,'translate(29 -26)')
  const iris=g(eye)
  api.svg('ellipse',{rx:26,ry:30,fill:'var(--paper)'},iris)
  const pupil=api.svg('ellipse',{cx:6,cy:3,rx:11,ry:16},iris)
  path(head,'M8 -63Q32 -87 60 -59Q34 -72 8 -63Z','var(--paper)')
  const lower=g(head)
  path(lower,'M62 7Q117 26 183 3Q173 28 135 34Q75 41 62 7Z','var(--accent)')
  const letter=g(head)
  const envelope=g(letter)
  path(envelope,'M0 0H330V196H0Z','var(--paper)',{stroke:'currentColor','stroke-width':7,'stroke-linejoin':'round'})
  path(envelope,'M0 0L148 102Q165 113 182 102L330 0M0 196L129 93M330 196L201 93','none',{stroke:'currentColor','stroke-width':7})
  path(envelope,'M122 91L145 87L151 65L169 81L190 69L193 92L212 102L194 118L195 139L171 134L156 150L143 130L120 128L131 109Z','var(--accent)')
  const beak=g(head)
  path(beak,'M68 -20Q80 -41 99 -16Q112 -4 178 -5Q189 -3 187 9Q143 22 85 12Q69 11 62 6Z','var(--accent)')
  path(beak,'M88 -13Q106 -11 103 -2Q88 0 88 -13Z')
  const type=g(svg)
  const mast=api.svg('text',{x:0,y:0,'font-weight':650,textLength:453,lengthAdjust:'spacingAndGlyphs','letter-spacing':'-.065em'},type,p.text)
  const line=api.svg('text',{x:7,y:57,'font-family':'"DM Sans",sans-serif','font-weight':500,'letter-spacing':'-.04em'},type)
  const names=p.editions?.length?p.editions:[p.text]
  let current=-1,from=0,direction=1,narrow=false,at=0
  function pose(t){
    at=t
    const a=2*Math.PI*t, flap=Math.sin(Math.PI*t),walk=Math.sin(a)
    const nod=18*Math.sin(a)-5*flap
    const hop=26*Math.sin(a)**2
    const x=405+14*walk,y=180
    goose.setAttribute('transform',`translate(${15*walk} ${-hop}) rotate(${-4*walk} 350 453)`)
    wing.setAttribute('transform',`rotate(${flap*27+walk*7} 352 426)`)
    head.setAttribute('transform',`translate(${x} ${y}) rotate(${nod})`)
    const blink=Math.sin(Math.PI*Math.min(1,Math.max(0,(t-.32)*5)))
    iris.setAttribute('transform',`scale(1 ${1-.946*blink})`)
    lower.setAttribute('transform',`rotate(${blink*10} 62 6)`)
    beak.setAttribute('transform',`rotate(${-blink*8} 62 6)`)
    letter.setAttribute('transform',`translate(158 7) rotate(${-6-nod*.51+8*walk-2*flap})`)
    envelope.setAttribute('transform',`scale(${Math.abs(Math.cos(Math.PI*t))} 1)`)
    for(const {side,shin,foot} of feet){
      const hipX=320+side*49+15*walk,hipY=492-hop
      const angle=Math.cos(a)*side, lift=Math.max(0,walk*side)
      const fx=hipX+76*angle-18,fy=601-72*lift
      shin.setAttribute('d',`M${hipX} ${hipY}L${hipX+angle*28-21} ${(fy+hipY)*.5}L${fx} ${fy}`)
      foot.setAttribute('transform',`translate(${fx} ${fy}) rotate(${-21*lift+7*angle})`)
    }
    const index=(from+(t<.5?0:direction)+names.length)%names.length
    if(index!==current){
      current=index
      line.textContent=String(names[index])
      post.setAttribute('aria-label',p.text+' — '+line.textContent+'. Next edition')
    }
    line.setAttribute('opacity',1-Math.pow(flap,7))
    line.setAttribute('font-size',Math.min(33,440/Math.max(1,line.textContent.length*.535)))
    line.setAttribute('y',57+walk*8)
    mast.setAttribute('font-size',Math.min(156,446/Math.max(1,String(p.text).length*.482)))
    type.setAttribute('transform',narrow?'translate(146 865) scale(1.54)':'translate(555 539)')
  }
  function step(dir,notify){
    from=current;direction=dir
    api.tween(p.duration,pose)
    if(notify)root.dispatchEvent(new CustomEvent('select',{detail:{index:(from+dir+names.length)%names.length},bubbles:true,composed:true}))
  }
  function seek(t){from=0;direction=1;pose(t)}
  api.on(post,'pointermove',e=>{
    if(api.reduced||e.pointerType==='touch')return
    const b=post.getBoundingClientRect()
    const dx=(e.clientX-b.left)/b.width-.4,dy=(e.clientY-b.top)/b.height-.27
    const radius=Math.max(.15,Math.hypot(dx,dy))
    pupil.setAttribute('cx',dx*11/radius)
    pupil.setAttribute('cy',dy*11/radius)
  })
  api.on(post,'pointerleave',()=>{pupil.setAttribute('cx',6);pupil.setAttribute('cy',3)})
  api.on(post,'click',()=>step(1,true))
  api.on(post,'keydown',e=>{
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
      e.preventDefault();step(e.key==='ArrowRight'?1:-1,true)
    }
  })
  api.resize((w,h)=>{
    narrow=w<1.04*h
    svg.setAttribute('viewBox',narrow?'-10 -35 995 1070':'0 0 1080 700')
    pose(at)
  })
  return {seek,play:()=>step(1,false)}
}
