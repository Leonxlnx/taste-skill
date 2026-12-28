export const meta={
  id:'letter-catch',title:'Letter catch',kind:'component',ratio:1.55,
  tags:['language','frequency','typography','poetry'],
  use:'Collect every occurrence of a letter in a short text. The denominator counts letters only, ignoring punctuation, spaces and case.',
  interaction:'Press any letter or type it on the keyboard. Arrow keys move through the distinct letters in order of appearance.',
  defaults:{paper:'#211821',ink:'#f9ebe9',accent:'#ff7ba0',font:'Space Mono, monospace',duration:5100,
    text:'Let the river\nkeep its name.\nLet the bridge\ncarry ours.',letter:'e',label:'letters'}
}
export function mount(root,p,api){
  const copy=String(p.text??'').normalize('NFC')
  const letter=c=>/^\p{L}$/u.test(c)?c.toLowerCase():''
  const all=Array.from(copy,letter).filter(Boolean)
  const keys=[...new Set(all)],n=keys.length
  const favorite=Math.max(0,keys.indexOf(String(p.letter||'').toLowerCase()))
  api.css(`
    .catch{position:absolute;inset:0;outline-offset:-5px;user-select:none;touch-action:manipulation}
    .catch svg{display:block;width:100%;height:100%;overflow:hidden}
    .glyph{cursor:pointer;pointer-events:all}
    .glyph:hover{fill:var(--accent);text-decoration:underline}
    .tally{position:absolute;bottom:6%;right:5.25%;line-height:1;text-align:right;font-size:min(6.6cqw,10cqh);letter-spacing:-.08em;color:var(--accent);pointer-events:none}
    .tally span{display:block;font:400 min(2.4cqw,3.8cqh)/1.2 'DM Sans',sans-serif;letter-spacing:-.015em;color:var(--ink);margin-top:.34em;max-width:38cqw;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
    @container(aspect-ratio < 1){.tally{bottom:9%;font-size:7.7cqw}.tally span{font-size:3.7cqw}}
  `)
  const stage=api.el('div',{class:'catch',role:n?'slider':'img',tabindex:n?0:null,'aria-label':copy||'Letter count','aria-valuemin':n?1:null,'aria-valuemax':n||null},root)
  const s=api.svg,svg=s('svg',{'aria-hidden':true},stage)
  const strands=s('g',{stroke:p.accent,'stroke-width':.85,fill:'none','pointer-events':'none'},svg)
  const text=s('g',{fill:p.ink,'text-anchor':'middle'},svg)
  const moving=s('g',{fill:p.accent,'text-anchor':'middle','pointer-events':'none'},svg)
  const tally=api.el('div',{class:'tally','aria-hidden':true},stage)
  const figure=api.el('div',{},tally)
  api.el('span',{},tally,p.label)
  let width=0,height=0,active=favorite,progress=1,glyphs=[],marks=[]
  function prepare(index){
    active=index
    const key=keys[index]
    moving.replaceChildren();strands.replaceChildren()
    const sources=glyphs.filter(g=>g.key&&g.key===key)
    const size=Math.min(height*.084,width*.095,width*.49/(Math.max(1,sources.length)*.64))
    glyphs.forEach(({node,key:k})=>node.setAttribute('fill',k===key?p.accent:p.ink))
    marks=sources.map(({x,y,em},i)=>{
      const tx=width*.06+(i+.5)*size*.64,ty=height*.888
      const sx=x,sy=y-.17*em
      const cx=x+(tx-x)*.12,cy=height*(.73+.025*(i%3))
      const trail=s('path',{d:`M${sx} ${sy}Q${cx} ${cy} ${tx} ${ty}`,pathLength:1},strands)
      const g=s('text',{'font-size':size},moving,key)
      return {sx,sy,tx,ty,cx,cy,trail,g}
    })
    figure.textContent=marks.length+' / '+all.length
    if(n){
      stage.setAttribute('aria-valuenow',index+1)
      stage.setAttribute('aria-valuetext',`${key}, ${marks.length} of ${all.length} ${p.label}`)
    }
  }
  function draw(index,t){
    if(index!==active)prepare(index)
    progress=t
    marks.forEach(({sx,sy,tx,ty,cx,cy,trail,g},i)=>{
      const at=Math.min(1,Math.max(0,(t-.28*i/Math.max(1,marks.length-1))/.72))
      const f=1-(1-at)**2,k=1-f
      const x=k*k*sx+2*f*k*cx+f*f*tx,y=k*k*sy+2*f*k*cy+f*f*ty
      g.setAttribute('transform',`translate(${x} ${y}) scale(${.33+.67*Math.min(1,f*3)})`)
      g.setAttribute('opacity',Math.min(1,f*5))
      trail.setAttribute('stroke-dasharray',f+' 1')
      trail.setAttribute('opacity',.23+Math.sin(f*Math.PI)*.44)
    })
  }
  function layout(w,h){
    width=Math.max(1,w);height=Math.max(1,h)
    svg.setAttribute('viewBox',`0 0 ${width} ${height}`)
    text.replaceChildren();glyphs=[]
    const lines=[]
    const columns=Math.max(8,Math.min(34,Math.round(11.9*Math.sqrt(width/height)+1.2)))
    for(const paragraph of copy.split(/\r?\n/)){
      let line=[]
      for(const token of paragraph.trim().split(/\s+/)){
        const word=Array.from(token)
        if(line.length&&line.length+1+word.length>columns){lines.push(line);line=[]}
        if(line.length)line.push(' ')
        while(word.length>columns)lines.push(word.splice(0,columns))
        line.push(...word)
      }
      lines.push(line)
    }
    const em=Math.min(height*.66/(lines.length*1.11),width*.87/Math.max(1,...lines.map(row=>row.length))/.62)
    const spacing=em*.62,lineHeight=Math.min(height*.655/lines.length,em*1.18)
    const top=(height*.718-lineHeight*lines.length)*.5
    lines.forEach((row,i)=>{
      const left=(width-spacing*row.length)*[.24,.75,.32,.78][i%4]
      const y=top+lineHeight*(i+.79)
      row.forEach((ch,j)=>{
        if(ch===' ')return
        const x=left+(j+.5)*spacing,key=letter(ch)
        const node=s('text',{x,y,'font-size':em,class:key?'glyph':null,'data-pick':key||null},text,ch)
        glyphs.push({x,y,key,em,node})
      })
    })
    prepare(active);draw(active,progress)
  }
  function select(index){
    if(index<0||!n)return
    api.tween(850,t=>draw(index,t))
    root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))
  }
  api.on(stage,'click',e=>select(keys.indexOf(e.target.getAttribute('data-pick'))))
  api.on(stage,'keydown',e=>{
    if(!n||e.ctrlKey||e.altKey||e.metaKey)return
    const i={ArrowLeft:(active+n-1)%n,ArrowDown:(active+n-1)%n,ArrowRight:(active+1)%n,ArrowUp:(active+1)%n,Home:0,End:n-1}[e.key]??keys.indexOf(e.key.toLowerCase())
    if(i>=0){e.preventDefault();select(i)}
  })
  api.resize(layout)
  const order=[...new Set([keys.indexOf('r'),keys.indexOf('t'),Math.min(2,n-1),favorite].filter(i=>i>=0&&i!==favorite)),favorite]
  function seek(t){
    const j=Math.min(order.length-1,Math.floor(t*order.length))
    draw(order[j],Math.min(1,(t*order.length-j)*1.42))
  }
  return {seek,play:()=>api.tween(p.duration,seek)}
}
