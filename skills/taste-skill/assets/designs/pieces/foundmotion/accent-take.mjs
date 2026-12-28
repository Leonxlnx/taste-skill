export const meta={
  id:'accent-take',title:'Accent take',kind:'component',ratio:1.88,
  tags:['cutting','music video','score','portrait','timing'],
  use:'Cut a silent phrase from portrait stills. The width of each shot records its beat count. The playing shot swells into the foreground.',
  interaction:'Drag vertically to edit beats, or horizontally when shots are stacked. Tap to audition from that shot. Use left and right to select, up and down to edit, and Space to play.',
  defaults:{paper:'#150f13',ink:'#ece6e3',accent:'#ff3046',images:['@fashion/1','@fashion/9','@fashion/4','@fashion/2','@fashion/0'],
    duration:5200,beats:[2,1,4,2,3]}
}
export function mount(root,p,api){
  api.css(`
    .phrase{height:100%;display:flex;align-items:center;gap:.32cqmin;user-select:none;touch-action:pan-x}
    .shot{position:relative;flex:0 1 auto;padding:0;border:none;background:none;cursor:ns-resize;height:80%;min-width:0}
    .shot:focus-visible{outline:2px solid var(--ink);outline-offset:1px;z-index:2}
    .rush{position:absolute;inset:0;overflow:hidden;background:var(--paper)}
    img{position:absolute;width:100%;height:100%;inset:0;object-fit:cover;pointer-events:none}
    .ticks{display:flex;justify-content:center;position:absolute;gap:.68cqmin;inset:auto 0 -3cqmin;height:1.5cqmin}
    .tick{width:max(1px,.27cqmin);height:100%;background:var(--ink);opacity:.56}
    .beat{position:absolute;left:0;bottom:0;height:max(2px,.58cqmin);background:var(--accent);transform-origin:left center;width:100%}
    .shot[aria-pressed=true] .tick{background:var(--accent);opacity:1}
    @container (aspect-ratio < 4/5){
      .phrase{flex-direction:column;justify-content:center;align-items:center;touch-action:pan-y}
      .shot{width:80%;height:auto;min-height:0;cursor:ew-resize}
      .ticks{inset:0 -3cqmin 0 auto;flex-direction:column;width:1.5cqmin;height:auto}
      .tick{height:max(1px,.27cqmin);width:100%}
    }
  `)
  const clamp=(n,l=0,h=1)=>Math.min(h,Math.max(l,n))
  const roll=api.el('div',{class:'phrase',role:'group','aria-label':'Picture sequence. Arrows select shots and set their beat counts. Space plays.'},root)
  const src=p.images||[],n=clamp(src.length,3,8)
  const beats=Array.from({length:n},(_,i)=>clamp(Math.round(+p.beats?.[i])||2,1,6))
  let chosen=Math.floor(n/2),vertical=false,phase=.23,levels=beats.map((_,i)=>+(i===chosen))
  const clips=beats.map((value,i)=>{
    const button=api.el('button',{type:'button',class:'shot'},roll)
    const source=api.el('div',{class:'rush'},button)
    const img=api.el('img',{src:src[i%src.length],alt:'',draggable:false},source)
    img.style.objectPosition=['50% 34%','50% 38%','51% 33%','50% 37%','50% 41%'][i%5]
    const line=api.el('div',{class:'beat'},source)
    const ticks=api.el('div',{class:'ticks','aria-hidden':'true'},button)
    for(let b=0;b<6;b++)api.el('i',{class:'tick'},ticks)
    api.on(button,'keydown',e=>key(e,i))
    api.on(button,'click',e=>{if(e.detail===0)audition(i)})
    api.on(button,'pointerdown',e=>edit(e,i))
    return {button,img,line,ticks}
  })
  function render(){
    const total=beats.reduce((a,b)=>a+b,0)
    clips.forEach(({button,img,line,ticks},i)=>{
      const strength=levels[i]
      const extent=.47*strength+.53*(.57*beats[i]/total+.43/n)
      const cross=53+beats[i]*4+strength*(36-beats[i]*4)
      button.style.width=vertical?cross+'%':extent*100+'%'
      button.style.height=vertical?extent*100+'%':cross+'%'
      button.setAttribute('aria-label','Shot '+(i+1)+', '+beats[i]+(beats[i]===1?' beat':' beats'))
      button.setAttribute('aria-pressed',String(i===chosen))
      img.style.transform='scale('+(1.025+(1-strength)*.29+strength*phase*.12+(src.length===1?i*.23:0))+')'
      img.style.opacity=.61+.39*strength
      img.style.filter='saturate('+(.33+strength*.67)+')'
      line.style.transform='scaleX('+(i===chosen?phase:0)+')'
      Array.from(ticks.children).forEach((mark,j)=>{mark.style.display=j<beats[i]?'block':'none'})
    })
  }
  function select(index){
    if(index===chosen)return
    chosen=index
    root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))
  }
  function seek(t,start=0){
    let elapsed=t*beats.reduce((a,b)=>a+b,0),i=start
    for(let k=1;k<n&&elapsed>=beats[i];k++){
      elapsed-=beats[i];i=(i+1)%n
    }
    const atEnd=i===(start+n-1)%n
    phase=clamp(elapsed/beats[i])
    const q=atEnd?0:clamp((elapsed-beats[i]+.37)/.37)
    const mix=q*q*(3-2*q)
    levels=beats.map((_,j)=>j===i?1-mix:j===(i+1)%n?mix:0)
    select(mix>.5?(i+1)%n:i)
    render()
  }
  function audition(i){
    if(api.reduced)focus(i)
    else api.tween(p.duration,t=>seek(t,i))
  }
  function focus(i){
    const from=levels
    select(i);phase=0
    api.tween(310,t=>{
      levels=from.map((v,j)=>v+(+(i===j)-v)*(1-(1-t)**3))
      render()
    })
  }
  function key(e,i){
    if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown',' '].includes(e.key))return
    e.preventDefault();api.stop()
    if(e.key===' ')return audition(i)
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
      i=(i+n+(e.key==='ArrowLeft'?-1:1))%n
      clips[i].button.focus({preventScroll:true})
    }else update(i,beats[i]+(e.key==='ArrowUp'?1:-1))
    focus(i)
  }
  function update(i,value){
    const b=clamp(value,1,6)
    if(b===beats[i])return
    beats[i]=b
    render()
    roll.dispatchEvent(new CustomEvent('timingchange',{detail:{beats:[...beats]},bubbles:true,composed:true}))
  }
  let drag
  function edit(e,i){
    if(e.button!==0||drag)return
    api.stop()
    drag={id:e.pointerId,i,b:beats[i],pos:vertical?e.clientX:-e.clientY,size:vertical?roll.clientWidth:roll.clientHeight,changed:false}
    clips[i].button.setPointerCapture(e.pointerId)
  }
  api.on(roll,'pointermove',e=>{
    if(drag?.id!==e.pointerId)return
    const d=(vertical?e.clientX:-e.clientY)-drag.pos
    if(Math.abs(d)<4&&!drag.changed)return
    drag.changed=true
    update(drag.i,drag.b+Math.round(d/Math.max(14,.074*drag.size)))
  })
  api.on(roll,'pointerup',e=>{
    if(drag?.id!==e.pointerId)return
    const {i,changed}=drag;drag=null
    if(changed)focus(i)
    else audition(i)
  })
  api.on(roll,'lostpointercapture',e=>{if(drag?.id===e.pointerId)drag=null})
  api.resize((w,h)=>{vertical=w<h*.8;render()})
  return {seek,play:()=>audition(0)}
}
