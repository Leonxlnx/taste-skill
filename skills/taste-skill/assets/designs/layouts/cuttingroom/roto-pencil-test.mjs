export const meta={
  id:'roto-pencil-test',title:'Roto · Pencil test',kind:'layout',brand:'Roto',role:'feature',
  tags:['rotoscope','motion graphics','portrait','animation','drawing'],parts:['electric-cels','sprocket-advance'],ratio:1.6,
  use:'Trace a portrait at three levels of light. Slip the transparent drawings out of register, then compare the inked frame with the photograph.',
  interaction:'Pull the lines away from the face and release. Pick a pencil to change the ink. Use Original to compare. Arrow keys move the cels and Space realigns them.',
  defaults:{brandName:'Roto',paper:'#0c1010',ink:'#fffcf1',accent:'#46ffd1',font:'Manrope, Arial, sans-serif',
    images:['@fashion/9'],pencils:['#ff668e','#effa42'],duration:3700}
}

export function mount(root,p,api){
  const brandName=String(p.brandName??'').trim()||meta.brand
  api.css(`
    .stand,.gate,.raw,.cel,.cover{position:absolute;inset:0;width:100%;height:100%}
    .stand{isolation:isolate;overflow:clip}
    button{cursor:pointer;background:none;padding:0;border:0}
    .raw img{width:100%;height:100%;object-fit:cover;object-position:50% 27%;display:block}
    .raw:focus-visible{outline-offset:-5px}
    .cover{pointer-events:none;background:radial-gradient(ellipse 52% 43% at 8% 79%,#0409058a,transparent),linear-gradient(180deg,transparent 47%,#04090520 63%,#04090564 77%,#040905da)}
    .script{position:absolute;bottom:15%;left:3.9%;width:min(47cqw,76cqh);height:auto;color:var(--lead);
      pointer-events:none;transform:rotate(-8deg);overflow:visible}
    .compare{position:absolute;inset:auto auto 4.7% 6.7%;display:flex;align-items:center;justify-content:center;
      height:2.55em;min-height:40px;gap:.56em;color:var(--ink);font-weight:620;letter-spacing:-.045em;
      font-size:clamp(14px,min(2.12cqw,3.3cqh),44px);text-shadow:0 .06em .25em #0005}
    .compare svg{width:1.25em;height:1.25em;display:block}
    .compare:hover,.compare:focus-visible{color:var(--lead)}
    .tray{position:absolute;top:76%;right:7.6%;display:flex;font-size:min(5.8cqw,7.9cqh);gap:.11em;
      transform-origin:50% 0;transform:rotate(-19deg)}
    .pencil{width:1em;height:2.55em;overflow:visible;position:relative;display:block;color:var(--pigment);transform:translateY(var(--rest));
      transition:transform 270ms cubic-bezier(.27,.75,.22,1);touch-action:manipulation}
    .pencil[aria-pressed=true]{transform:translateY(-1.6em)}
    .pencil:hover:not([aria-pressed=true]){transform:translateY(calc(var(--rest) - .42em))}
    .pencil svg{position:absolute;inset:0;width:100%;height:7.8em;filter:drop-shadow(.06em .12em .08em #0007)}
    .pencil:focus-visible{outline:none}
    .pencil:focus-visible:before{content:'';position:absolute;top:-.26em;left:.38em;width:.26em;height:.06em;
      background:var(--ink);box-shadow:0 0 0 1px #0007}
    @container(max-aspect-ratio:1/1){
      .cover{background:linear-gradient(180deg,transparent 45%,#05080444 63%,#040905df)}
      .script{width:min(66cqw,54cqh);left:3%;bottom:22%}
      .tray{top:82%;right:6.5%;font-size:min(10.4cqw,6.6cqh)}
      .compare{bottom:6%;font-size:min(5.2cqw,3.9cqh);left:7%}
    }
    @container(max-aspect-ratio:3/5){
      .script{width:76cqw;bottom:25%}
      .tray{top:87%;font-size:min(11.9cqw,6.4cqh)}
      .compare{font-size:min(5.5cqw,3.5cqh);bottom:7.6%}
    }
  `)
  const {el,svg,on}=api
  const scene=el('section',{class:'stand','aria-label':brandName+' pencil test'},root)
  const stage=el('div',{class:'gate'},scene)
  const raw=el('button',{class:'raw',type:'button','aria-label':'Return to the inked frame'})
  el('img',{src:p.images?.[0],alt:'',draggable:false},raw)
  const drawn=el('div',{class:'cel'})
  const cut=api.transition('sprocket-advance',stage,raw,drawn,{paper:p.ink,ink:p.paper,accent:p.accent})
  cut.seek(1)
  const tracing=api.part('electric-cels',drawn,{paper:p.paper,ink:p.ink,accent:p.accent,images:p.images})
  tracing.seek(0)
  el('div',{class:'cover'},scene)
  const path=(g,d,fill='currentColor',opts={})=>svg('path',{d,fill,...opts},g)
  // A single brush-built signature, set low enough to leave the glasses exposed.
  const signature=svg('svg',{class:'script',role:'img','aria-label':brandName,viewBox:'0 0 542 242'},scene)
  const letters=svg('g',{transform:'translate(2 2)'},signature)
  if(brandName===meta.brand){
    path(letters,'M45 195 Q91 113 140 51 Q153 35 162 44 Q170 55 158 72 Q102 145 71 201 Q59 221 49 216 Q38 211 45 195Z')
    path(letters,'M48 109 C14 131 -1 114 13 89 C39 45 146 5 212 19 C282 34 245 94 177 117 Q142 128 121 130 C148 141 148 193 174 207 C193 218 233 217 261 209 Q222 237 186 233 C122 230 131 166 98 144 Q86 139 98 125 C114 109 155 116 204 72 C255 23 139 23 52 85 C29 101 31 109 54 100Z')
    function loop(x,y){
      path(letters,'M0 26 C-57 45 -95 125 -49 131 C-10 136 34 75 29 45 C27 29 13 18 0 26ZM-6 44 C0 52 6 55 12 57 C6 86 -35 120 -43 111 C-50 101 -36 66 -6 44Z','currentColor',
        {transform:'translate('+x+' '+y+')','fill-rule':'evenodd'})
    }
    loop(254,62)
    path(letters,'M246 108 C255 83 274 98 282 106 Q293 118 321 100 C304 137 265 134 246 108Z')
    path(letters,'M373 34 C384 18 409 19 396 43 Q335 124 330 155 C323 185 373 155 402 125 Q387 167 341 189 C311 203 295 182 302 153 Q311 117 373 34Z')
    path(letters,'M300 75 C330 68 420 63 460 72 Q481 76 471 83 C424 82 345 92 299 98 C280 101 280 84 300 75Z')
    loop(451,68)
    path(letters,'M438 117 C450 89 465 99 476 111 Q499 133 536 108 Q517 144 475 137 C461 134 447 124 438 117Z')
  }else{
    // Reserve the brush underline and the selected pencil's ink for the new signature.
    const word=svg('text',{'font-family':'Newsreader, Georgia, serif','font-style':'italic',
      'font-size':180,'font-weight':730,'letter-spacing':'-.065em',fill:'currentColor'},letters,brandName)
    function fitName(){
      const box=word.getBBox()
      if(!box.width||!box.height)return
      const scale=Math.min(1,514/box.width,175/box.height)
      const left=268-(box.x+box.width/2)*scale,top=185-(box.y+box.height)*scale
      word.setAttribute('transform','translate('+left+' '+top+') scale('+scale+')')
    }
    api.resize(fitName)
    root.ownerDocument.fonts?.ready.then(()=>{if(!api.signal.aborted)fitName()})
  }
  path(letters,'M236 228 C323 209 418 205 527 205 Q552 204 536 193 C482 180 323 193 236 228Z')
  const compare=el('button',{class:'compare',type:'button'},scene)
  const symbol=svg('svg',{viewBox:'0 0 32 32','aria-hidden':true},compare)
  path(symbol,'M2 5H30V27H2ZM16 2V30','none',{stroke:'currentColor','stroke-width':1.9})
  path(symbol,'M19 8H27V24H19Z')
  const label=el('span',{},compare)
  const tray=el('div',{class:'tray',role:'group','aria-label':'Drawing pencils'},scene)
  const colors=[p.accent,...(Array.isArray(p.pencils)?p.pencils:[]).filter(s=>/^#[\da-f]{6}$/i.test(s))].slice(0,3)
  let current=0,amount=1,inked=true
  function pen(color,i){
    const button=el('button',{type:'button',class:'pencil','aria-label':'Draw in '+color},tray)
    button.style.setProperty('--pigment',color)
    button.style.setProperty('--rest',[.11,-.16,.22][i]+'em')
    const pencil=svg('svg',{viewBox:'0 0 100 780','aria-hidden':true},button)
    const defs=svg('defs',{},pencil)
    const gradient=(id,stops)=>{
      const g=svg('linearGradient',{id:'roto-'+i+id},defs)
      for(const [offset,c,alpha] of stops)svg('stop',{offset,'stop-color':c,'stop-opacity':alpha},g)
      return 'url(#roto-'+i+id+')'
    }
    const cedar=gradient('wood',[[0,'#a8734c'],[.11,'#ebc4a0'],[.35,'#fce5c0'],[.51,'#f3d9ac'],[.82,'#d7ad84'],[1,'#6e4433']])
    const finish=gradient('finish',[[0,'#000',.2],[.12,'#fff',.35],[.25,'#fff',.12],[.265,'#000',.15],[.28,'#fff',.42],
      [.32,'#fff',.14],[.73,'#000',.06],[.745,'#fff',.21],[.758,'#000',.33],[1,'#000',.49]])
    const shape='M5 122L46 6Q50 -2 54 6L95 122V780H5Z'
    path(pencil,shape)
    path(pencil,'M5 122L36 34 Q50 27 64 34 L95 122 Q85 89 72 133 Q50 77 28 134 Q20 91 5 122Z',cedar)
    path(pencil,'M36 34L28 134 L43 33Z','#fff2')
    path(pencil,'M64 34L95 122Q85 89 72 133Z','#2e12081e')
    path(pencil,'M5 122Q21 91 28 134Q50 77 72 133Q85 89 95 122V780H5Z',finish)
    path(pencil,'M36 34L46 6Q50 -2 54 6L64 34Q50 27 36 34Z',finish)
    on(button,'click',()=>choose(i))
    on(button,'keydown',e=>{
      const dir=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0
      if(!dir)return
      e.preventDefault()
      const next=(i+dir+colors.length)%colors.length
      pencils[next].focus({preventScroll:true});choose(next)
    })
    return button
  }
  const pencils=colors.map(pen)
  function apply(){
    scene.style.setProperty('--lead',colors[current])
    pencils.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===current)))
  }
  function show(t){
    amount=t;cut.seek(t)
    label.textContent=t>=.5?'Original':'Show ink'
  }
  function switchFrame(on){
    inked=on
    const a=amount,b=on?1:0
    if(a===b){api.stop();return}
    api.tween(770*Math.abs(b-a),u=>show(a+(b-a)*u))
  }
  function choose(i){
    if(i!==current){
      current=i;apply()
      tracing.update({accent:colors[i]})
      tracing.seek(0)
      root.dispatchEvent(new CustomEvent('select',{detail:{index:i,color:colors[i]},bubbles:true,composed:true}))
    }
    switchFrame(true)
  }
  on(raw,'click',()=>switchFrame(true))
  on(compare,'click',()=>switchFrame(!inked))
  for(const name of ['pointerdown','keydown'])on(drawn,name,()=>{
    api.stop();inked=true
    if(amount!==1)show(1)
  },true)
  function seek(t){
    const turn=Math.min(1,t/.27)
    inked=turn>=.5
    show(turn)
    tracing.seek(Math.max(0,(t-.27)/.73))
  }
  apply();show(1)
  return {seek,play:()=>api.tween(p.duration,seek)}
}
