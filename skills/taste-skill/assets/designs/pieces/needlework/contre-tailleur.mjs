export const meta={
  id:'contre-tailleur',title:'Contre-tailleur',kind:'component',ratio:1.55,
  tags:['editorial','tailoring','silhouette','typography'],
  use:'Give a black suit and a white gown independent crops within a single moving diptych. Select either side to study the details.',
  interaction:'Press the suit or the gown to enlarge its details. Press again for the pair. Drag across the spread or use Left, Right and Escape.',
  defaults:{paper:'#d9eb7e',ink:'#161519',accent:'#faf4ed',font:'Anton, Impact, sans-serif',images:['@fashion/7'],titles:['NOIR','BLANC'],subjects:['Black suit','White gown'],silhouettes:false,duration:3400}
}
export function mount(root,p,api) {
  api.css(`
    .spread{position:absolute;inset:0;user-select:none;touch-action:pan-y;overflow:hidden}
    .spread svg{position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none}
    .spread text{font:400 200px var(--font);letter-spacing:-.05em}
    .spread button{position:absolute;display:block;margin:0;padding:0;border:none;background:none;cursor:pointer;touch-action:inherit}
    .spread button:focus-visible{outline:2px solid currentColor;outline-offset:-6px}
    .spread button+button{color:var(--paper)}
    .spread:active button{cursor:grabbing}
    @container(aspect-ratio < 31 / 50){.spread{touch-action:pan-x}}
  `)
  const spread=api.el('div',{class:'spread'},root)
  const s=api.svg,svg=s('svg',{'aria-hidden':true},spread),defs=s('defs',{},svg)
  // The left and right sides use independent source windows in the same 922 × 1380 photograph.
  const halves=[[0,0,426,1380],[496,0,426,1380]]
  const cutouts=[
    'M0 0H422L423 80Q435 123 438 185L463 222L405 281L448 378L433 523L374 482L314 541L324 692L317 748L210 962L168 1086L178 1231Q181 1284 45 1279L0 1277V1174L24 1103L8 879L28 696L0 587Z',
    'M429 0H922V1262L838 1268L823 1247L792 1269L714 1262L678 1232L653 1174L663 1231L639 1240L523 1289L440 1273L267 1279L222 1245L184 1235L188 1199L224 1155Q196 1042 352 1059L360 930L395 764L462 579L441 476L449 375L439 342L480 263L441 182L429 80Z'
  ]
  const panes=[0,1].map(i=>{
    const clip=s('clipPath',{id:'window'+i},defs),mask=s('rect',{},clip)
    const view=s('clipPath',{id:'crop'+i},defs),crop=s('rect',{},view)
    const shape=s('clipPath',{id:'outline'+i},defs)
    if(p.silhouettes)s('path',{d:cutouts[i]},shape)
    else s('rect',{x:0,y:0,width:922,height:1380},shape)
    const group=s('g',{'clip-path':'url(#window'+i+')'},svg)
    const fill=i?'var(--ink)':'var(--paper)',color=i?'var(--accent)':'var(--ink)'
    s('rect',{x:0,y:0,width:'100%',height:'100%',fill},group)
    const title=String(p.titles?.[i]||meta.defaults.titles[i])
    const label=s('text',{x:0,y:0,'text-anchor':'middle',fill:color,textLength:500,lengthAdjust:'spacingAndGlyphs'},group,title)
    const figure=s('g',{'clip-path':'url(#crop'+i+')'},group)
    const photo=s('g',{'clip-path':'url(#outline'+i+')'},figure)
    s('image',{href:p.images?.[i%(p.images.length||1)],width:922,height:1380,x:0,y:0,preserveAspectRatio:'xMidYMid slice'},photo)
    const description=String(p.subjects?.[i]||'')
    const button=api.el('button',{type:'button','aria-label':description?title+', '+description:title,'aria-pressed':false},spread)
    return {mask,label,photo,crop,button}
  })
  let w=1,h=1,v=0,tall=false,hold=null
  const clamp=x=>Math.max(-1,Math.min(1,x))
  const attr=(el,values)=>{for(const [k,val] of Object.entries(values))el.setAttribute(k,val)}
  function show(value) {
    v=clamp(value)
    const ratio=.5-.252*v
    panes.forEach(({mask,label,photo,crop,button},i)=>{
      const x=tall?0:(i?w*ratio:0),y=tall?(i?h*ratio:0):0
      const W=tall?w:w*(i?1-ratio:ratio),H=tall?h*(i?1-ratio:ratio):h
      const active=(i?1:-1)*v,growth=Math.max(0,active),recede=Math.max(0,-active)
      attr(mask,{x,y,width:W+.5,height:H+.5})
      Object.assign(button.style,{left:x+'px',top:y+'px',width:W+'px',height:H+'px'})
      button.setAttribute('aria-pressed',active>.5)
      const width=Math.min(W*.71,Math.max(W*(.50+.17*growth),H*.34))
      const outside=W-width
      // The title reads up the left selvedge or down the right. The prints meet at the centre.
      const tx=i?x+width+outside*.086:x+outside*.914
      const ty=y+H*.5
      const rot=i?90:-90
      attr(label,{transform:'translate('+tx+' '+ty+') rotate('+rot+') scale('+(H*.919/500)+' '+(outside*.828/173)+')'})
      const px=i?x:x+outside
      attr(crop,{x:px,y,width:width+.4,height:H+.5})
      const [x0,y0,bw,bh]=halves[i]
      const scale=Math.max(width/bw,H/bh)
      const sx=x0+(bw-width/scale)*(i?.47:.21)
      // As the selected panel widens the crop moves from the hem and shoes to the hands and rings.
      const anchor=.529-.253*growth+.112*recede
      const sy=y0+Math.max(0,Math.min(bh-H/scale,bh*anchor-H/scale*.5))
      attr(photo,{transform:'translate('+(px-sx*scale)+' '+(y-sy*scale)+') scale('+scale+')'})
    })
  }
  api.resize((W,H)=>{w=W||1;h=H||1;tall=w<h*.62;show(v)})
  function choose(to) {
    const start=v
    api.tween(690,t=>{
      show(start+(to-start)*(1-(1-t)**4))
      if(t===1)root.dispatchEvent(new CustomEvent('select',{detail:{index:to===0?-1:to===1?1:0},bubbles:true,composed:true}))
    })
  }
  panes.forEach(({button},i)=>{
    api.on(button,'pointerdown',e=>{
      if(!e.isPrimary||e.button)return
      api.stop();hold={v,pos:tall?e.clientY:e.clientX}
      button.setPointerCapture(e.pointerId)
    })
    api.on(button,'pointermove',e=>{
      if(!hold||!button.hasPointerCapture(e.pointerId))return
      const dx=(tall?e.clientY:e.clientX)-hold.pos
      if(Math.abs(dx)>5)hold.drag=true
      if(hold.drag)show(hold.v-dx/((tall?h:w)*.252))
    })
    let skip=false
    api.on(button,'pointerup',()=>{
      skip=!!hold?.drag
      if(skip)choose(Math.round(v))
      hold=null
    })
    api.on(button,'lostpointercapture',()=>{if(hold)choose(Math.round(v));hold=null})
    api.on(button,'click',e=>{
      if(e.detail&&skip){skip=false;return}
      const target=i?1:-1
      choose(v*target>.6?0:target)
    })
    api.on(button,'keydown',e=>{
      const key={ArrowLeft:-1,ArrowRight:1,ArrowUp:-1,ArrowDown:1,Escape:0,Home:0}
      if(Object.hasOwn(key,e.key)){e.preventDefault();choose(key[e.key])}
    })
  })
  function seek(t) {
    const x=t<.42?t/.42:(t-.42)/.58,k=.5-.5*Math.cos(Math.PI*x)
    show(t<.42?-k:-1+2*k)
  }
  return {seek,play:()=>api.tween(p.duration,seek)}
}
