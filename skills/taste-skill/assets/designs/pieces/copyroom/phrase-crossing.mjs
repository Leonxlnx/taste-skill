export const meta = {
  id:'phrase-crossing', title:'Phrase crossing', kind:'component', ratio:1.75,
  tags:['localization','translation','alignment','syntax'],
  use:'Trace each part of a translated sentence to its source, even when adjectives change places.',
  interaction:'Choose any word or strand. The arrow keys follow the word order of the focused sentence.',
  defaults:{
    paper:'#eceefc',ink:'#16285d',accent:'#d53415',font:'Newsreader, Georgia, serif',duration:5100,
    languages:['en','fr'], pairs:[['Two','Deux'],['red','rouges'],['sails','voiles'],['cross','traversent'],['the','la'],['blue','bleue.'],['sea.','mer']],
    order:[0,2,1,3,4,6,5], selected:1
  }
}

export function mount(root,p,api){
  const pairs = Array.isArray(p.pairs) && p.pairs.length ? p.pairs : meta.defaults.pairs
  const indices = pairs.map((_,i)=>i)
  const order = Array.from(new Set([...(Array.isArray(p.order) ? p.order : []),...indices])).filter(i=>indices.includes(i))
  const initial = Math.min(indices.length-1,Math.max(0,Math.round(Number(p.selected)||0)))
  api.css(`
    .weave{position:absolute;inset:0;isolation:isolate}
    .verse{position:absolute;width:91%;left:4.5%;display:flex;align-items:center;justify-content:space-between;gap:.22em;white-space:nowrap;transform:translateY(-46%);line-height:1}
    .verse:first-of-type{top:12%}.verse:last-of-type{top:88%}
    button{flex:none;background:none;border:0;padding:0;letter-spacing:-.04em;cursor:pointer;line-height:1.25}
    button[aria-pressed=true]{color:var(--accent)}
    button:hover{text-decoration:underline;text-decoration-thickness:.035em;text-underline-offset:.1em}
    .threads{position:absolute;inset:20% 0;width:100%;height:60%;overflow:visible}
    .threads g{cursor:pointer}
    .threads .filament{fill:none;stroke:currentColor;pointer-events:none;vector-effect:non-scaling-stroke}
    .threads .fabric{stroke-width:4;stroke:var(--paper);fill:var(--paper)}
    .threads .cap{fill:currentColor;pointer-events:none}
    .threads g:hover .fabric{fill:color-mix(in srgb,var(--accent) 15%,var(--paper))}
  `)
  const stage = api.el('div',{class:'weave'},root)
  const loom = api.svg('svg',{class:'threads',viewBox:'0 0 1000 500',preserveAspectRatio:'none','aria-hidden':true},stage)
  const strands = indices.map(i=>{
    const g=api.svg('g',{},loom)
    const fabric=api.svg('path',{class:'fabric'},g)
    const thread=api.svg('path',{class:'filament'},g)
    const cap=api.svg('path',{class:'cap'},g)
    api.on(g,'click',()=>pick(i))
    return {g,fabric,thread,cap}
  })
  const verses = [indices,order].map((sequence,row)=>{
    const line=api.el('div',{class:'verse',lang:p.languages?.[row]},stage)
    const words=[]
    sequence.forEach((i,j)=>{
      const word=words[i]=api.el('button',{type:'button', 'aria-label':pairs[i][row]+' — '+pairs[i][1-row]},line,pairs[i][row])
      api.on(word,'click',()=>pick(i))
      api.on(word,'keydown',event=>{
        const dir=({ArrowRight:1,ArrowLeft:-1})[event.key]
        const across=['ArrowUp','ArrowDown'].includes(event.key)
        if (!dir && !across) return
        event.preventDefault()
        const next=across ? i : sequence[(j+dir+indices.length)%indices.length]
        verses[across ? 1-row : row].words[next].focus()
        pick(next)
      })
    })
    return {line,words}
  })
  function shape(){
    const area=stage.getBoundingClientRect()
    if(!area.width || !area.height) return
    const scale=1000/area.width
    for (const {line,words} of verses) {
      line.style.fontSize='100px'
      const width=words.reduce((sum,w)=>sum+w.getBoundingClientRect().width,0)+22*(words.length-1)
      line.style.fontSize=Math.min(area.height*.127,area.width*.075,area.width*90/Math.max(1,width))+'px'
    }
    function endpoints(word){
      const r=word.getBoundingClientRect()
      const left=(r.left-area.left)*scale, w=r.width*scale
      return t=>left+w*(.02+.96*t)
    }
    strands.forEach(({fabric,thread,cap},i)=>{
      const a=endpoints(verses[0].words[i]),b=endpoints(verses[1].words[i])
      const count=Math.max(9,Math.ceil(((a(1)-a(0))+(b(1)-b(0)))/9))
      const lean=(i%2?1:-1)*Math.min(31,a(0)*.62,1000-a(1),b(0),1000-b(1))
      const path=(x,y)=>'M'+x+' 0C'+(x+lean)+' 224 '+(y-lean)+' 276 '+y+' 500'
      fabric.setAttribute('d',path(a(0),b(0))+'H'+b(1)+'C'+(b(1)-lean)+' 276 '+(a(1)+lean)+' 224 '+a(1)+' 0Z')
      thread.setAttribute('d',Array.from({length:count},(_,j)=>path(a(j/(count-1)),b(j/(count-1)))).join(''))
      cap.setAttribute('d','M'+a(0)+' -4H'+a(1)+'V3H'+a(0)+'ZM'+b(0)+' 497H'+b(1)+'V504H'+b(0)+'Z')
    })
  }
  let active=-1
  function highlight(index,k){
    if(index!==active){
      active=index
      for(const row of verses) row.words.forEach((w,i)=>w.setAttribute('aria-pressed',String(i===index)))
      loom.appendChild(strands[index].g)
    }
    strands.forEach(({g,thread},i)=>{
      g.style.color=i===index?'var(--accent)':'var(--ink)'
      thread.style.opacity=i===index ? .73+.27*k : .63
      thread.style.strokeWidth=(i===index? .23+.16*k : .115)+'cqw'
    })
  }
  function pick(index){
    const changed=index!==active
    api.tween(Math.min(520,p.duration),t=>highlight(index,1-Math.pow(1-t,3)))
    if(changed)root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))
  }
  function seek(t){
    const pos=t*(indices.length-1)
    const index=(initial+Math.round(pos))%indices.length
    // Restore the same stacking order even during a backwards scrub.
    if(index!==active) for(const {g} of strands)loom.appendChild(g)
    highlight(index,Math.pow(Math.cos(pos*Math.PI),2))
  }
  api.resize(shape)
  root.ownerDocument.fonts?.ready.then(()=>{if(!api.signal.aborted)shape()})
  highlight(initial,1)
  return {seek,play:()=>api.tween(p.duration,seek)}
}
