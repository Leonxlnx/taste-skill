export const meta={
  id:'found-on-the-pier',title:'Found on the pier',kind:'text',ratio:1.55,
  tags:['erasure','poetry','manuscript'],
  use:'Cut an embedded poem out of a passage. Match a phrase in each line or leave it to the compositor.',
  interaction:'Tap the manuscript or press Space to extract the poem. Tap again to restore the page.',
  defaults:{text:'The last ferry left at seven.\nOnly a blue coat on a nail\nbeside the ticket office still\nlifted a sleeve in the wind.',phrases:['The last ferry','on a nail','still','lifted a sleeve'],
    font:'"Space Mono", monospace',paper:'#fcf8ed',ink:'#252420',accent:'#1551cf',duration:2450}
}
export function mount(root,p,api){
  api.css('.ms{position:absolute;inset:0;width:100%;height:100%;cursor:pointer;outline-offset:-6px;background:none;border:0;text-align:left;padding:0;user-select:none;overflow:hidden}.ms span{pointer-events:none;position:absolute;left:0;top:0;line-height:1;font-size:100px;white-space:pre;transform-origin:0 50%;letter-spacing:-.06em}.inkout:before{content:"";position:absolute;inset:2% 0 -3%;background:var(--ink);clip-path:polygon(0 6%,98% 0%,100% 92%,2% 100%);transform-origin:0 0;transform:scaleX(var(--swipe));z-index:1}.inkout.after:before{transform-origin:100% 0}.ms .keep{font-weight:bold;color:var(--accent)}')
  const txt=String(p.text||' ').trim()
  const page=api.el('button',{class:'ms',type:'button','aria-label':txt,'aria-description':meta.interaction},root)
  const lines=txt.split(/\r?\n/).flatMap((line,i)=>{
    const target=String(p.phrases?.[i]||'')
    if(target&&line.includes(target))return [{line,target}]
    return (line.match(/.{1,33}(?:\s+|$)|\S+/gu)||['']).map(s=>{
      const words=s.trim().split(/\s+/)
      return {line:s,target:words.slice(Math.floor(words.length*.33),Math.ceil(words.length*.66)).join(' ')}
    })
  })
  const block=(text,style)=>api.el('span',{class:style,'aria-hidden':true},page,text)
  for(const a of lines){
    const j=a.line.indexOf(a.target)
    a.left=block(a.line.slice(0,j),'inkout')
    a.right=block(a.line.slice(j+a.target.length),'inkout after')
    a.keep=block(a.target,'keep')
  }
  let w,h,initial,final,left,offset,t=0
  const n=lines.length
  const ease=x=>x<=0?0:x>=1?1:x*x*(3-2*x)
  function reflow(){
    if(!w||!h)return
    let widest=1,poem=1
    for(const a of lines){
      a.before=a.left.offsetWidth/100
      a.width=a.keep.offsetWidth/100
      widest=Math.max(widest,a.before+a.width+a.right.offsetWidth/100)
      poem=Math.max(poem,a.width)
    }
    initial=Math.min(w*.885/widest,h*.76/(n*1.52))
    final=Math.min(w*.865/poem,h*.82/(n*1.1))
    left=(w-initial*widest)/2
    offset=(w-final*poem)/2
    seek(t)
  }
  function seek(v){
    t=v
    page.setAttribute('aria-pressed',v>.6)
    page.setAttribute('aria-label',v>.6?lines.map(x=>x.target).join(' '):txt)
    if(!initial)return
    const resize=ease((v-.67)/.33)
    const s=initial+(final-initial)*resize,lead=initial*1.52+(1.1*final-1.52*initial)*resize
    const place=(node,x,y,wscale,hscale)=>{node.style.transform='translate('+x+'px,'+(y-50)+'px) scale('+wscale/100+','+hscale/100+')'}
    lines.forEach((a,i)=>{
      const delay=i/Math.max(1,n-1)
      const mark=ease((v-.17*delay)/.21)
      const gather=ease((v-.385-.09*delay)/.205)
      const y=h/2+(i-(n-1)/2)*lead
      const x=left+(offset-left)*resize
      const trimmed=initial*(1-gather)
      for(const node of [a.left,a.right]){
        node.style.setProperty('--swipe',mark)
        node.style.opacity=1-gather**3
      }
      place(a.left,x,y,trimmed,initial)
      place(a.keep,x+trimmed*a.before,y,s,s)
      place(a.right,x+trimmed*a.before+a.width*s,y,trimmed,initial)
    })
  }
  api.resize((W,H)=>{w=W;h=H;reflow()})
  root.ownerDocument.fonts?.ready.then(()=>{if(!api.signal.aborted)reflow()})
  api.on(page,'click',()=>{
    const start=t,end=t>.5?0:1
    api.tween(p.duration*Math.abs(end-start),x=>seek(start+(end-start)*x))
  })
  return {seek,play(){api.tween(p.duration,seek)}}
}
