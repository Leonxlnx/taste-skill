export const meta={
  id:'vesper-irises',title:'Vesper irises',kind:'component',ratio:1.55,
  tags:['museum','owl','gallery','engraving'],
  use:'Show a paired hanging of two paintings through the eyes of a gallery’s evening emblem.',
  interaction:'Open either eye or title to inspect its painting. Select it again or press Escape to return. Arrow keys move between the works.',
  defaults:{paper:'#151629',ink:'#f7da99',accent:'#ba7947',font:'Bodoni Moda, Georgia, serif',images:['@art/2','@art/8'],titles:['Water Lilies','Spring Flowers'],duration:1540}
}
export function mount(root,p,api){
  api.css(`
  .vesper{position:absolute;inset:0;display:grid;grid-template-rows:minmax(0,1fr) auto;align-content:center;user-select:none;padding:3cqh 0 6cqh;gap:2.5cqh}
  .owl{display:block;width:100%;height:100%;cursor:zoom-in;overflow:hidden}
  .legs{display:grid;grid-template-columns:1fr 1fr;width:min(78cqw,124cqh);justify-self:center;gap:2cqw;align-items:center}
  .legs button{border:0;padding:0 0 .24em;justify-self:center;font:inherit;font-size:min(3.9cqw,5.6cqh);letter-spacing:-.04em;line-height:1.12;background:none;cursor:pointer;overflow-wrap:anywhere;max-width:100%}
  .legs button[aria-pressed=true]{box-shadow:0 1px var(--ink)}
  .legs button:focus-visible{outline:2px solid var(--ink)}
  @container(max-aspect-ratio:1/1){
    .vesper{padding:5cqh 0;grid-template-rows:minmax(0,1fr) auto;gap:1cqh}
    .legs{width:93cqw;grid-template-columns:1fr;gap:2cqh}
    .legs button{font-size:min(7cqw,4.7cqh)}
  }
  `)
  const wrap=api.el('div',{class:'vesper'},root)
  const stage=api.svg('svg',{class:'owl','aria-hidden':'true'},wrap)
  const labels=api.el('div',{class:'legs',role:'group','aria-label':'Paintings'},wrap)
  const gold='var(--ink)',copper='var(--accent)',black='var(--paper)'
  const owl=api.svg('g',{},stage)
  const arc=(n,d,stroke=gold,w=2,fill='none')=>api.svg('path',{d,stroke,'stroke-width':w,fill},n)
  const disk=(n,cx,cy,r,fill,stroke='none',w=1)=>api.svg('circle',{cx,cy,r,fill,stroke,'stroke-width':w},n)
  const set=(n,v)=>{for(const k in v)n.setAttribute(k,v[k])}
  const defs=api.svg('defs',{},stage),eyes=[],urls=p.images||[],buttons=[]
  for(let i=0;i<2;i++){
    const half=api.svg('g',{transform:i?'translate(1000 0) scale(-1 1)':null},owl)
    arc(half,'M500 100C421 23 276 120 104 31C107 105 145 121 150 170C94 357 294 387 500 499',copper,4)
    for(let n=0;n<10;n++){
      const v=n*7
      arc(half,'M'+(118+v)+' '+(55+v*.78)+' Q'+(126+v*.4)+' '+(117+v)+' '+(189+v*.2)+' '+(162+v*.27),n%3===0?gold:copper,n%3===0?3:1.8)
      arc(half,'M'+(146+v*1.35)+' '+(277+v)+' Q'+(164+v*1.4)+' '+(364+v*.38)+' 493 '+(490-v*1.03),n%3===0?gold:copper,n%3===0?2.5:1.6)
    }
    const cx=318,y=240
    disk(half,cx,y,149,black,gold,5)
    disk(half,cx,y,138,black,copper,2)
    for(let j=0;j<68;j++){
      const ray=arc(half,'M318 99L315 126H321Z','none',0,j%4?copper:gold)
      ray.setAttribute('transform','rotate('+(j*360/68)+' 318 240)')
    }
    disk(half,cx,y,115,black,gold,3)
    disk(half,cx,y,105,black,copper,6)
    arc(half,'M96 30 Q143 110 290 106 Q435 110 500 232 Q431 95 315 89 Q161 76 96 30Z',gold,3,gold)
    for(let n=0;n<6;n++)arc(half,'M'+(308+n*24)+' '+(72+n*4)+' Q462 '+(75+n*10)+' 500 '+(180-n*16),copper,2)
    arc(half,'M500 223 C467 263 456 342 500 402Z','none',0,i?copper:gold)
    arc(half,'M500 255 Q477 307 500 392',black,2.4)
    const x=i?682:318
    const clip=api.svg('clipPath',{id:'vesper-iris-'+i},defs)
    const windowShape=disk(clip,x,y,98,'white')
    const eye=api.svg('g',{},stage)
    const aperture=api.svg('g',{'clip-path':'url(#vesper-iris-'+i+')'},eye)
    const mat=api.svg('rect',{fill:black},aperture)
    const pic=api.svg('image',{href:urls.length?urls[i%urls.length]:null,preserveAspectRatio:'xMidYMid meet'},aperture)
    const pupil=api.svg('g',{},eye)
    disk(pupil,0,0,48,black,gold,3)
    disk(pupil,-19,-22,9,gold);disk(pupil,-6,-10,3,gold)
    eyes.push({x,y,eye,windowShape,pic,pupil,mat})
    const btn=api.el('button',{type:'button'},labels,p.titles?.[i]||meta.defaults.titles[i])
    buttons.push(btn)
    api.on(btn,'click',()=>open(active===i?-1:i))
  }
  let active=-1,side=0,fraction=0,W=1000,H=550
  function pose(i,t){
    fraction=t
    if(i!==side||stage.lastElementChild!==eyes[i].eye)stage.appendChild(eyes[i].eye)
    side=i
    owl.setAttribute('opacity',1-Math.min(1,t*1.6))
    eyes.forEach(({x,y,eye,windowShape,pic,pupil,mat},j)=>{
      const u=i===j?t:0,f=u*u*(3-2*u),ox=x+(500-x)*f,oy=y+(266-y)*f
      const w=424+(W*.91-424)*f,h=415+(H*.95-415)*f
      eye.setAttribute('opacity',j===i?1:Math.max(0,1-3*t))
      set(windowShape,{r:98+(Math.hypot(W,H)*.52-98)*f,cx:ox,cy:oy})
      set(pic,{x:ox-w/2,y:oy-h/2,width:w,height:h})
      set(mat,{x:500-W,y:266-H,width:2*W,height:2*H})
      set(pupil,{transform:'translate('+ox+' '+oy+') scale('+Math.max(0,1-3.3*f)+')'})
    })
  }
  api.resize(()=>{
    const w=stage.clientWidth||1,h=stage.clientHeight||1
    W=Math.max(w/h*525,860);H=W*h/w
    set(stage,{viewBox:[500-W/2,266-H/2,W,H].join(' ')})
    pose(side,fraction)
  })
  function mark(i,send){
    const changed=i!==active
    active=i
    buttons.forEach((b,j)=>b.setAttribute('aria-pressed',j===i))
    stage.style.cursor=i<0?'zoom-in':'zoom-out'
    if(changed&&send)root.dispatchEvent(new CustomEvent('select',{detail:{index:i},bubbles:true,composed:true}))
  }
  function open(i){
    const start=fraction,last=side
    mark(i,true)
    const swap=i>=0&&last!==i&&start>.001
    api.tween(p.duration*(swap?.9:.55),t=>{
      if(swap)pose(t<.5?last:i,t<.5?start*(1-2*t):2*t-1)
      else if(i<0)pose(last,start*(1-t))
      else pose(i,start+(1-start)*t)
    })
  }
  api.on(stage,'click',e=>{
    const b=stage.getBoundingClientRect()
    const i=Number(e.clientX>b.left+b.width*.5)
    open(active<0?i:-1)
  })
  api.on(wrap,'keydown',e=>{
    if(e.key==='Escape'){e.preventDefault();open(-1)}
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
      e.preventDefault();const j=Number(e.key==='ArrowRight');buttons[j].focus();open(j)
    }
  })
  function seek(t){pose(1,t);mark(t>.5?1:-1,false)}
  seek(0)
  return{seek,play(){api.tween(p.duration,seek)}}
}
