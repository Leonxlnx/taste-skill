export const meta = {
  id:'drift-finish', title:'Drift • At the skate park', kind:'layout', brand:'Drift',
  role:'feature', parts:['exposure-scan'], ratio:1.6,
  tags:['slit scan','sports','motion','photo editor','shutter'],
  use:'Explore how a slit scan samples a moving crop of a sports photograph, one column at a time.',
  interaction:'Scrub the filmstrip or use the arrow keys to vary the spread. Tap the big picture to compare the original, or choose another photograph from the angled strips.',
  defaults:{brandName:'Drift',paper:'#162ec0',ink:'#fcfbf7',accent:'#fff05c',font:'"DM Sans",sans-serif',
    images:['@motion/9','@motion/2','@motion/1','@motion/8'],
    subjects:['Skateboard trick','Runners in spray','Run through snow','Relay start'],frames:16,travel:.14,duration:3500}
}

export function mount(root,p,api){
  const brandName=String(p.brandName??'').trim()||meta.brand
  api.css(`
    .stage{position:absolute;inset:0;overflow:hidden;background:var(--paper);color:var(--ink);
      --controls:min(23cqh,15.2cqw);--lift:4.4cqh;--roll:0px}
    .camera{position:absolute;inset:0 0 var(--roll)}
    .shade{position:absolute;left:0;right:0;bottom:calc(var(--controls) + var(--roll));height:52%;
      background:linear-gradient(0deg,#070d23b3,#070d2366 55%,transparent 96%);pointer-events:none}
    .logotype{position:absolute;bottom:calc(var(--controls) + var(--roll) + var(--lift));left:3.8cqw;
      width:51cqw;height:auto;max-height:30cqh;pointer-events:none;overflow:visible}
    .choices{position:absolute;bottom:calc(var(--controls) + var(--lift) + .5cqh);right:5.5cqw;
      display:flex;gap:max(3px,.4cqw);justify-content:flex-end;align-items:stretch;width:32cqw;
      height:min(9.4cqw,14.4cqh);transform:skewX(-13deg);isolation:isolate}
    .choice{position:relative;display:block;flex:1;min-width:0;max-width:45%;overflow:hidden;
      color:inherit;background:var(--paper);border:none;cursor:pointer;padding:0}
    .choice img{position:absolute;left:-32%;top:0;width:164%;height:100%;object-fit:cover;
      transform:skewX(13deg);pointer-events:none}
    .choice::after{content:'';position:absolute;inset:0;pointer-events:none;
      box-shadow:inset 0 0 0 max(1px,.1cqw) #ffffff50}
    .choice[aria-pressed=true]::after{box-shadow:inset 0 0 0 max(3px,.32cqw) var(--accent)}
    .choice:focus-visible{outline:2px solid currentColor;outline-offset:3px;z-index:2}
    @media (hover:hover) and (pointer:fine){
      .choice:hover img{transform:skewX(13deg) scale(1.1)}
    }
    @media (prefers-reduced-motion:no-preference){.choice img{transition:transform 300ms cubic-bezier(.2,.8,.2,1)}}
    @container(max-aspect-ratio:1/1){
      .stage{--controls:20cqw}
    }
    @container(max-aspect-ratio:4/5){
      .stage{--roll:20cqh;--lift:2.9cqh}
      .stage.solo{--roll:0px}
      .logotype{left:5cqw;width:90cqw;max-height:24cqh}
      .choices{left:7.5cqw;right:7.5cqw;bottom:3.7cqh;width:auto;height:min(27cqw,13.7cqh);
        justify-content:center;gap:1.15cqw}
    }
  `)
  const shots=(Array.isArray(p.images)?p.images:[]).filter(Boolean).slice(0,4)
  const stage=api.el('section',{class:shots.length<2?'stage solo':'stage','aria-label':brandName+' slit scan editor'},root)
  const host=api.el('div',{class:'camera'},stage)
  api.el('div',{class:'shade','aria-hidden':'true'},stage)
  const mark=api.svg('svg',{class:'logotype',role:'img','aria-label':brandName,viewBox:'0 -8 405 116',
    preserveAspectRatio:'xMinYMax meet'},stage)
  const defs=api.svg('defs',{},mark)
  // The title is another exposure. Sampling the same vertical camera
  // displacement puts a small step in the baseline at each shutter edge.
  const lettering=[
    'M0 0H50C76 0 89 15 89 50C89 84 76 100 50 100H0Z',
    'M32 25V75H43Q56 75 56 50Q56 25 43 25Z',
    'M94 0H151Q184 0 184 32Q184 52 166 59L187 100H151L135 66H126V100H94Z',
    'M126 24V43H141Q152 43 152 33Q152 24 141 24Z',
    'M191 0H224V100H191Z',
    'M231 0H303V26H263V40H297V65H263V100H231Z',
    'M307 0H380V27H359V100H327V27H307Z'
  ].join(' ')
  const italics=api.svg('g',{transform:'translate(24 0) skewX(-13)',fill:'currentColor'},mark)
  function fitName(width,height,cx,cy){
    const meter=api.el('canvas').getContext('2d')
    meter.font='900 100px Archivo, Arial, sans-serif'
    const text=brandName.toUpperCase()
    const cuts=Array.from(text.matchAll(/\s+/gu))
    let rows=[text]
    if(cuts.length&&meter.measureText(text).width>165*width/height){
      const cut=cuts.reduce((a,b)=>Math.abs(a.index-text.length/2)<Math.abs(b.index-text.length/2)?a:b)
      rows=[text.slice(0,cut.index),text.slice(cut.index+cut[0].length)]
    }
    const boxes=rows.map(row=>meter.measureText(row))
    const rise=Math.max(.74,...boxes.map(b=>b.actualBoundingBoxAscent/100))
    const fall=Math.max(.035,...boxes.map(b=>b.actualBoundingBoxDescent/100))
    const pitch=rise+fall+.055,stack=pitch*rows.length-.055
    const widths=boxes.map((b,i)=>Math.max(.15,b.width/100-.045*Array.from(rows[i]).length))
    const longest=Math.max(...widths),size=Math.min(height/stack,1.22*width/longest)
    const unit=Math.min(size*1.065,width/longest)
    return rows.map((row,i)=>({text:row,attrs:{x:cx,y:cy+size*(rise+pitch*i-stack/2),
      'font-size':size,'font-weight':900,'font-family':'Archivo,Arial,sans-serif','letter-spacing':'-.045em',
      'text-anchor':'middle',textLength:unit*widths[i],lengthAdjust:'spacingAndGlyphs'}}))
  }
  const rows=brandName===meta.brand?null:fitName(370,95,190,50)
  if(rows){
    const type=api.svg('g',{id:'drift-letters'},defs)
    for(const row of rows)api.svg('text',row.attrs,type,row.text)
  }
  const motion=rows?Math.min(1,rows[0].attrs['font-size']/116):1
  const strips=[]
  const columns=17
  for(let i=0;i<columns;i++){
    const start=380*i/columns, id='drift-slice-'+i
    const clip=api.svg('clipPath',{id},defs)
    api.svg('rect',{x:start-.14,y:-12,width:380/columns+.28,height:124},clip)
    const slit=api.svg('g',{'clip-path':'url(#'+id+')'},italics)
    strips.push(rows?api.svg('use',{href:'#drift-letters'},slit):
      api.svg('path',{d:lettering,'fill-rule':'evenodd'},slit))
  }
  let spread=Math.min(36,Math.max(0,+p.frames||0))
  function expose(frames){
    spread=frames
    const travel=Math.min(.3,Math.max(0,+p.travel||0))
    for(let i=0;i<columns;i++){
      const sample=Math.round(frames*i/(columns-1))
      const dy=frames?-.83*motion*Math.min(8,travel*54)*Math.cos(sample/36*7.54+.13):0
      strips[i].setAttribute('transform','translate(0 '+dy+')')
    }
  }
  api.on(host,'exposurescanchange',event=>expose(event.detail.frames))
  expose(spread)
  const camera=api.part('exposure-scan',host,{images:shots.slice(0,1),paper:p.paper,ink:p.ink,
    accent:p.accent,font:p.font,duration:p.duration,frames:spread,travel:p.travel})
  if(shots.length>1){
    const stack=api.el('div',{class:'choices',role:'group','aria-label':'Choose a photograph'},stage)
    let active=0
    const buttons=shots.map((src,i)=>{
      const subject=String(p.subjects?.[i]||'Photograph '+(i+1))
      const btn=api.el('button',{class:'choice',type:'button','aria-label':subject,title:subject,'aria-pressed':String(i===0)},stack)
      api.el('img',{alt:'',decoding:'sync',fetchpriority:'high',draggable:'false',src},btn)
      api.on(btn,'click',()=>select(i))
      api.on(btn,'keydown',event=>{
        const key=event.key
        if(!['ArrowLeft','ArrowRight','Home','End'].includes(key))return
        event.preventDefault()
        const next=key==='Home'?0:key==='End'?shots.length-1:(i+(key==='ArrowLeft'?-1:1)+shots.length)%shots.length
        select(next)
        buttons[next].focus({preventScroll:true})
      })
      return btn
    })
    function select(i){
      if(i===active)return
      active=i
      buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)))
      camera.update({images:[shots[i]],frames:spread})
    }
  }
  return {seek:t=>camera.seek(t),play:()=>camera.play()}
}
