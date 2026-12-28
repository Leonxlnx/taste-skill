export const meta = {
  id:'shared-stanza',title:'Shared stanza',kind:'component',ratio:1.55,
  tags:['document history','writing','collaboration','drafts'],
  use:'Replay a poem edited by two writers. Each miniature keeps the line lengths and authorship of the corresponding draft.',
  interaction:'Scrub the miniature manuscripts or choose one with the arrow keys. Click the poem or press Space on it to replay the writing session.',
  defaults:{
    paper:'#291a33',ink:'#f6e5ff',accent:'#e5fa8a',font:'Newsreader, Georgia, serif',duration:6300,
    authors:['May','Ivo'],lines:['The river','gathers the stars','and keeps them','in its pockets.'],
    edits:[
      [1,0,'At dawn the lake'],[0,1,'folds up its stars'],[1,2,'and tucks them'],[0,3,'under the pier.']
    ]
  }
}

export function mount(root,p,api){
  const first=(p.lines?.length?p.lines:meta.defaults.lines).map(text=>({text:String(text),by:0}))
  const states=[{by:0,line:0,lines:first}]
  for(const [author,index,text] of p.edits||[]){
    if(!first[index])continue
    const lines=states.at(-1).lines.slice()
    const by=Number(!!author)
    lines[index]={by,text:String(text)}
    states.push({by,line:index,lines})
  }
  const last=states.length-1
  const writer=by=>p.authors?.[by]||meta.defaults.authors[by]
  const ink=by=>by?'var(--accent)':'var(--ink)'
  api.css(`
    .history{position:absolute;inset:0;display:grid;grid-template-columns:79% 21%;align-items:center}
    .poem{font-optical-sizing:none;background:none;border:0;text-align:left;padding:0 0 0 7cqw;cursor:pointer;width:100%;letter-spacing:-.043em;font-weight:400;line-height:1.32}
    .poem:focus-visible{outline-offset:-6px}
    .line{display:block;position:relative;white-space:nowrap;width:100%}
    .former{position:absolute;inset:0;pointer-events:none}
    .line>span:not(.pen){display:block}
    .pen{position:absolute;width:2px;height:.91em;top:.08em;background:currentColor;pointer-events:none}
    .signature{position:absolute;top:-.66em;left:0;padding:0 .25em;font:600 min(2.4cqw,3.8cqh)/1.05 'DM Sans',Arial,sans-serif;letter-spacing:-.035em;white-space:nowrap;background:var(--paper)}
    .history .previews{height:88%;display:flex;flex-direction:column;justify-content:space-around;position:relative;cursor:ns-resize;touch-action:pan-x}
    .history .previews:before{content:'';position:absolute;left:0;top:0;height:100%;width:1px;background:var(--ink);opacity:.19}
    .slip{position:relative;flex:1;display:grid;align-content:center;gap:min(.76cqw,1.3cqh);opacity:.38;padding:0 3cqw 0 4cqw}
    .slip i{height:min(.48cqw,.74cqh);display:block}
    .slip:hover{opacity:1!important}
    .tick{width:3px;position:absolute;left:-1px;top:0;background:var(--accent)}
    @container(max-width:450px){.signature{font-size:min(3.2cqw,5cqh)}.pen{width:1px}}
    @container(max-aspect-ratio:1/1){
      .history{grid-template-columns:100%;grid-template-rows:77% 23%}
      .history .previews{width:90%;height:100%;justify-self:center;flex-direction:row;cursor:ew-resize;touch-action:pan-y}
      .history .previews:before{width:100%;height:1px}
      .tick{top:-1px;height:3px;left:0}
      .slip{gap:1.2cqw;padding:0 2cqw}
      .slip i{height:.82cqw}
      .signature{font-size:3.75cqw}
    }
  `)
  const frame=api.el('div',{class:'history'},root)
  const poem=api.el('button',{class:'poem',type:'button',title:'Replay the drafts'},frame)
  const rows=first.map(()=>{
    const row=api.el('span',{class:'line'},poem)
    const former=api.el('span',{class:'former','aria-hidden':true},row)
    const fresh=api.el('span',{},row)
    const text=api.el('span',{},fresh)
    return {row,former,fresh,text}
  })
  const pen=api.el('span',{class:'pen','aria-hidden':true},rows[0].row)
  const signature=api.el('span',{class:'signature'},pen)
  const stack=api.el('div',{class:'previews',role:'slider',tabindex:0,'aria-label':'Manuscript revision','aria-valuemin':1,'aria-valuemax':states.length},frame)
  const tick=api.el('div',{class:'tick'},stack)
  const measures=api.el('span',{'aria-hidden':true},poem)
  Object.assign(measures.style,{position:'absolute',left:'0',top:'0',overflow:'hidden',width:'1px',height:'1px',visibility:'hidden',whiteSpace:'pre',fontSize:'100px',letterSpacing:'-.043em'})
  const lengths=new Map()
  const slips=states.map(({lines})=>{
    const slip=api.el('div',{class:'slip','aria-hidden':true},stack)
    const bars=lines.map(({text,by})=>{
      if(!lengths.has(text))lengths.set(text,api.el('span',{},measures,text))
      const bar=api.el('i',{},slip)
      bar.style.background=ink(by)
      return bar
    })
    return {slip,bars}
  })
  let position=last, active=-1, vertical=true, goal=last
  const widths=new Map()
  function draw(n){
    position=n
    const index=Math.min(last,Math.ceil(n))
    const state=states[index],prior=states[Math.max(0,index-1)]
    const k=1-index+n
    const progress=1-(1-Math.min(1,k*1.45))**3
    if(active!==index){
      const notify=active!==-1
      active=index
      rows.forEach(({text,fresh,former},i)=>{
        former.textContent=prior.lines[i].text
        former.style.color=ink(prior.lines[i].by)
        text.textContent=state.lines[i].text
        fresh.style.color=ink(state.lines[i].by)
      })
      rows[state.line].row.appendChild(pen)
      signature.textContent=writer(state.by)
      if(notify)root.dispatchEvent(new CustomEvent('input',{detail:{index},bubbles:true,composed:true}))
      pen.style.color=ink(state.by)
      stack.setAttribute('aria-valuenow',index+1)
      stack.setAttribute('aria-valuetext','Draft '+(index+1)+' by '+writer(state.by))
      poem.setAttribute('aria-label',state.lines.map(s=>s.text).join(' ')+'. Replay drafts.')
    }
    const extent=(widths.get(state.lines[state.line].text)||0)+.07
    const reveal=extent*progress
    pen.style.left=(extent*progress)+'em'
    rows.forEach(({fresh,former},i)=>{
      const changing=i===state.line&&progress<1
      fresh.style.clipPath=changing?'inset(0 calc(100% - '+reveal+'em) 0 0)':'none'
      former.style.visibility=changing?'visible':'hidden'
      former.style.clipPath=changing?'inset(0 0 0 '+reveal+'em)':'none'
    })
    slips.forEach(({slip},i)=>slip.style.opacity=.32+.68*Math.max(0,1-Math.abs(n-i)))
    const size=100/states.length
    tick.style.height=vertical?size+'%':''
    tick.style.width=vertical?'':size+'%'
    tick.style.transform=(vertical?'translateY(':'translateX(')+100*n+'%)'
  }
  function fit(){
    const w=frame.clientWidth,h=frame.clientHeight
    vertical=w>h
    stack.setAttribute('aria-orientation',vertical?'vertical':'horizontal')
    let largest=1
    lengths.forEach((element,key)=>{
      const measured=element.getBoundingClientRect().width/100
      widths.set(key,measured)
      largest=Math.max(largest,measured)
    })
    poem.style.fontSize=Math.min((vertical?.58:.76)*w/largest,h*(vertical?.78:.6)/(first.length*1.32))+'px'
    slips.forEach(({bars},i)=>bars.forEach((bar,j)=>bar.style.width=100*widths.get(states[i].lines[j].text)/largest+'%'))
    draw(position)
  }
  const clamp=x=>Math.min(last,Math.max(0,x))
  const report=()=>root.dispatchEvent(new CustomEvent('select',{detail:{index:goal},bubbles:true,composed:true}))
  function jump(index){
    const from=position
    goal=clamp(index)
    api.tween(Math.min(800,p.duration*.11),t=>draw(from+(goal-from)*t*t*(3-2*t)))
    report()
  }
  function point(e){
    const r=stack.getBoundingClientRect()
    const fraction=vertical?(e.clientY-r.top)/r.height:(e.clientX-r.left)/r.width
    const next=clamp(Math.floor(fraction*states.length))
    if(next!==goal)jump(next)
  }
  api.on(stack,'pointerdown',e=>{
    if(e.button!==0)return
    stack.setPointerCapture(e.pointerId)
    point(e)
  })
  api.on(stack,'pointermove',e=>{if(stack.hasPointerCapture(e.pointerId))point(e)})
  api.on(frame,'keydown',e=>{
    const next={Home:0,End:last,ArrowRight:goal+1,ArrowDown:goal+1,ArrowLeft:goal-1,ArrowUp:goal-1}[e.key]
    if(next==null)return
    e.preventDefault()
    jump(next)
  })
  function seek(t){goal=Math.round(t*last);draw(t*last)}
  const play=()=>api.tween(p.duration,seek)
  api.on(poem,'click',play)
  api.resize(fit)
  root.ownerDocument.fonts?.ready.then(()=>{if(!api.signal.aborted)fit()})
  return {seek,play}
}
