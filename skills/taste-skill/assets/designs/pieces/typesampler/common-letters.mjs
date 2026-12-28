export const meta = {
  id:'common-letters',title:'Common letters',kind:'text',
  tags:['translation','language switch','exhibition'],
  use:'Carry shared letters across a bilingual title and show the alternate reading underneath.',
  interaction:'Tap the title or press Enter to translate. Left and right select the two readings.',
  ratio:2,
  defaults:{text:'Jardin',alternate:'Garden',paper:'#113e31',ink:'#f3f5cb',accent:'#ffb599',font:'Newsreader, Georgia, serif',duration:1240}
}

export function mount(root,p,api) {
  const versions=[p.text,p.alternate].map((s,i)=>String(s||'').trim()||(i?meta.defaults.alternate:meta.defaults.text))
  const segment=typeof Intl.Segmenter==='function'?new Intl.Segmenter():null
  function pieces(s) {
    const parts=segment?[...segment.segment(s)].map(g=>g.segment):[...s]
    const step=Math.ceil(parts.length/60),out=[]
    for(let i=0;i<parts.length;i+=step)out.push(parts.slice(i,i+step).join(''))
    return out
  }
  const [a,b]=versions.map(pieces)
  // Trace the longest ordered run of letters that can stay on the page.
  const table=Array.from({length:a.length+1},()=>new Uint8Array(b.length+1))
  for(let i=a.length-1;i>=0;i--)for(let j=b.length-1;j>=0;j--)
    table[i][j]=a[i]===b[j]?1+table[i+1][j+1]:Math.max(table[i+1][j],table[i][j+1])
  const matches=new Map(),claimed=new Set()
  for(let i=0,j=0;i<a.length&&j<b.length;){
    if(a[i]===b[j]){matches.set(i,j);claimed.add(j);i++;j++}
    else if(table[i+1][j]>table[i][j+1])i++
    else j++
  }
  api.css(`
    .garden{position:absolute;inset:0;width:100%;height:100%;padding:0;border:0;background:none;cursor:pointer;touch-action:manipulation}
    .garden:focus-visible{outline-offset:-6px}
    svg{display:block;width:100%;height:100%}
    text{font-family:var(--font);font-weight:430;fill:var(--ink);font-optical-sizing:none}
    .change{fill:var(--accent)}
    .under{text-anchor:middle;fill:var(--accent);font-style:italic;letter-spacing:-.025em}
    .exchange{fill:none;stroke:var(--accent);stroke-width:3.1;stroke-linecap:round;stroke-linejoin:round}
  `)
  const button=api.el('button',{class:'garden',type:'button'},root)
  const svg=api.svg('svg',{'aria-hidden':true},button)
  const glyph=(str,cl)=>api.svg('text',{class:cl},svg,str)
  const before=a.map((c,i)=>glyph(c,matches.has(i)?'common':'change'))
  const after=b.map((c,i)=>claimed.has(i)?null:glyph(c,'change'))
  const switcher=api.svg('g',{},svg)
  const arrows=[1,-1].map(s=>api.svg('path',{class:'exchange',d:'M -32 -8 H 31 L 18 -20',transform:'scale('+s+')'},switcher))
  const option=api.svg('text',{class:'under',lengthAdjust:'spacingAndGlyphs'},switcher,versions[1])
  const meter=root.ownerDocument.createElement('canvas').getContext('2d')
  let H=500,progress=0,goal=0,columns
  function prepare(){
    meter.font='430 100px '+p.font
    meter.fontKerning='normal'
    const raw=[a,b].map(parts=>{
      const xs=[]
      let line=''
      for(let i=0;i<parts.length;i++){
        line+=parts[i]
        xs.push(meter.measureText(line).width-meter.measureText(parts[i]).width-3.9*i)
      }
      return {xs,length:Math.max(1,meter.measureText(line).width-3.9*(parts.length-1))}
    })
    columns=raw.map(({xs,length})=>{
      const fs=Math.min(H*.614,82600/length)
      return {fs,x:xs.map(q=>500+(q-length*.5)*fs/100)}
    })
    draw(progress)
  }
  const ease=t=>{t=Math.min(1,Math.max(0,t));return t*t*(3-2*t)}
  const mix=(a,b,t)=>a+(b-a)*t
  function draw(t) {
    progress=t
    if(!columns)return
    const [left,right]=columns
    const common=ease((t-.18)/.63)
    function place(node,x,size,offset=0,opacity=1){
      node.setAttribute('font-size',size)
      node.setAttribute('x',x)
      node.setAttribute('y',H*.361+size*.306+offset)
      node.setAttribute('opacity',opacity)
    }
    before.forEach((g,i)=>{
      if(matches.has(i)){
        const j=matches.get(i)
        place(g,mix(left.x[i],right.x[j],common),mix(left.fs,right.fs,common))
      } else {
        const depart=ease((t-.31*i/a.length)/.43)
        place(g,left.x[i],left.fs,H*depart*.263,1-depart)
      }
    })
    after.forEach((g,i)=>{
      if(!g)return
      const arrive=ease((t-.268-.30*i/b.length)/.432)
      place(g,right.x[i],right.fs,-H*(1-arrive)*.219,arrive)
    })
    const idx=+(t<.5),swap=Math.cos(t*Math.PI)
    const size=Math.min(H*.135,75)
    const w=Math.min(680,versions[idx].length*size*.434)
    const scale=size/68
    switcher.setAttribute('transform','translate('+(500-w*.5-7*scale)+' '+H*.811+')')
    arrows.forEach((arrow,i)=>{
      const sign=i===0?1:-1
      arrow.setAttribute('transform','translate('+((-18+23*sign*Math.sin(t*Math.PI))*scale)+' 0) scale('+(sign*scale)+')')
    })
    option.textContent=versions[idx]
    option.setAttribute('x',w/2+42*scale)
    option.setAttribute('y',size*.339)
    option.setAttribute('font-size',size)
    option.setAttribute('textLength',w)
    option.setAttribute('opacity',Math.min(1,Math.abs(swap)*2.1))
    button.setAttribute('aria-label',versions[1-idx]+'. Switch to '+versions[idx])
  }
  api.resize((w,h)=>{H=Math.min(602,Math.max(300,1000*h/(w||1)));svg.setAttribute('viewBox','0 0 1000 '+H);prepare()})
  root.ownerDocument.fonts?.ready.then(()=>{if(!api.signal.aborted)prepare()})
  function choose(index){
    const from=progress
    goal=index
    api.tween(p.duration*Math.abs(goal-from),t=>draw(mix(from,goal,t)))
    root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))
  }
  api.on(button,'click',()=>choose(1-goal))
  api.on(button,'keydown',e=>{
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
      e.preventDefault()
      choose(+(e.key==='ArrowRight'))
    }
  })
  return {seek(t){goal=Math.round(t);draw(t)},play(){goal=1;api.tween(p.duration,draw)}}
}
