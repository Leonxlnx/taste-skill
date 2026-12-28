export const meta={
  id:'spare-key-score',title:'Spare key score',kind:'text',ratio:1.55,
  tags:['prosody','stress','notation'],
  use:'Notate the stress of a spoken passage with word stems and a changing melodic contour.',
  interaction:'Press a word to move the stress. Focus the score and use the arrow keys to pass it along.',
  defaults:{text:'First the tap, then a shuffle,\nthen the turn of your key\nin somebody else’s lock.',paper:'#fff49b',ink:'#28251d',accent:'#bf3520',font:'"Fraunces",Georgia,serif',duration:3800}
}
export function mount(root,p,api){
  api.css('.score{position:absolute;inset:0;outline-offset:-6px;user-select:none;cursor:pointer}.score svg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}.note{font-weight:500;line-height:1;font-size:100px;position:absolute;top:0;left:0;white-space:pre;letter-spacing:-.055em;transform-origin:0 0}.note:hover{text-decoration:underline;text-decoration-thickness:.025em}')
  const txt=String(p.text||' ').trim()
  const score=api.el('div',{class:'score',tabindex:0,role:'slider','aria-label':txt,'aria-valuemin':1,'aria-description':meta.interaction},root)
  const svg=api.svg('svg',{'aria-hidden':true},score)
  const list=[]
  const rows=txt.split(/\r?\n/).flatMap(s=>s.trim().match(/.{1,29}(?:\s+|$)|\S+/gu)||['']).map(s=>{
    const stave=api.svg('path',{fill:'none',stroke:'var(--ink)','stroke-opacity':.36},svg)
    const beam=api.svg('path',{fill:'none',stroke:'var(--accent)','stroke-linejoin':'bevel'},svg)
    const notes=s.trim().split(/\s+/).map(word=>{
      const node=api.el('span',{class:'note','aria-hidden':true},score,word)
      const stem=api.svg('path',{stroke:'var(--accent)'},svg)
      const mark=api.svg('ellipse',{fill:'var(--accent)'},svg)
      const a={word,node,stem,mark,index:list.length}
      list.push(a)
      api.on(node,'click',e=>{e.stopPropagation();choose(a.index)})
      return a
    })
    return {notes,stave,beam}
  })
  const n=list.length
  score.setAttribute('aria-valuemax',n)
  let W,H,em,step,point=Math.floor(n*.33)
  function tune(){
    if(!W||!H)return
    let widest=1
    for(const row of rows){
      row.width=0
      for(const a of row.notes){
        a.width=a.node.offsetWidth/100
        a.start=row.width
        row.width+=a.width+.28
      }
      row.width-=.28
      widest=Math.max(widest,row.width)
    }
    em=Math.min(.87*W/widest,.857*H/(2.42*rows.length))
    step=Math.min(.925*H/rows.length,em*2.7)
    for(const [i,row] of rows.entries()){
      const y=H/2+(i-(rows.length-1)/2)*step
      row.stave.setAttribute('d',[-.19,0,.19].map(q=>'M'+W*.055+' '+(y+em*(.63+q))+'H'+W*.945).join(' '))
      row.stave.setAttribute('stroke-width',Math.max(.5,em*.012))
      row.beam.setAttribute('stroke-width',em*.048)
      const space=Math.min(em*.48,(.87*W-row.width*em)/Math.max(row.notes.length-1,1))
      const x0=(W-em*row.width-space*(row.notes.length-1))/2
      row.notes.forEach((a,j)=>{
        a.x=x0+em*a.start+space*j
        a.y=y
        a.stem.setAttribute('stroke-width',em*.021)
        a.mark.setAttribute('rx',em*.132)
        a.mark.setAttribute('ry',em*.089)
      })
    }
    setStress(point)
  }
  function setStress(q){
    point=q
    score.setAttribute('aria-valuenow',Math.round(q)+1)
    score.setAttribute('aria-valuetext',list[Math.round(q)].word)
    if(!em)return
    for(const row of rows){
      let beam=''
      for(const a of row.notes){
        const d=a.index-q
        const rise=.185*Math.sin(a.index*2.33-q*.78)+.43*Math.exp(-d*d*.78)
        const x=a.x+em*a.width*.53
        const y=a.y-em*(.16+rise)
        const base=a.y+em*(.72-.33*rise)
        a.node.style.transform='translate('+a.x+'px,'+(y-em*.52)+'px) scale('+em/100+')'
        a.mark.setAttribute('transform','translate('+(x-.11*em)+' '+base+') rotate(-23)')
        a.stem.setAttribute('d','M'+x+' '+(base+.17*em)+'V'+(y+.49*em))
        beam+=(beam?'L':'M')+x+' '+(base+.165*em)
      }
      row.beam.setAttribute('d',beam)
    }
  }
  function choose(index){
    const from=point
    api.tween(570,v=>setStress(from+(index-from)*(1-(1-v)**3)))
    root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))
  }
  function seek(t){setStress((n-1)*t)}
  api.on(score,'click',()=>choose((Math.round(point)+1)%n))
  api.on(score,'keydown',e=>{
    const i=Math.round(point)
    const k={ArrowRight:i+1,ArrowUp:i+1,ArrowLeft:i-1,ArrowDown:i-1,Home:0,End:n-1}[e.key]
    if(typeof k==='number'){e.preventDefault();choose(Math.max(0,Math.min(n-1,k)))}
    if(e.key==='Enter'||e.key===' '){e.preventDefault();api.tween(p.duration,seek)}
  })
  api.resize((w,h)=>{W=w;H=h;tune()})
  root.ownerDocument.fonts?.ready.then(()=>{if(!api.signal.aborted)tune()})
  return {seek,play(){api.tween(p.duration,seek)}}
}
