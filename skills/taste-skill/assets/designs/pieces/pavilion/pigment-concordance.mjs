export const meta={
  id:'pigment-concordance',title:'Pigment concordance',kind:'component',
  tags:['collection','colour','close looking','brushwork'],
  use:'Follow related colour passages through three paintings, from a portrait to the open sea.',
  interaction:'Choose a colour or use the arrow keys to bring corresponding brushwork into the three paint strokes.',
  ratio:1.47,defaults:{
    paper:'#f5f2eb',ink:'#28251f',accent:'#744835',font:'"Fraunces",Georgia,serif',
    images:['@art/0','@art/4','@art/6'],
    artists:['Van Gogh','Cézanne','Maufra'],
    colours:['Blue','Ochre','Green'],
    samples:[['#0b3346','#709bc0','#164654'],['#e3ae69','#d6975b','#ac673e'],['#80ad8c','#547553','#7c8621']],
    duration:3200
  }
}

// Each target is a passage of paint in the original work, in 600ths of its dimensions.
const targets=[
  [[456,287],[448,190],[451,313]],
  [[274,237],[195,503],[144,351]],
  [[91,518],[183,361],[133,132]]
]
export function mount(root,p,api) {
  api.css(`
    .brush{position:absolute;left:0;top:3%;width:61%;height:90%;overflow:visible}
    .signature{position:absolute;bottom:4%;left:0;width:61%;text-align:center;letter-spacing:.04em;font:500 min(1.38cqw,2.4cqh) Manrope,Arial,sans-serif}
    .library{position:absolute;top:8%;bottom:8%;left:64%;right:3.5%;display:flex;flex-direction:column;justify-content:center;align-items:flex-start;gap:4.7cqh}
    button{position:relative;padding:.07em 0;max-width:100%;border:0;background:transparent;cursor:pointer;line-height:1;text-align:left;letter-spacing:-.065em;font-size:min(7.7cqw,12.5cqh);font-weight:400}
    button span{display:block;max-width:100%;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;padding-right:.15em}
    button svg{display:block;width:1.45em;height:.33em;margin-top:.05em}
    button:hover span,button[aria-pressed=true] span{color:var(--accent);text-decoration:underline;text-decoration-thickness:.022em;text-underline-offset:.085em}
    @container(max-aspect-ratio: 1/1){
      .brush{left:6%;top:0;width:88%;height:71%}
      .signature{width:100%;bottom:26%;font-size:min(2.94cqw,2.5cqh)}
      .library{left:5%;right:5%;top:auto;bottom:4%;flex-direction:row;gap:1cqw;justify-content:space-between}
      button{font-size:min(9.4cqw,8.5cqh);text-align:center;max-width:33.33%}
      button svg{margin:.16em auto 0}
    }
  `)
  const study=api.svg('svg',{class:'brush',viewBox:'0 0 640 645',preserveAspectRatio:'none',role:'img','aria-label':p.artists.join(', ')},root)
  const defs=api.svg('defs',{},study)
  // Bristle marks belong to the silhouette itself, so the painting continues through every split end.
  const strokes=[
    'M49 103L174 69L129 86L370 26L535 15L486 22L562 21L551 31L581 26L575 45L590 37L577 60L591 59L584 94L595 112L579 137L597 131L582 153L600 151L579 161L601 167L517 182L562 180L387 211L350 204L210 243L267 221L71 267L94 256L48 266L51 250L34 252L54 229L22 235L37 217L22 195L37 177L26 151L40 135L21 130L137 96Z M258 63L490 11L349 34Z M301 231L550 184L443 206Z',
    'M21 239L73 235L13 229L40 216L77 219L40 207L204 215L258 206L249 211L497 236L406 222L599 246L587 251L625 262L608 270L621 285L605 291L621 314L612 341L626 355L604 354L614 375L587 378L622 390L487 375L514 381L598 397L581 407L321 375L415 395L239 387L68 381L146 375L22 367L34 355L15 359L33 340L12 343L19 307L10 283L34 266L11 265L31 251Z M92 196L199 209L78 201Z M358 204L558 233L410 216Z M254 394L81 384L109 394Z',
    'M74 445L163 417L122 418L348 380L295 398L524 355L526 369L558 359L534 379L570 366L568 388L578 389L569 416L584 412L570 450L587 461L577 489L588 493L573 508L592 517L461 544L501 540L303 584L333 573L177 603L192 595L95 615L105 602L73 607L88 591L61 594L75 578L52 567L63 560L52 535L65 529L56 505L74 491L52 478L82 459L44 462L139 433Z M179 620L403 570L211 607Z M291 381L467 355L362 366Z'
  ]
  const layers=strokes.map((d,i)=>{
    const clip=api.svg('clipPath',{id:'concordance-stroke-'+i},defs)
    api.svg('path',{d},clip)
    const group=api.svg('g',{'clip-path':`url(#concordance-stroke-${i})`},study)
    return api.svg('image',{preserveAspectRatio:'none',href:p.images[i%p.images.length]||null},group)
  })
  api.el('div',{class:'signature'},root,p.artists.join('   /   '))
  const menu=api.el('div',{class:'library',role:'group','aria-label':'Colour studies'},root)
  const buttons=targets.map((_,i)=>{
    const b=api.el('button',{type:'button'},menu)
    api.el('span',{},b,p.colours[i]||meta.defaults.colours[i])
    const marks=api.svg('svg',{viewBox:'0 0 150 36','aria-hidden':'true'},b)
    for(let j=0;j<3;j++){
      const colour=p.samples[i]?.[j]||meta.defaults.samples[i][j]
      api.svg('path',{fill:colour,transform:`translate(${j*48} ${2+(j-i)%2})`,d:'M0 10L11 5L4 5L27 2L22 5L45 2L42 9L46 8L43 25L47 27L23 29L26 28L1 32L4 26L0 23L3 15Z'},marks)
    }
    api.on(b,'click',()=>select(i))
    return b
  })
  let w=1,h=1,state=targets[0],active=0
  function paint(points){
    state=points
    const aspect=(h>0?w/h:1)*645/640
    layers.forEach((im,i)=>{
      const [x,y]=points[i],r=[1.003,1.261,1.231][i]
      const width=Math.max(930,520*r/aspect),height=width*aspect/r
      const center=[139,303,487][i]
      im.setAttribute('width',width);im.setAttribute('height',height)
      im.setAttribute('x',Math.min(0,Math.max(640-width,320-x*width/600)))
      im.setAttribute('y',Math.min(center-143,Math.max(center+143-height,center-y*height/600)))
      buttons[i].setAttribute('aria-pressed',String(active===i))
    })
  }
  function travel(start,end,t){
    paint(start.map((pair,i)=>{
      const s=Math.max(0,Math.min(1,(t-.09*i)/.82))
      const q=.5-.5*Math.cos(Math.PI*s)
      return pair.map((x,j)=>x+(end[i][j]-x)*q)
    }))
  }
  function select(index){
    const from=state
    active=index
    api.tween(.34*p.duration,t=>travel(from,targets[index],t))
    root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))
  }
  api.on(menu,'keydown',e=>{
    if(!['ArrowDown','ArrowUp','ArrowLeft','ArrowRight'].includes(e.key))return
    e.preventDefault()
    const n=(active+(['ArrowRight','ArrowDown'].includes(e.key)?1:2))%3
    buttons[n].focus({preventScroll:true});select(n)
  })
  api.resize((W,H)=>{
    w=Math.max(1,W*(W<=H?.88:.61));h=Math.max(1,H*(W<=H?.71:.90));paint(state)
  })
  function seek(t){
    const n=t>.54?1:0,s=Math.max(0,Math.min(1,(t-n*.54)/.38))
    active=n+Number(s>.35)
    travel(targets[n],targets[n+1],s)
  }
  return {seek,play(){api.tween(p.duration,seek)}}
}
