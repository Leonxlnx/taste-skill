export const meta = {
  "id": "gilded-faults",
  "title": "Gilded faults",
  "kind": "component",
  "tags": [
    "ceramics",
    "repair",
    "collage",
    "kintsugi"
  ],
  "use": "Assemble a photograph on a broken dish. The gold seams preserve each break.",
  "interaction": "Tap a shard to set it or lift it again. The arrows choose a piece, Enter toggles it, and Home or End move all the pieces.",
  "ratio": 1.28,
  "defaults": {
    "paper": "#0b252e",
    "ink": "#f0ecdd",
    "accent": "#deb560",
    "images": [
      "@assembly/9",
      "@material/2"
    ],
    "duration": 3500
  }
}

export function mount(root,p,api){
  api.css(`
    .faults{position:absolute;inset:0;isolation:isolate;overflow:hidden;background:var(--paper);user-select:none;touch-action:pan-y}
    .faults img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;mix-blend-mode:luminosity;opacity:.29}
    .dish{display:block;position:absolute;inset:0;width:100%;height:100%;overflow:visible}
    .piece{cursor:pointer;outline:none}
    .piece:focus-visible .repair{stroke:var(--ink);stroke-width:11}
    .piece:focus-visible{outline:none}
    .chip{filter:drop-shadow(3px 9px 7px #06111692)}
  `)
  const stage=api.el('div',{class:'faults',role:'group','aria-label':'Mend the plate'},root)
  const files=(p.images||[]).filter(Boolean)
  api.el('img',{src:files[1%files.length],alt:'',draggable:false},stage)
  const art=api.svg('svg',{class:'dish',viewBox:'-525 -525 1050 1050'},stage)
  const defs=api.svg('defs',{},art)
  api.svg('circle',{r:385},api.svg('clipPath',{id:'faults-dish'},defs))
  const glaze=api.svg('radialGradient',{id:'faults-glaze',cx:'.5',cy:'.5',r:'.5'},defs)
  for(const [offset,color,opacity] of [[0,'#fff',0],[.69,'#1c1309',.04],[.76,'#201302',.25],[.805,'#fff',.36],[.9,'#fff',.05],[.976,'#6f5942',.2],[1,'#fff',.65]]){
    api.svg('stop',{offset,'stop-color':color,'stop-opacity':opacity},glaze)
  }
  const whole=api.svg('g',{id:'faults-face'},defs)
  api.svg('circle',{r:385,fill:'var(--ink)'},whole)
  api.svg('image',{href:files[0],x:-385,y:-385,width:770,height:770,preserveAspectRatio:'xMidYMid slice','clip-path':'url(#faults-dish)'},whole)
  api.svg('circle',{r:383,fill:'url(#faults-glaze)',stroke:'var(--ink)','stroke-width':5},whole)
  for(const r of [339,350,354,375])api.svg('circle',{r,stroke:'var(--accent)','stroke-width':r===350?5:1.8,fill:'none'},whole)
  const rays=[
    [[-97,-116],[-90,-130],[-103,-160],[-97,-166],[-120,-208],[-125,-269],[-154,-310],[-162,-335],[-158,-352],[-225,-520]],
    [[89,-61],[106,-89],[128,-92],[140,-126],[187,-148],[198,-175],[227,-192],[224,-206],[265,-252],[510,-429]],
    [[121,80],[179,117],[201,116],[221,125],[232,123],[275,132],[292,127],[303,132],[326,127],[525,151]],
    [[-43,141],[-66,163],[-71,190],[-64,201],[-75,218],[-71,248],[-100,315],[-121,329],[-133,354],[-246,525]],
    [[-162,13],[-206,-2],[-212,6],[-228,1],[-263,14],[-268,11],[-295,19],[-375,-4],[-540,-7]]
  ]
  const arcs=[
    [[-62,-92],[2,-94],[25,-84],[48,-88]],
    [[105,-23],[97,-8],[102,23],[116,43]],
    [[88,88],[74,108],[51,106],[20,121],[4,117]],
    [[-52,109],[-92,99],[-119,59],[-131,59]],
    [[-129,-14],[-130,-36],[-104,-75],[-108,-85]]
  ]
  const corners=[[[510,-520]],[[525,-425]],[[525,525]],[[-540,525]],[[-540,-520]]]
  const shards=arcs.map((arc,i)=>[...rays[i],...corners[i],...rays[(i+1)%5].slice().reverse(),...arc.slice().reverse()])
  shards.push(arcs.flatMap((arc,i)=>[rays[i][0],...arc]))
  const offsets=[[-14,-76,8],[110,-78,9],[56,67,-6],[-74,78,11],[-103,-43,-8],[8,5,-12]]
  const starts=[.32,.94,.13,.69,.65,.31]
  const parts=[]
  let values=starts.slice(),selected=0
  function select(index){
    selected=index
    parts.forEach(({piece},i)=>piece.setAttribute('tabindex',i===index?0:-1))
    root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))
  }
  const smooth=t=>t*t*(3-2*t)
  function display(next){
    values=next
    parts.forEach(({piece},i)=>{
      const [x,y,a]=offsets[i],v=values[i]
      piece.setAttribute('transform',`translate(${x*v} ${y*v}) rotate(${a*v})`)
      const pressed=v<.02?'true':'false'
      if(piece.getAttribute('aria-pressed')!==pressed)piece.setAttribute('aria-pressed',pressed)
    })
  }
  function fit(i,all){
    const from=values.slice()
    const to=from.map((v,k)=>all??(i===k?(v>.05?0:1):v))
    api.tween(580,t=>display(from.map((v,k)=>v+smooth(t)*(to[k]-v))))
  }
  const labels=['top','right','lower right','lower left','left','middle']
  shards.forEach((shape,i)=>{
    const points=shape.join(' ')
    const id=`faults-piece-${i}`
    api.svg('polygon',{points},api.svg('clipPath',{id},defs))
    const piece=api.svg('g',{class:'piece',role:'button',tabindex:i===0?0:-1,'aria-label':`Set ${labels[i]} shard`},art)
    const group=api.svg('g',{class:'chip'},piece)
    const mask=api.svg('g',{'clip-path':`url(#${id})`},group)
    api.svg('use',{href:'#faults-face'},mask)
    const finish=api.svg('g',{'clip-path':'url(#faults-dish)'},mask)
    api.svg('polygon',{class:'repair',points,fill:'none',stroke:'var(--accent)','stroke-width':6,'stroke-linejoin':'round'},finish)
    api.svg('polygon',{points,fill:'none',stroke:'var(--ink)','stroke-width':1.2},finish)
    parts.push({piece})
    api.on(piece,'click',()=>{select(i);fit(i)})
    api.on(piece,'keydown',e=>{
      if(e.key===' '||e.key==='Enter'){e.preventDefault();fit(i)}
      else if(e.key==='Home'||e.key==='End'){e.preventDefault();fit(i,e.key==='Home'?1:0)}
      else if(['ArrowRight','ArrowDown','ArrowUp','ArrowLeft'].includes(e.key)){
        e.preventDefault()
        select((i+(['ArrowRight','ArrowDown'].includes(e.key)?1:5))%6)
        parts[selected].piece.focus({preventScroll:true})
      }
    })
  })
  function seek(t){
    display(starts.map((v,i)=>{
      const a=i*.037,b=.37+i*.069
      if(t<.37)return v+(1-v)*smooth(Math.max(0,Math.min(1,(t-a)/.19)))
      return 1-smooth(Math.max(0,Math.min(1,(t-b)/.28)))
    }))
  }
  display(values)
  return {seek,play(){api.tween(p.duration,seek)}}
}
