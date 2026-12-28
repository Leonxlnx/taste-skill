export const meta = {
  id:'longest-day-june', title:'The longest day of June', kind:'component',
  tags:['editorial','collage','photography','typography'],
  use:'Let a collection of photographs interrupt a four-line book title.',
  interaction:'Pull sideways or tap to part the prints. Use the arrow keys to uncover the words or bring the prints back.',
  ratio:1.64,
  defaults:{
    paper:'#F9F8F4',ink:'#16130F',accent:'#903D2B',font:'"Instrument Serif", Georgia, serif',
    lines:['THOSE','AFTERNOONS','IN LATE','JUNE'],
    images:['@people/1','@people/2','@coast/5','@garden/2','@city/2','@people/3','@garden/0'],
    // Each print has a centre and size as percentages of the stage.
    placement:[[53.5,44,30,35],[32.6,69.3,18.3,20],[18.5,62,13.2,16],[74.9,63.4,15,20],
      [79.7,21.6,9,10.8],[11.4,85.6,9.2,11.3],[89.6,12.8,4.7,6]],
    duration:930
  }
}

export function mount(root,p,api){
  api.css(`
    .june {position:absolute;inset:0;display:block;padding:0;width:100%;height:100%;
      background:var(--paper);color:var(--ink);border:0;overflow:hidden;cursor:grab;
      touch-action:pan-y;user-select:none;-webkit-tap-highlight-color:transparent}
    .june:focus-visible {outline:.55cqmin solid var(--accent);outline-offset:-.9cqmin}
    .june:active {cursor:grabbing}
    .june .line {width:max-content;position:absolute;left:50%;font:400 100px/1 var(--font);
      white-space:pre;letter-spacing:-.04em;transform-origin:center}
    .june img {position:absolute;display:block;object-fit:cover;pointer-events:none;
      background:color-mix(in srgb,var(--accent) 18%,var(--paper));max-width:none}
  `)
  const lines=meta.defaults.lines.map((s,i)=>String(p.lines?.[i]??s))
  const stage=api.el('button',{class:'june',type:'button','aria-label':lines.join(' ')+'. Part photographs','aria-pressed':false},root)
  const words=lines.map((s,i)=>{
    const word=api.el('span',{class:'line','aria-hidden':true},stage,s)
    word.style.top=(15.4+22.9*i)+'%'
    return word
  })
  // Centers, dimensions, resting depth, then the open composition.
  const targets=[
    [3,92,41,14.4,29],[5,9.2,68,14.9,18.3],[4,4.1,46,9.5,12],
    [4,88,68.5,13,16.3],[1,76.8,12.8,10,12],[1,23.8,85.6,9.2,11.3],[2,95,9.8,6,7.7]
  ]
  const positions=targets.map((target,i)=>{
    const start=meta.defaults.placement[i].map((val,k)=>{
      const x=p.placement?.[i]?.[k]
      return Number.isFinite(x)?x:val
    })
    return [...start,...target]
  })
  const photos=positions.map((c,i)=>{
    const img=api.el('img',{src:p.images?.[i%p.images.length]||null,alt:'',draggable:false},stage)
    img.style.zIndex=String(c[4])
    img.style.objectPosition=i===0?'50% 40%':'50% 50%'
    return img
  })
  let t=0,w=1,h=1,sizes=[]
  const clamp=x=>Math.max(0,Math.min(1,x))
  const ease=x=>x*x*(3-2*x)
  function draw(){
    const q=ease(t)
    words.forEach((word,i)=>{
      const max=[.57,.84,.64,.48][i]
      const limit=[.49,.665,.57,.405][i]
      const factor=Math.min(1,Math.max(.75,w/h))
      const sw=(max+(limit-max)*q)*w/Math.max(1,sizes[i])
      const sy=Math.min(h*.249/100*factor,sw*1.52)
      const sx=Math.min(sw,sy*1.26)
      word.style.transform='translate(-50%,-50%) scale('+sx+','+sy+')'
    })
    words[1].style.color='color-mix(in srgb, var(--accent) '+(q*100)+'%, var(--ink))'
    positions.forEach((c,i)=>{
      const a=ease(clamp((t-(i%3)*.035)/.93))
      const blend=k=>c[k]+(c[k+5]-c[k])*a
      const arc=Math.sin(a*Math.PI)*(i%2===0?-1:1)
      const x=blend(0),y=blend(1)+arc*(i===0?6.5:2.2)
      const width=blend(2),height=Math.min(blend(3),width*(w/h)*1.8)
      const style=photos[i].style
      style.left=(x-width*.5)+'%';style.top=(y-height*.5)+'%'
      style.width=width+'%';style.height=height+'%'
    })
    stage.setAttribute('aria-pressed',String(t>=.5))
  }
  function measure(){
    sizes=words.map(word=>word.offsetWidth)
    draw()
  }
  api.resize((width,height)=>{w=Math.max(1,width);h=Math.max(1,height);measure()})
  root.ownerDocument.fonts?.ready.then(()=>{if(!api.signal.aborted)measure()})
  function seek(x){t=clamp(x);draw()}
  function move(end){
    const start=t
    api.tween(Math.max(1,p.duration*Math.abs(end-start)),v=>seek(start+(end-start)*v))
  }
  let pull=null,ignore=false
  api.on(stage,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop();pull={x:e.clientX,from:t,id:e.pointerId};ignore=false
    stage.setPointerCapture(e.pointerId)
  })
  api.on(stage,'pointermove',e=>{
    if(pull?.id!==e.pointerId)return
    const dx=Math.abs(e.clientX-pull.x)
    if(dx<4&&!ignore)return
    ignore=true
    seek(pull.from+(pull.from>=.5?-1:1)*dx/(w*.34))
  })
  function end(e){
    if(pull?.id!==e.pointerId)return
    pull=null
    if(ignore||e.type==='pointercancel')move(t>=.5?1:0)
  }
  api.on(stage,'pointerup',end)
  api.on(stage,'pointercancel',end)
  api.on(stage,'click',e=>{if(!ignore||!e.detail)move(t>=.5?0:1);ignore=false})
  api.on(stage,'keydown',e=>{
    if(!['ArrowLeft','ArrowRight','Escape'].includes(e.key))return
    e.preventDefault();move(e.key==='ArrowRight'?1:0)
  })
  return {seek,play:()=>move(t>=.5?0:1)}
}
