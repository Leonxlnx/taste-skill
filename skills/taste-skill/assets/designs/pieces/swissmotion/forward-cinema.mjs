export const meta={
  id:'forward-cinema',title:'Forward cinema',kind:'component',ratio:1.55,
  tags:['cinema','sports','monogram','playback'],
  use:'Play a short sequence of stills behind the paired F of an action film festival.',
  interaction:'Press the monogram to start or pause the reel. Left and right step between cuts.',
  defaults:{paper:'#17161b',ink:'#fcf9e9',accent:'#f73423',font:'Archivo, Arial, sans-serif',title:'Frame Forward',images:['@motion/0','@motion/4','@motion/8','@motion/3','@motion/1','@motion/5'],duration:5100}
}

export function mount(root,p,api) {
  api.css(`
    .cinema{position:absolute;inset:0;width:100%;height:100%;border:0;background:none;color:var(--ink);padding:0;cursor:pointer;overflow:hidden}
    .cinema:focus-visible{outline-offset:-5px}
    .cinema img,.wash{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;pointer-events:none}
    .cinema img{filter:grayscale(1) contrast(1.16)}
    .wash{background:var(--accent);mix-blend-mode:multiply}
    .lockup{position:absolute;top:50%;left:50%;width:min(90cqw,129cqh);transform-origin:50% 50%}
    .lockup svg{display:block;width:100%;overflow:visible}
    .lockup span{display:block;font-weight:800;letter-spacing:-.071em;line-height:1.05;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-align:center;padding:1% 0}
    .cinema:focus-visible::after{content:'';position:absolute;inset:4px;border:2px solid currentColor}
  `)
  const btn=api.el('button',{type:'button',class:'cinema'},root)
  const images=(p.images||[]).map(src=>api.el('img',{src,alt:'',draggable:'false'},btn))
  const wash=api.el('div',{class:'wash'},btn)
  const lock=api.el('div',{class:'lockup'},btn)
  const icon=api.svg('svg',{viewBox:'0 0 640 342','aria-hidden':'true'},lock)
  const halves=[0,1].map(()=>api.svg('path',{fill:'currentColor'},icon))
  const cue=api.svg('path',{d:'M511 246L595 294L511 342Z',fill:'currentColor'},icon)
  const copy=api.el('span',{},lock,p.title)
  copy.style.fontSize=`min(${Math.min(11.9,156/Math.max(1,String(p.title).length))}cqw,${Math.min(17,223/Math.max(1,String(p.title).length))}cqh)`
  // Slab terminals cut back to the stems. The stems become the two pause bars.
  const shape=[[68,0],[342,0],[322,102],[178,102],[171,137],[312,137],[292,237],[151,237],[130,342],[0,342]]
  const limit=x=>Math.max(0,Math.min(1,x))
  const ease=x=>{const t=limit(x);return t*t*(3-2*t)}
  let pos=0,active=false,current=-1
  function state(on) {
    active=on
    btn.setAttribute('aria-label',(on?'Pause ':pos>0&&pos<1?'Resume ':'Play ')+p.title)
  }
  function draw(t) {
    pos=t
    const n=Math.max(images.length,1),beat=t*n,shot=Math.min(Math.floor(beat),n-1)
    if(current!==shot){
      current=shot
      images.forEach((img,i)=>{img.style.visibility=i===shot?'visible':'hidden';img.style.transform='';img.style.filter=''})
    }
    const open=ease(t*7)*ease((1-t)*7)
    if(images[shot]){
      const phase=beat-shot
      images[shot].style.transform=`scale(${1.025+.15*phase}) translateX(${(shot%2?-1:1)*phase*2}%)`
      images[shot].style.filter=`grayscale(${1-open}) contrast(1.16) brightness(${1-.08*open})`
    }
    cue.style.opacity=String(1-ease(open*2))
    wash.style.opacity=String(1-.84*open)
    halves.forEach((path,j)=>{
      const fold=ease((open-j*.1)/.9)
      const points=shape.map(([x,y],i)=>{
        const left=i===0||i===9
        const u=(x+j*298)*(1-fold)+fold*((j?365:149)+(left?0:126))
        return [u,y]
      })
      path.setAttribute('d','M'+points.map(pair=>pair.join(' ')).join('L')+'Z')
    })
    lock.style.transform=`translate(-50%,calc(-50% + ${34*open}cqh)) scale(${1-.77*open})`
    copy.style.opacity=String(1-open)
  }
  function run(from){
    state(true)
    api.tween((1-from)*p.duration,t=>{
      draw(from+(1-from)*t)
      if(t===1)state(false)
    })
  }
  function pause(){
    api.stop()
    state(false)
    if(pos>0&&pos<1){
      // A paused frame retains a visible playback cue even if the host stops the tween.
      cue.style.opacity='0'
      halves[0].setAttribute('d','M175 0L490 171L175 342Z')
      halves[1].setAttribute('d','M0 0Z')
    }
  }
  api.on(btn,'click',()=>{
    if(api.reduced){
      const n=Math.max(images.length,1)
      draw(((current+1)%n+.5)/n)
      pause()
    }else if(active)pause()
    else run(pos>=1?0:pos)
  })
  api.on(btn,'keydown',e=>{
    if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return
    e.preventDefault()
    const n=Math.max(1,images.length)
    const t=e.key==='Home'?0:e.key==='End'?1:limit((current+(e.key==='ArrowRight'?1:-1)+.5)/n)
    draw(t);pause()
  })
  function seek(t){draw(t);state(false)}
  seek(0)
  return {seek,play:()=>run(0)}
}
