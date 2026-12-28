export const meta={
  id:'rhyme-in-couplets',title:'Rhyme in couplets',kind:'text',ratio:1.55,
  tags:['rhyme','quatrain','reorder'],
  use:'Trace alternate rhymes, then gather the corresponding lines of each quatrain into couplets.',
  interaction:'Click the poem or press Space to bring the pairs together. Repeat to restore the original line order.',
  defaults:{text:'Across the lake,\nbehind the mill,\nthe swallows wake,\nthe reeds are still.',paper:'#e95338',ink:'#280f0c',accent:'#ffeabe',font:'"Newsreader",Georgia,serif',duration:2200}
}
export function mount(root,p,api){
  api.css('.quatrain{position:absolute;inset:0;width:100%;height:100%;outline-offset:-6px;padding:0;border:none;background:none;cursor:pointer;text-align:left;overflow:hidden}.quatrain svg{position:absolute;inset:0;width:100%;height:100%}.quatrain span{position:absolute;left:0;top:0;white-space:pre;font-size:100px;line-height:1;font-weight:450;letter-spacing:-.05em;transform-origin:0 0}')
  const txt=String(p.text||' ').trim()
  const b=api.el('button',{class:'quatrain',type:'button','aria-label':txt,'aria-description':meta.interaction},root)
  const svg=api.svg('svg',{'aria-hidden':true},b)
  const lines=txt.split(/\r?\n/).flatMap(s=>s.trim().match(/.{1,28}(?:\s+|$)|\S+/gu)||['']).map(s=>({
    label:s.trim(),node:api.el('span',{'aria-hidden':true},b,s.trim())
  }))
  const links=[]
  const n=lines.length
  for(let i=0;i<n;i+=4){
    for(let j=0;j<2;j++){
      const a=i+j,other=n-i===2?a+1:a+2
      if(other>=n)continue
      const color=j?'var(--ink)':'var(--accent)'
      const bow=api.svg('path',{stroke:color,fill:'none','stroke-linecap':'round'},svg)
      const dots=[a,other].map(()=>api.svg('circle',{fill:color},svg))
      links.push({a,other,j,bow,dots})
    }
  }
  let W,H,em,step,t=0
  function typeset(){
    if(!W||!H)return
    for(const a of lines)a.width=a.node.offsetWidth/100
    em=Math.min(W*.666/Math.max(1,...lines.map(a=>a.width)),H*.85/(n*1.15))
    step=Math.min(.87*H/n,em*1.33)
    seek(t)
  }
  function seek(v){
    t=v
    b.setAttribute('aria-pressed',v>.5)
    if(!em)return
    const u=v*v*(3-2*v)
    for(const [i,a] of lines.entries()){
      const slot=i%4
      const len=n-i+slot
      const delta=len>=3?(slot===1?1:slot===2?-1:0):0
      const pass=delta?Math.sin(Math.PI*u)**2:0
      const scale=1-.52*pass
      const s=em*scale
      const split=n<3?(i%2?1:-1)*.036*W*u:0
      const right=W*(.75+(slot%2 ? -.054 : .022)*u)
      const x=right-em*a.width
      a.x=x+(delta===1 ? .035*W-x : .508*W-x)*pass+split
      a.y=H/2+(i+u*delta-(n-1)/2)*step
      a.end=a.x+a.width*s
      a.node.style.transform='translate('+a.x+'px,'+(a.y-.395*s)+'px) scale('+s/100+')'
    }
    for(const link of links){
      const {a,other,j,bow,dots}=link
      const x1=lines[a].end+.026*W,x2=lines[other].end+.026*W
      const start=lines[a].y,end=lines[other].y
      const arc=Math.min(.985*W,Math.max(x1,x2)+(.208-j*.09-.05*u)*W)
      const bend=(end-start)*.28
      bow.setAttribute('d','M'+x1+' '+start+'C'+arc+' '+start+' '+arc+' '+(start+bend)+' '+arc+' '+((start+end)/2)+' S'+arc+' '+end+' '+x2+' '+end)
      bow.setAttribute('stroke-width',Math.max(.7,em*.022))
      dots.forEach((dot,i)=>{
        dot.setAttribute('cx',i?x2:x1)
        dot.setAttribute('cy',i?end:start)
        dot.setAttribute('r',em*.054)
      })
    }
    const label=v>.5?[...lines].sort((a,b)=>a.y-b.y).map(a=>a.label).join(' '):txt
    if(b.getAttribute('aria-label')!==label)b.setAttribute('aria-label',label)
  }
  api.on(b,'click',()=>{
    const a=t,target=t>.5?0:1
    api.tween(.72*p.duration,k=>seek(a+(target-a)*k))
  })
  api.resize((w,h)=>{W=w;H=h;typeset()})
  root.ownerDocument.fonts?.ready.then(()=>{if(!api.signal.aborted)typeset()})
  return {seek,play(){api.tween(p.duration,seek)}}
}
