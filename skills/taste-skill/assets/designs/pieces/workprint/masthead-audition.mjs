export const meta={
  id:'masthead-audition',title:'Masthead audition',kind:'component',
  tags:['typography','magazine','font selection','specimen'],
  use:'Compare four display faces at the same live masthead width on a photographic cover.',
  interaction:'Choose a face or move through the specimens with the arrow keys. Escape returns to the first face.',
  ratio:1.45,defaults:{paper:'#eee9ee',ink:'#312630',accent:'#8b2756',font:'DM Sans, Arial, sans-serif',
    images:['@garden/0'],text:'Arum',subtitle:'The botanical review',date:'Spring edition',duration:3400}
}

export function mount(root,p,api){
  api.css(`
    .bench{position:absolute;inset:0;display:grid;grid-template-columns:53% 47%;align-items:center}
    .cover{position:relative;justify-self:center;width:min(42cqw,65cqh);aspect-ratio:3/4;overflow:hidden;
      background:var(--ink);box-shadow:0 1.7cqmin 3.6cqmin -2cqmin #35182f54,0 .3cqmin .4cqmin #35182f29;
      color:#fffbf6;container-type:size}
    .cover img,.cover:after{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
    .cover:after{content:'';background:linear-gradient(180deg,#100714a6,transparent 39%,transparent 73%,#13081594)}
    .name{position:absolute;inset:4% 5% auto;height:25%;z-index:1}
    .name svg{position:absolute;width:100%;height:100%;inset:0;overflow:visible;fill:currentColor}
    .imprint{position:absolute;inset:auto 6% 4.5%;display:flex;justify-content:space-between;align-items:end;gap:6%;
      z-index:1;font-size:3.3cqw;font-weight:600;letter-spacing:-.02em}
    .imprint span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    .specimens{padding-right:13%;position:relative}
    .face{position:relative;display:flex;align-items:center;height:min(17cqh,12cqw);font-size:min(5.3cqw,8cqh);
      letter-spacing:-.045em;background:none;padding:0;border:0;width:100%;cursor:pointer;color:var(--ink);
      white-space:nowrap;line-height:1;border-bottom:1px solid color-mix(in srgb,var(--ink) 18%,transparent)}
    .face:last-child{border-bottom:0}
    .face:hover,.face[aria-pressed=true]{color:var(--accent)}
    .face svg{flex:none;margin-right:5%;width:.52em;height:.52em;opacity:0}
    .face[aria-pressed=true] svg{opacity:1}
    @container (aspect-ratio < 11/10){
      .bench{grid-template-columns:100%;grid-template-rows:68% 32%}
      .cover{width:min(82cqw,45cqh)}
      .specimens{padding:0 6% 3cqh;display:grid;grid-template-columns:50% 50%}
      .face{height:min(12cqh,16cqw);font-size:min(5.95cqw,5.9cqh);border:0}
      .face:nth-child(-n+2){border-bottom:1px solid color-mix(in srgb,var(--ink) 18%,transparent)}
    }
  `)
  const faces=[
    ['Bodoni Moda','Bodoni Moda, Georgia, serif',600,-.075],
    ['Syne','Syne, Arial, sans-serif',800,-.04],
    ['Fraunces','Fraunces, Georgia, serif',450,-.07],
    ['Anton','Anton, Impact, sans-serif',400,-.018]
  ]
  const bench=api.el('div',{class:'bench'},root)
  const cover=api.el('div',{class:'cover'},bench)
  api.el('img',{src:p.images?.[0],alt:'',draggable:false},cover)
  const name=api.el('div',{class:'name',role:'img','aria-label':p.text},cover)
  const imprint=api.el('div',{class:'imprint'},cover)
  for(const copy of [p.subtitle,p.date])api.el('span',{},imprint,copy)
  const list=api.el('div',{class:'specimens',role:'group','aria-label':'Masthead typeface'},bench)
  let current=0
  const samples=faces.map(([label,font,weight,tracking],i)=>{
    const plane=api.svg('svg',{'aria-hidden':true,preserveAspectRatio:'xMidYMid meet'},name)
    const word=api.svg('text',{x:0,y:0,'font-family':font,'font-size':100,'font-weight':weight,
      'letter-spacing':tracking*100},plane,String(p.text||'').trim())
    const button=api.el('button',{class:'face',type:'button','aria-label':label},list)
    Object.assign(button.style,{fontFamily:font,fontWeight:String(weight)})
    const check=api.svg('svg',{viewBox:'0 0 24 24','aria-hidden':true},button)
    api.svg('path',{d:'M2 12.5 9 19 22 5',fill:'none',stroke:'currentColor','stroke-width':2.4},check)
    api.el('span',{},button,label)
    api.on(button,'click',()=>choose(i))
    api.on(button,'keydown',e=>{
      const n={ArrowUp:-1,ArrowLeft:-1,ArrowDown:1,ArrowRight:1}[e.key]
      const target=n?(i+n+faces.length)%faces.length:e.key==='End'?faces.length-1:
        ['Home','Escape'].includes(e.key)?0:null
      if(target===null)return
      e.preventDefault()
      samples[target].button.focus({preventScroll:true})
      choose(target)
    })
    return {plane,word,button}
  })
  // Each face keeps its own proportions. Use the actual ink box instead of a common em height.
  function fit(){
    if(api.signal.aborted)return
    for(const {word,plane} of samples){
      const b=word.getBBox()
      plane.setAttribute('viewBox',[b.x-2,b.y-1,b.width+4,b.height+2].join(' '))
    }
  }
  api.resize(fit)
  root.ownerDocument.fonts?.ready.then(fit)
  function show(a,b,u){
    current=u<.5?a:b
    for(const [i,{plane,button}] of samples.entries()){
      button.setAttribute('aria-pressed',String(i===current))
      plane.style.visibility=i===a||i===b?'visible':'hidden'
      plane.style.clipPath=a===b?'none':i===a?'inset(0 0 '+u*100+'% 0)':'inset('+(1-u)*100+'% 0 0 0)'
      plane.style.transform='translateY('+(a===b?0:i===a?-u*10:(1-u)*10)+'%)'
    }
  }
  function choose(i){
    const from=current
    api.tween(340,t=>show(from,i,1-(1-t)**3))
    const [family,,weight,tracking]=faces[i]
    root.dispatchEvent(new CustomEvent('select',{detail:{index:i,family,weight,tracking},bubbles:true,composed:true}))
  }
  function seek(t){
    const segment=Math.min(2,Math.floor(t*3))
    const x=Math.min(1,Math.max(0,(t*3-segment-.14)/.65))
    show(segment,segment+1,x*x*(3-2*x))
  }
  show(0,0,1)
  return {seek,play(){api.tween(p.duration,seek)}}
}
