export const meta={
  id:'doppel-inside-orbit',title:'Doppel inside Orbit',brand:'Doppel',role:'feature',kind:'layout',
  tags:['eyewear','dimensions','fit','product detail'],parts:['split-diopter','nickel-sky'],ratio:1.55,
  use:'Read the two measurements printed on an eyewear arm and locate each one on the front of the frame.',
  interaction:'Press either number on the temple or use the arrow keys to shift the close-up and move the dimension line. Press the name of the measurement to swap views.',
  defaults:{paper:'#0f0f0e',ink:'#f6f7f2',accent:'#eaff54',font:'Archivo, Arial, sans-serif',
    images:['@fashion/4'],model:'Orbit',lens:54,bridge:21,
    focalPoints:[[.48,.327,1],[.475,.312,1.7]],duration:3600}
}

export function mount(root,p,api){
  const e=api.el,s=api.svg
  const size=(n,min,max,fallback)=>Math.min(max,Math.max(min,Math.round(+n)||fallback))
  const values=[size(p.lens,35,75,54),size(p.bridge,10,35,21)]
  const names=['Lens width','Bridge width']
  const model=String(p.model||meta.defaults.model)
  const mm=i=>values[i]+' mm'
  api.css(`
    .macro,.scene,.arm,.metal,.read,.caption,.measure{position:absolute}
    .macro{inset:0;isolation:isolate;user-select:none;--line:54.5%;--arm:min(21.3cqh,16.4cqw)}
    .scene{inset:0 0 calc(100% - var(--line) - 13cqh);pointer-events:none}
    .photo{position:relative;overflow:hidden}
    .photo img{display:block;position:absolute;object-fit:cover;max-width:none;filter:grayscale(1) contrast(1.09)}
    .arm{top:var(--line);left:-7%;width:114%;height:var(--arm);transform:translateY(-50%) rotate(-5.3deg);isolation:isolate}
    .arm::before{content:'';position:absolute;top:44%;bottom:-200%;width:100%;background:var(--paper)}
    .metal{inset:0;width:100%;height:100%;pointer-events:none}
    .stamp{position:absolute;top:19%;height:60%;left:25%;width:23%;pointer-events:none;clip-path:inset(5% 0)}
    .read{display:flex;align-items:center;top:6%;height:86%;left:52%;width:35%;justify-content:center;gap:1.35cqw}
    button{border:0;background:none;color:inherit;padding:0;cursor:pointer;min-height:44px}
    .read button{font-weight:640;font-size:min(7.85cqw,12.6cqh);line-height:1;height:100%;width:38%;letter-spacing:-.071em;font-variant-numeric:tabular-nums;transition:color .18s ease}
    .read button[aria-pressed=true]{color:var(--accent)}
    .read button[aria-pressed=false]:hover{text-decoration:underline;text-decoration-thickness:.04em;text-underline-offset:.065em}
    .read .spacer{flex:none;display:block;width:min(4.4cqw,6.6cqh);aspect-ratio:1;border:max(2px,.58cqmin) solid var(--ink)}
    .caption{left:3.1%;bottom:4.7%;width:57%;line-height:1}
    .term{display:flex;align-items:center;justify-content:flex-start;gap:1.7cqw;font-size:min(8.82cqw,12.7cqh);font-weight:710;line-height:1.05;letter-spacing:-.078em;white-space:nowrap;margin-left:-.04em}
    .term svg{width:.51em;height:.51em;flex:none;color:var(--accent)}
    .term:hover{color:var(--accent)}
    .meaning{display:block;font-size:clamp(14px,min(2.05cqw,3.2cqh),56px);font-weight:465;letter-spacing:-.027em;line-height:1.18;margin-top:1.4cqh;overflow-wrap:anywhere}
    .measure{width:37.5%;height:31%;right:3.15%;bottom:2.6%;display:block;overflow:visible}
    .measure path,.measure ellipse,.measure circle{vector-effect:non-scaling-stroke}
    @container(max-aspect-ratio:1/1){
      .macro{--line:41%;--arm:min(24.6cqw,17cqh)}
      .scene{bottom:51%}
      .arm{width:125%;left:-12.5%;transform:translateY(-50%) rotate(-8deg)}
      .stamp{width:25%;left:23.4%}
      .read{width:38%;left:49%;gap:1.45cqw}
      .read button{font-size:min(14cqw,9.5cqh);font-weight:650}
      .read .spacer{width:6cqw;border-width:max(2px,.87cqmin)}
      .caption{bottom:auto;top:56%;left:5%;width:90%}
      .term{font-size:min(14.1cqw,9.3cqh);gap:3.2cqw;min-height:0}
      .meaning{font-size:clamp(14px,min(4.65cqw,2.7cqh),38px);margin-top:1.15cqh}
      .measure{bottom:2%;right:8%;width:84%;height:26%}
    }
    @container(max-height:485px) and (min-aspect-ratio:1/1){
      .macro{--line:54.5%;--arm:21cqh}
      .caption{bottom:3.7%}.term{min-height:0;font-size:min(8.1cqw,11.4cqh)}
      .meaning{font-size:max(11px,3.6cqh)}
    }
    @container(min-aspect-ratio:17/10){.macro{--line:57%;--arm:19cqh}}
  `)
  const stage=e('div',{class:'macro',role:'group','aria-label':model+' frame measurements'},root)
  const scene=e('div',{class:'scene',inert:'','aria-hidden':'true'},stage)
  const crops=meta.defaults.focalPoints.map((defaults,i)=>{
    const sheet=e('div',{class:'photo'})
    const image=e('img',{src:p.images?.[i]||p.images?.[0],alt:'',draggable:false},sheet)
    const point=defaults.map((v,k)=>Number(p.focalPoints?.[i]?.[k])||v)
    return {sheet,image,point}
  })
  const focus=api.transition('split-diopter',scene,crops[0].sheet,crops[1].sheet,
    {paper:p.paper,ink:p.ink,accent:p.accent})
  const arm=e('div',{class:'arm'},stage)
  const plate=s('svg',{class:'metal',viewBox:'0 0 1200 170',preserveAspectRatio:'none','aria-hidden':true},arm)
  const defs=s('defs',{},plate)
  function metal(name,x,y,stops){
    const grad=s('linearGradient',{id:'orb-'+name,x1:0,y1:0,x2:x,y2:y},defs)
    for(const [offset,color,opacity=1] of stops)s('stop',{offset,'stop-color':color,'stop-opacity':opacity},grad)
    return 'url(#orb-'+name+')'
  }
  const cream='var(--ink)',dark='var(--paper)'
  const silver=metal('silver',.9,.26,[[0,'#1c1b19'],[.08,'#51534f'],[.12,cream],[.15,'#737473'],[.22,'#1f201f'],[.335,'#f1efe3'],[.42,'#868680'],[.49,'#292929'],[.505,dark],[.566,'#e1e2d9'],[.68,'#72746f'],[.85,cream],[1,'#43453f']])
  const midnight=metal('midnight',.12,1,[[0,'#797a74'],[.022,cream],[.028,'#474844'],[.047,dark],[.089,'#333430'],[.13,dark],[.23,dark],[.72,dark],[.84,'#262722'],[.862,'#3c3e38'],[.89,'#181917'],[.923,dark],[.953,'#464741'],[.981,'#10100f'],[1,dark]])
  const polished=metal('screw',.72,1,[[0,dark],[.28,'#b6b8b2'],[.35,cream],[.56,'#9b9b93'],[.95,dark]])
  const edge=metal('edge',.84,.12,[[0,cream,.06],[.42,cream,.012],[.52,cream,.33],[.554,cream,.02],[.59,cream,.41],[.62,cream,.04],[.89,cream,.78],[1,cream,.05]])
  s('path',{d:'M0 10Q198 -2 292 5L1200 20V139L291 160Q204 166 0 159Z',fill:dark},plate)
  s('path',{d:'M0 4H195V161H0Z',fill:midnight},plate)
  s('path',{d:'M236 4L1200 18V139L236 160Z',fill:midnight},plate)
  for(const d of ['M0 6H185','M236 6L1200 20','M236 145L1200 127','M0 148H183'])
    s('path',{d,stroke:edge,'stroke-width':3,fill:'none'},plate)
  s('path',{d:'M136 22H189V145H136Q124 143 124 126V41Q124 22 136 22ZM226 24H284Q293 24 293 38V131Q293 143 284 143H226Z',fill:silver,stroke:'#050503','stroke-width':3},plate)
  for(const [y,height] of [[10,42],[53,57],[111,42]]){
    s('rect',{x:181,y,width:52,height,rx:4,fill:silver,stroke:'#111210','stroke-width':1.5},plate)
    s('path',{d:'M185 '+(y+3)+'h44',stroke:cream,'stroke-width':1.7,opacity:.61},plate)
  }
  for(const x of [154,263])for(const y of [51,115]){
    s('circle',{cx:x,cy:y,r:13,fill:dark},plate)
    s('circle',{cx:x,cy:y,r:11,fill:polished,stroke:cream,'stroke-width':.8},plate)
    s('path',{d:'M'+(x-8)+' '+(y+5)+'l16 -10',stroke:'#12110f','stroke-width':3},plate)
  }
  const signature=e('div',{class:'stamp','aria-hidden':true,inert:''},arm)
  const gloss=api.part('nickel-sky',signature,{paper:p.paper,ink:p.ink,accent:'#92948d',font:p.font,text:model.toUpperCase()})
  const controls=e('div',{class:'read',role:'group','aria-label':model+' size code'},arm)
  const digits=values.map((n,i)=>{
    if(i)e('span',{class:'spacer','aria-hidden':true},controls)
    const button=e('button',{type:'button','aria-label':names[i]+', '+mm(i)},controls,n)
    api.on(button,'click',()=>go(i))
    return button
  })
  const caption=e('div',{class:'caption'},stage)
  const swap=e('button',{type:'button',class:'term'},caption)
  const word=e('span',{},swap)
  const arrows=s('svg',{viewBox:'0 0 36 36',fill:'none',stroke:'currentColor','stroke-width':2.8,'aria-hidden':true},swap)
  s('path',{d:'M1 10H33L25 2M35 26H3L11 34'},arrows)
  const note=e('span',{class:'meaning'},caption)
  api.on(swap,'click',()=>go(1-selection))
  // Draw only the lens boxing geometry. The brackets share the actual scale of both readings.
  const diagram=s('svg',{class:'measure',viewBox:'0 0 460 222','aria-hidden':true},stage)
  const accent='var(--accent)'
  const scale=398/(values[0]*2+values[1]),a=scale*values[0],b=scale*values[1]
  const xs=[31,31+a+b]
  const glass=xs.map((x,i)=>{
    const g=s('g',{transform:'translate('+x+' 0) scale('+a/170+' 1)'},diagram)
    const lens=s('ellipse',{cx:85,cy:95,rx:85,ry:83,
      stroke:cream,'stroke-width':1.7},g)
    s('ellipse',{cx:85,cy:95,rx:90.5,ry:88.5,fill:'none',stroke:cream,'stroke-width':1.05},g)
    s('path',{d:i?'M175 86H191V100H175':'M-5 86H-21V100H-5',fill:'none',stroke:cream,'stroke-width':1.15},g)
    return lens
  })
  const start=31+a
  s('path',{d:'M'+(start+5)+' 89Q230 63 '+(start+b-5)+' 89M'+(start+5)+' 96Q230 70 '+(start+b-5)+' 96',stroke:cream,'stroke-width':1.3,fill:'none'},diagram)
  const marker=s('path',{stroke:accent,'stroke-width':2.5,fill:'none'},diagram)
  const arrowsIn=s('path',{fill:accent},diagram)
  const reading=s('text',{fill:accent,'font-size':26,'font-weight':640,'letter-spacing':-.9,'text-anchor':'middle',y:213},diagram)
  let current=0,selection=-1
  const ease=x=>x*x*(3-2*x)
  function draw(q,light){
    current=q
    focus.seek(q)
    gloss.seek(light)
    const i=Number(q>=.5)
    if(i!==selection){
      selection=i
      digits.forEach((v,k)=>v.setAttribute('aria-pressed',String(k===i)))
      word.textContent=names[i]
      swap.setAttribute('aria-label',names[i]+'. Show '+names[1-i].toLowerCase())
      note.textContent=mm(i)+(i?' between the two lenses.':' across a single lens.')
      reading.textContent=mm(i)
    }
    const l=31+a*q,r=31+a+b*q
    glass[0].setAttribute('fill',accent)
    glass[0].setAttribute('fill-opacity',.16*(1-q))
    glass[1].setAttribute('fill','none')
    marker.setAttribute('d','M'+l+' 79V112M'+r+' 79V112M'+l+' 95H'+r)
    arrowsIn.setAttribute('d','M'+l+' 95l10 -5v10ZM'+r+' 95l-10 -5v10Z')
    reading.setAttribute('x',(l+r)/2)
  }
  function go(to){
    const from=current
    api.tween(Math.min(+p.duration*.32,1300),t=>draw(from+(to-from)*ease(t),t))
    root.dispatchEvent(new CustomEvent('select',{detail:{index:to},composed:true,bubbles:true}))
  }
  api.on(controls,'keydown',ev=>{
    const key={Home:0,End:1,ArrowRight:1,ArrowLeft:0}
    if(!Object.hasOwn(key,ev.key))return
    ev.preventDefault();const i=key[ev.key]
    digits[i].focus({preventScroll:true});go(i)
  })
  api.resize((w,h)=>{
    const height=scene.clientHeight||1
    for(const {image,point:[x,y,k]} of crops){
      const width=Math.max(w,Math.min(w*1.76,h*.92),height/1.5)*Math.max(1,Math.min(3,k))
      const pos=(size,span,n,target)=>Math.min(0,Math.max(size-span,size*target-span*n))+'px'
      image.style.width=width+'px';image.style.height=1.5*width+'px'
      image.style.left=pos(w,width,x,.5);image.style.top=pos(height,width*1.5,y,w>=1.7*h?.352:w>h?.34:.37)
    }
  })
  function seek(t){draw(ease(Math.max(0,Math.min(1,(t-.15)/.69))),t)}
  draw(0,0)
  return {seek,play:()=>api.tween(p.duration,seek)}
}
