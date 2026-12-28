export const meta={
  id:'toucan-topography',title:'Toucan topography',kind:'component',ratio:1.55,
  tags:['natural history','field guide','anatomy','zoom','photography'],
  use:'Explore details of a single natural history photograph using a set of named close-ups. The focus coordinates refer to the uncut image.',
  interaction:'Choose an anatomical feature, move with the arrows or tap the centre to alternate between the detail and the whole bird.',
  defaults:{paper:'#0d201b',ink:'#fffae5',accent:'#fff25c',font:'"Instrument Serif",Georgia,serif',
    parts:['Eye','Bill','Throat','Wing'],focus:[[.36,.274,1.95],[.56,.326,1.36],[.416,.535,1.58],[.206,.675,1.61]],
    images:['@wild/2'],duration:4250}
}
export function mount(root,p,api){
  const parts=meta.defaults.parts.map((word,i)=>p.parts?.[i]||word)
  const points=parts.map((_,i)=>meta.defaults.focus[i].map((v,j)=>{
    const x=Number(p.focus?.[i]?.[j]??v)
    return Number.isFinite(x)?Math.max(j===2?1:0,Math.min(j===2?5:1,x)):v
  }))
  const all=[.5,.5,1]
  api.css(`
    .plate,.negative,.vignette,.glass,.mark{position:absolute;inset:0}
    .plate{isolation:isolate;touch-action:pan-y;user-select:none;overflow:hidden}
    .negative{pointer-events:none;transform-origin:0 0;max-width:none;max-height:none}
    .vignette{background:radial-gradient(ellipse at 48% 47%,transparent 23%,color-mix(in srgb,var(--paper) 22%,transparent) 48%,color-mix(in srgb,var(--paper) 91%,transparent) 110%);pointer-events:none}
    button{border:0;background:none;padding:0;cursor:pointer}
    .glass{width:44%;height:49%;left:28%;top:25%;border-radius:50%;cursor:zoom-out}
    .glass[aria-pressed=false]{cursor:zoom-in}
    .mark{width:100%;height:100%;overflow:visible}
    .label{position:absolute;width:37%;height:30%;overflow:visible;transform-origin:50% 50%;color:var(--ink)}
    .label svg{width:100%;height:100%;overflow:visible}
    .label text{fill:currentColor;letter-spacing:-.04em;paint-order:stroke;stroke-width:1px;stroke:var(--paper)}
    .label:hover,.label:focus-visible{color:var(--accent)}
    .label:focus-visible{outline-offset:-1px}
    .label[aria-pressed=true]{color:var(--accent)}
    .label:nth-of-type(2){left:1%;top:2%;transform:rotate(-8deg)}
    .label:nth-of-type(3){right:2%;top:3%;transform:rotate(8deg)}
    .label:nth-of-type(4){right:3%;bottom:3%;transform:rotate(-9deg)}
    .label:nth-of-type(5){left:2%;bottom:3%;transform:rotate(5deg)}
    @container(aspect-ratio < 1){.label{width:43%;height:21%}.glass{width:74%;left:13%;height:38%;top:31%}}
  `)
  const stage=api.el('div',{class:'plate'},root)
  const photo=api.el('img',{class:'negative',alt:'',src:p.images?.[0],draggable:false},stage)
  api.el('div',{class:'vignette'},stage)
  const glass=api.el('button',{class:'glass',type:'button'},stage)
  const sketch=api.svg('svg',{class:'mark',viewBox:'0 0 450 330',preserveAspectRatio:'none','aria-hidden':true},glass)
  const curve=api.svg('path',{d:'M356 50C309 13 201 8 127 36C-39 97 4 277 151 303C270 326 427 254 431 154C434 82 327 12 249 30',fill:'none',stroke:'var(--accent)','stroke-width':3.3,'stroke-linecap':'round',pathLength:1,'stroke-dasharray':'1 1'},sketch)
  const labels=parts.map((part,i)=>{
    const button=api.el('button',{type:'button',class:'label','aria-label':part},stage)
    const page=api.svg('svg',{viewBox:'0 0 320 175',preserveAspectRatio:'none','aria-hidden':true},button)
    const title=api.svg('text',{x:160,y:133,'text-anchor':'middle',lengthAdjust:'spacingAndGlyphs',textLength:Math.min(300,part.length*78),'font-size':147},page,part)
    api.on(button,'click',()=>select(i,false))
    return {button,title}
  })
  let w=1,h=1,state=[0,1,0,0],index=1,wide=false
  function pose(weights){
    state=weights
    const sum=weights.reduce((a,b)=>a+b,0)
    const [x,y,z]=all.map((v,k)=>v+weights.reduce((s,q,i)=>s+q*(points[i][k]-v),0))
    const ratio=photo.naturalWidth/Math.max(1,photo.naturalHeight)||1.5
    const width=Math.max(w,h*ratio)*z,height=width/ratio
    const tx=Math.max(w-width,Math.min(0,w*.5-width*x)),ty=Math.max(h-height,Math.min(0,h*.5-height*y))
    photo.style.width=width+'px';photo.style.height=height+'px'
    photo.style.transform=`translate(${tx}px,${ty}px)`
    labels.forEach(({button,title},i)=>{
      const scale=.54+.46*weights[i]
      const dx=(i===0||i===3?-1:1)*45*(1-weights[i])
      const dy=(i<2?-1:1)*27*(1-weights[i])
      title.setAttribute('transform',`translate(${160+dx} ${85+dy}) scale(${scale}) translate(-160 -85)`)
      button.setAttribute('aria-pressed',String(!wide&&i===index))
    })
    curve.setAttribute('stroke-dashoffset',1-Math.max(0,Math.max(...weights)*2-1))
    sketch.style.opacity=String(Math.max(0,Math.min(1,sum)))
    glass.setAttribute('aria-pressed',String(!wide))
    glass.setAttribute('aria-label',wide?'Enlarge '+parts[index]:'See whole photograph')
  }
  api.resize((a,b)=>{w=a;h=b;pose(state)})
  api.on(photo,'load',()=>pose(state))
  function select(i,overview){
    const from=state
    index=i;wide=overview
    api.tween(p.duration*.19,t=>{
      const s=t*t*t*(10+t*(-15+6*t))
      pose(from.map((v,j)=>v+(+(j===i&&!wide)-v)*s))
    })
    root.dispatchEvent(new CustomEvent('select',{detail:{index,overview},bubbles:true,composed:true}))
  }
  api.on(glass,'click',()=>select(index,!wide))
  api.on(stage,'keydown',e=>{
    if(e.key==='Escape'){select(index,true);return}
    const k=labels.findIndex(l=>l.button===e.target),i=k===-1?index:k
    const j=({ArrowRight:[1,0,3,2],ArrowLeft:[1,0,3,2],ArrowUp:[3,2,1,0],ArrowDown:[3,2,1,0]})[e.key]?.[i]
    if(j==null)return
    e.preventDefault();select(j,false);labels[j].button.focus({preventScroll:true})
  })
  function seek(t){
    const x=t*3,a=(1+Math.floor(x))%4,b=(a+1)%4,v=Math.min(1,(x%1)*1.5)
    const u=v*v*(3-2*v)
    index=u<.5?a:b;wide=false
    pose(parts.map((_,i)=>(i===a?1-u:0)+(i===b?u:0)))
  }
  return {seek,play:()=>api.tween(p.duration,seek)}
}
