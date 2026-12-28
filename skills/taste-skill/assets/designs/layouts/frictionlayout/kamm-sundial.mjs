export const meta={
  id:'kamm-sundial',title:'From dawn to dusk',brand:'Kamm Optik',kind:'layout',role:'feature',ratio:1.55,parts:['snowline-mirror'],
  tags:['alpine','eyewear','lookbook','daylight'],
  use:'Let visitors preview three alpine scenes and matching mirror finishes on a pair of snow goggles.',
  interaction:'Move across the glass to pan. Tap a sun or drag along the dial to change the light. The dial also accepts arrow keys.',
  defaults:{brandName:'Kamm Optik',paper:'#dbeaf3',ink:'#131e3e',accent:'#4962fb',font:'Unbounded, Arial, sans-serif',
    images:['@alpine/0','@alpine/5','@alpine/9'],
    alts:['Pink light falls across layers of Alpine ridges.','Snow covers steep cliffs in the Italian Alps.','The sky glows orange above the jagged skyline seen from Seceda.'],duration:2450,light:['Dawn','Noon','Dusk']}
}

function logotype(api,scene,brandName){
  const s=api.svg,svg=s('svg',{class:'kamm',role:'img','aria-label':brandName,viewBox:'0 0 572 128'},scene)
  const g=s('g',{fill:'currentColor','fill-rule':'evenodd'},svg)
  if(brandName!==meta.brand){
    const space=brandName.indexOf(' ')
    const lines=space>0?[brandName.slice(0,space),brandName.slice(space)]:[brandName]
    lines.forEach((label,i)=>{
      const size=i?27:96
      const type=s('text',{x:2,y:i?119:80,'font-size':size,'font-weight':i?650:900,'letter-spacing':i?3:-4,lengthAdjust:'spacingAndGlyphs'},g,label)
      type.style.textTransform='uppercase'
      const advance=type.getComputedTextLength?.()||Array.from(label).length*(size*.85+(i?3:0))
      type.setAttribute('textLength',Math.min(486,advance))
    })
  }else for(const d of [
    'M0 5H31V34L66 5H110L61 43L105 83H59L31 55V83H0Z',
    'M82 83L129 5H169L218 83H181L174 70H124L117 83ZM135 50H164L149 25Z',
    'M196 5H242L273 43L305 5H343V83H311V39L274 85H268L230 39V83H222L196 42Z',
    'M351 5H391L424 43L455 5H495V83H462V39L425 85H419L383 39V83H351Z'
  ])s('path',{d},g)
  const sun=s('g',{transform:'translate(537 43)',stroke:'var(--signal)','stroke-width':6.2},svg)
  for(let i=0;i<6;i++)s('path',{d:'M0 -34V34',transform:'rotate('+(i*30)+')'},sun)
  if(brandName===meta.brand)s('text',{x:0,y:119,'font-size':24,textLength:144,lengthAdjust:'spacingAndGlyphs',fill:'currentColor','font-weight':640,'letter-spacing':4},svg,'OPTIK')
  return sun
}
function daylight(api,button,index){
  const s=api.svg,icon=s('svg',{viewBox:'-38 -38 76 76','aria-hidden':true},button)
  const group=s('g',{stroke:'currentColor',fill:'none','stroke-width':3.3,'stroke-linecap':'round'},icon)
  const y=index===1?0:8
  if(index===1)s('circle',{r:14.5,fill:'currentColor'},group)
  else{
    s('path',{d:'M-16 8A16 16 0 0 1 16 8Z',fill:index===0?'currentColor':'none'},group)
    s('path',{d:'M-26 9H26M-15 17H15M-7 25H7'},group)
  }
  for(let j=0;j<(index===1?12:5);j++)s('path',{d:'M0 -24V-33',transform:'translate(0 '+y+') rotate('+((j-2.0)*30)+')'},group)
}
export function mount(root,p,api){
  const brandName=String(p.brandName ?? '').trim() || meta.brand
  api.css(`
    .sky{position:absolute;inset:0;isolation:isolate;background:var(--sky);transition:background-color .45s}
    .glass{position:absolute;left:0;top:-2%;width:100%;height:83%;mask-image:linear-gradient(to bottom,#000 93%,transparent)}
    .kamm{position:absolute;left:4%;top:5%;width:min(27cqw,46cqh);height:auto;overflow:visible;pointer-events:none}
    .dial{position:absolute;left:50%;bottom:0;transform:translateX(-50%);width:min(92cqw,128cqh);height:24cqh;touch-action:pan-y;cursor:ew-resize;user-select:none}
    .scale{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;overflow:visible}
    button{position:absolute;display:flex;align-items:center;justify-content:center;flex-direction:column;gap:.45em;transform:translate(-50%,0);border:none;cursor:pointer;background:none;padding:0;min-width:20%;font-size:min(1.33cqw,2.1cqh);font-weight:550;letter-spacing:-.04em}
    button svg{height:min(5.15cqw,8.35cqh);width:min(5.15cqw,8.35cqh);overflow:visible;transition:scale .28s cubic-bezier(.15,.83,.3,1)}
    button:is(:hover,:focus-visible) svg{scale:1.11}
    button[aria-pressed=true]{font-weight:780}button[aria-pressed=true] svg{color:var(--signal)}
    button span{max-width:22cqw;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;line-height:1.25}
    @container(aspect-ratio < 1 / 1){
      .kamm{width:min(48cqw,39cqh);left:6.5%;top:4.7%}
      .glass{top:-7%;height:88%}
      .dial{width:96%;height:min(21cqh,38cqw)}
      button{font-size:min(3.9cqw,2.6cqh);gap:.65em}
      button svg{width:min(11.9cqw,8.8cqh);height:min(11.9cqw,8.8cqh)}
    }
    @container(min-aspect-ratio:3/4) and (max-aspect-ratio:1/1){
      .kamm{width:34cqw}
    }
  `)
  const imprint=brandName===meta.brand?'Kamm':brandName
  const e=api.el,s=api.svg,scene=e('section',{class:'sky','aria-label':imprint+' mirror finishes'},root)
  const box=e('div',{class:'glass'},scene)
  const mark=logotype(api,scene,brandName)
  const photos=p.images?.length?p.images:['']
  const moods=['#d7532f',p.accent,'#933c91']
  const ground=['#f5d6c6',p.paper,'#d7cbea']
  const props=i=>{
    const index=i%photos.length
    const alt=photos[index]&&Array.isArray(p.alts)?String(p.alts[index]??''):''
    return {images:[photos[index]],accent:moods[i],paper:ground[i],alt}
  }
  const glass=api.part('snowline-mirror',box,{...props(1),ink:p.ink,text:imprint.toUpperCase(),font:p.font,duration:p.duration})
  const dial=e('div',{class:'dial',role:'group','aria-label':'Scene and lens finish'},scene)
  const scale=s('svg',{class:'scale',viewBox:'0 0 1000 240',preserveAspectRatio:'none','aria-hidden':true},dial)
  const arc=x=>16+123*((x-500)/500)**2
  const path='M-520 528Q500 -496 1520 528'
  const rail=s('g',{stroke:'currentColor',fill:'none'},scale)
  s('path',{d:path,'stroke-width':1.25},rail)
  for(let j=-52;j<=52;j++){
    const x=500+j*10,y=arc(x),angle=(x-500)*.052
    const major=j%7===0
    s('path',{d:'M0 0V'+(major?-23:-8),transform:'translate('+x+' '+y+') rotate('+angle+')','stroke-width':major?2.3:1.3,opacity:major?1:.64},rail)
  }
  const pointer=s('path',{d:'M-11 -31H11L0 -3Z',fill:'var(--signal)'},scale)
  const slots=[150,500,850]
  const labels=slots.map((_,i)=>String(p.light?.[i]||meta.defaults.light[i]))
  const options=slots.map((x,i)=>{
    const b=e('button',{type:'button'},dial)
    b.style.left=x/10+'%'
    b.style.top=(arc(x)+19)/2.4+'%'
    daylight(api,b,i)
    e('span',{},b,labels[i])
    api.on(b,'click',()=>choose(i))
    api.on(b,'keydown',ev=>{
      const to={ArrowLeft:(i+2)%3,ArrowRight:(i+1)%3,Home:0,End:2}[ev.key]
      if(to==null)return
      ev.preventDefault();options[to].focus({preventScroll:true});choose(to)
    })
    return b
  })
  let current=-1,x=500,drag=null
  function aim(next){
    x=next
    pointer.setAttribute('transform','translate('+x+' '+arc(x)+') rotate('+((x-500)*.052)+')')
    mark.setAttribute('transform','translate(537 43) rotate('+((x-500)*.16)+')')
  }
  function choose(i,init=false){
    if(i===current)return
    current=i
    scene.style.setProperty('--sky',ground[i])
    scene.style.setProperty('--signal',moods[i])
    options.forEach((b,j)=>b.setAttribute('aria-pressed',j===i))
    if(init){aim(slots[i]);return}
    const from=x
    glass.update(props(i))
    api.tween(590,t=>{
      const f=1-(1-t)**4
      aim(from+(slots[i]-from)*f)
      glass.seek(.5+(i-1)*(.33-.24*f))
    })
    root.dispatchEvent(new CustomEvent('select',{detail:{index:i},bubbles:true,composed:true}))
  }
  function scrub(ev){
    const bounds=dial.getBoundingClientRect()
    const offset=(ev.clientX-bounds.left)/Math.max(1,bounds.width)
    choose(offset<.325?0:offset>.675?2:1)
  }
  api.on(dial,'pointerdown',ev=>{
    if(!ev.isPrimary||ev.button!==0)return
    drag=ev.pointerId;dial.setPointerCapture(drag);scrub(ev)
  })
  api.on(dial,'pointermove',ev=>{if(drag===ev.pointerId)scrub(ev)})
  api.on(dial,'lostpointercapture',()=>{drag=null})
  function stopPan(){api.stop();aim(slots[current])}
  api.on(box,'pointerdown',stopPan)
  api.on(box,'pointermove',ev=>{if(ev.pointerType==='mouse'&&!api.reduced)stopPan()})
  api.on(box,'keydown',()=>{api.stop();aim(slots[current])})
  choose(1,true)
  const seek=t=>{aim(slots[current]);glass.seek(t)}
  return {seek,play(){aim(slots[current]);glass.play()}}
}
